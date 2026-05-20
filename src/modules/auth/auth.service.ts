import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { LoggerService } from '../../logger/logger.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
import { Role } from '../../common/constants/roles.constant';
import { AuthProvider, Prisma } from '@prisma/client';

class TooManyRequestsException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.TOO_MANY_REQUESTS);
  }
}

interface SessionContext {
  userAgent?: string;
  ipAddress?: string;
}

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly appLogger: LoggerService,
  ) {}

  // ── REGISTER ─────────────────────────────────────────────────────────────

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email đã được sử dụng');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const otp = this.generateOtp();
    const otpExpiresAt = new Date(
      Date.now() + parseInt(process.env.OTP_TTL_SECONDS ?? '300', 10) * 1000,
    );

    await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        displayName: dto.displayName,
        role: Role.USER as any,
        provider: AuthProvider.EMAIL,
        isEmailVerified: false,
        otpCode: otp,
        otpExpiresAt,
        otpAttempts: 0,
        otpSentAt: new Date(),
      },
    });

    try {
      await this.mail.sendOtpEmail(dto.email, otp, dto.displayName);
      this.appLogger.log(`Register: OTP sent to ${dto.email}`);
    } catch (mailErr) {
      this.appLogger.warn(
        `Register: Failed to send OTP email to ${dto.email}. OTP stored in DB.`,
        mailErr,
      );
    }

    return { message: 'Mã OTP đã được gửi đến email của bạn' };
  }

  // ── VERIFY OTP ───────────────────────────────────────────────────────────

  async verifyOtp(dto: VerifyOtpDto): Promise<AuthResponse> {
    const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS ?? '3', 10);

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new NotFoundException('Tài khoản không tồn tại');
    if (user.isEmailVerified)
      throw new BadRequestException('Email đã được xác thực');

    if (!user.otpCode || !user.otpExpiresAt) {
      throw new BadRequestException(
        'OTP đã hết hạn. Vui lòng yêu cầu gửi lại.',
      );
    }
    if (new Date() > user.otpExpiresAt) {
      throw new BadRequestException('OTP đã hết hạn');
    }
    if (user.otpAttempts >= maxAttempts) {
      throw new BadRequestException(
        'Quá nhiều lần thử sai. Vui lòng yêu cầu OTP mới.',
      );
    }

    if (user.otpCode !== dto.otp) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { otpAttempts: { increment: 1 } },
      });
      const remaining = maxAttempts - (user.otpAttempts + 1);
      throw new BadRequestException(
        `OTP không chính xác. Còn ${remaining} lần thử.`,
      );
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        otpCode: null,
        otpExpiresAt: null,
        otpAttempts: 0,
      },
    });

    return {
      message: 'Xác thực email thành công. Vui lòng đăng nhập.',
      emailVerified: true,
    };
  }

  // ── LOGIN ─────────────────────────────────────────────────────────────────

  async login(dto: LoginDto, ctx: SessionContext = {}): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    if (!user.isEmailVerified) {
      throw new ForbiddenException(
        'Email chưa được xác thực. Vui lòng kiểm tra hòm thư.',
      );
    }
    if (!user.isActive) {
      throw new ForbiddenException('Tài khoản đã bị vô hiệu hóa');
    }

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.issueTokens(
      this.prisma,
      user.id,
      user.email,
      user.role,
      ctx,
    );

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role as unknown as Role,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  // ── REFRESH ───────────────────────────────────────────────────────────────

  async refreshToken(
    dto: RefreshTokenDto,
    ctx: SessionContext = {},
  ): Promise<AuthResponse> {
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET')!;

    try {
      await this.jwt.verifyAsync(dto.refreshToken, { secret: refreshSecret });
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    const tokenHash = this.hashToken(dto.refreshToken);
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    if (!record) {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }
    if (record.revokedAt) {
      // Token đã rotate trước đó — nghi ngờ bị leak, revoke toàn bộ session
      await this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException(
        'Refresh token đã bị thu hồi. Vui lòng đăng nhập lại.',
      );
    }
    if (record.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token đã hết hạn');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: record.userId },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không khả dụng');
    }

    // Rotate trong transaction
    const newTokens = await this.prisma.$transaction(async (tx) => {
      await tx.refreshToken.update({
        where: { id: record.id },
        data: { revokedAt: new Date() },
      });
      return this.issueTokens(tx, user.id, user.email, user.role, ctx);
    });

    return {
      ...newTokens,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role as unknown as Role,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  // ── LOGOUT ────────────────────────────────────────────────────────────────

  async logout(
    refreshToken: string,
    userId: string,
  ): Promise<{ message: string }> {
    const tokenHash = this.hashToken(refreshToken);
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    if (record && record.userId === userId && !record.revokedAt) {
      await this.prisma.refreshToken.update({
        where: { id: record.id },
        data: { revokedAt: new Date() },
      });
    }
    return { message: 'Đăng xuất thành công' };
  }

  // ── RESEND OTP ────────────────────────────────────────────────────────────

  async resendOtp(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('Tài khoản không tồn tại');
    if (user.isEmailVerified)
      throw new BadRequestException('Email đã được xác thực');

    const rateLimitSeconds = parseInt(
      process.env.OTP_RATE_LIMIT_SECONDS ?? '60',
      10,
    );
    if (user.otpSentAt) {
      const secondsSinceSent = Math.floor(
        (Date.now() - user.otpSentAt.getTime()) / 1000,
      );
      if (secondsSinceSent < rateLimitSeconds) {
        const waitSeconds = rateLimitSeconds - secondsSinceSent;
        throw new TooManyRequestsException(
          `Vui lòng đợi ${waitSeconds} giây trước khi gửi lại OTP`,
        );
      }
    }

    const otp = this.generateOtp();
    const otpExpiresAt = new Date(
      Date.now() + parseInt(process.env.OTP_TTL_SECONDS ?? '300', 10) * 1000,
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otp,
        otpExpiresAt,
        otpAttempts: 0,
        otpSentAt: new Date(),
      },
    });

    try {
      await this.mail.sendOtpEmail(email, otp, user.displayName ?? 'bạn');
    } catch (mailErr) {
      this.appLogger.warn(
        `ResendOtp: Failed to send email to ${email}`,
        mailErr,
      );
    }

    return { message: 'OTP mới đã được gửi' };
  }

  // ── HELPERS ───────────────────────────────────────────────────────────────

  private async issueTokens(
    tx: Pick<PrismaService, 'refreshToken'> | Prisma.TransactionClient,
    userId: string,
    email: string,
    role: string,
    ctx: SessionContext,
  ) {
    const accessSecret = this.config.get<string>('JWT_ACCESS_SECRET')!;
    const accessExp = this.config.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m';
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET')!;
    const refreshExp =
      this.config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '30d';

    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, role },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { secret: accessSecret, expiresIn: accessExp as any },
    );

    const jti = randomUUID();
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, jti },
      { secret: refreshSecret, expiresIn: refreshExp as any },
    );

    const decoded = this.jwt.decode(refreshToken) as { exp?: number } | null;
    const expiresAt = decoded?.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await tx.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(refreshToken),
        userAgent: ctx.userAgent,
        ipAddress: ctx.ipAddress,
        expiresAt,
      },
    });

    const accessDecoded = this.jwt.decode(accessToken) as {
      exp?: number;
    } | null;
    const expiresIn =
      accessDecoded?.exp != null
        ? Math.max(0, accessDecoded.exp - Math.floor(Date.now() / 1000))
        : undefined;

    return { accessToken, refreshToken, expiresIn };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private generateOtp(): string {
    const bytes = randomBytes(3);
    const num = (bytes.readUIntBE(0, 3) % 900000) + 100000;
    return num.toString();
  }
}
