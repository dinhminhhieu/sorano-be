import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get<string>('SMTP_HOST'),
      port: config.get<number>('SMTP_PORT', 587),
      secure: config.get<string>('SMTP_SECURE') === 'true',
      auth: {
        user: config.get<string>('SMTP_USER'),
        pass: config.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendOtpEmail(
    to: string,
    otp: string,
    displayName: string,
  ): Promise<void> {
    const from = this.config.get<string>(
      'SMTP_FROM',
      'Sorano <noreply@sorano.app>',
    );

    const digits = otp.split('');

    await this.transporter.sendMail({
      from,
      to,
      subject: `${otp} là mã xác thực Sorano của bạn`,
      html: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Xác thực OTP – Sorano</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Segoe UI',Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
         style="background-color:#f4f4f5;padding:48px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" border="0"
               style="max-width:560px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:28px;">
              <span style="font-size:24px;font-weight:700;letter-spacing:3px;color:#18181b;">
                ✦ SORANO
              </span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:#ffffff;border-radius:16px;
                       border:1px solid #e4e4e7;padding:44px 40px;
                       box-shadow:0 1px 3px rgba(0,0,0,0.06);">

              <!-- Greeting -->
              <p style="margin:0 0 6px;font-size:13px;color:#a1a1aa;
                         text-transform:uppercase;letter-spacing:1px;">Xin chào,</p>
              <h1 style="margin:0 0 20px;font-size:22px;font-weight:700;color:#18181b;">
                ${displayName} 👋
              </h1>

              <p style="margin:0 0 32px;font-size:15px;line-height:1.75;color:#52525b;">
                Bạn vừa yêu cầu xác thực tài khoản trên
                <strong style="color:#18181b;">Sorano</strong>.
                Nhập mã OTP bên dưới để hoàn tất quá trình đăng ký của bạn.
              </p>

              <!-- OTP Digits -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                     style="margin-bottom:32px;">
                <tr>
                  <td align="center">
                    <div style="background:#fafafa;border:1px solid #e4e4e7;
                                border-radius:12px;padding:24px 20px;display:inline-block;">
                      <table cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          ${digits
                            .map(
                              (d) => `
                          <td style="padding:0 5px;">
                            <div style="width:44px;height:56px;line-height:56px;
                                        text-align:center;
                                        background:#ffffff;
                                        border:1.5px solid #d4d4d8;
                                        border-radius:10px;
                                        font-size:28px;font-weight:700;
                                        color:#18181b;
                                        font-family:'Courier New',monospace;
                                        box-shadow:0 1px 2px rgba(0,0,0,0.05);">
                              ${d}
                            </div>
                          </td>`,
                            )
                            .join('')}
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Expiry note -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                     style="margin-bottom:32px;">
                <tr>
                  <td style="background:#f0fdf4;border:1px solid #bbf7d0;
                              border-radius:8px;padding:14px 18px;">
                    <p style="margin:0;font-size:13px;color:#16a34a;line-height:1.6;">
                      ✓ &nbsp;Mã có hiệu lực trong <strong>5 phút</strong>.
                      Vui lòng không chia sẻ mã này với bất kỳ ai.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <hr style="border:none;border-top:1px solid #f4f4f5;margin:0 0 24px;" />

              <!-- Disclaimer -->
              <p style="margin:0;font-size:12px;line-height:1.7;color:#a1a1aa;">
                Nếu bạn không thực hiện yêu cầu này, bạn có thể bỏ qua email này.
                Tài khoản của bạn vẫn hoàn toàn an toàn.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:28px;">
              <p style="margin:0 0 6px;font-size:12px;color:#a1a1aa;">
                © ${new Date().getFullYear()} Sorano. All rights reserved.
              </p>
              <p style="margin:0;font-size:12px;">
                <a href="#" style="color:#a1a1aa;text-decoration:none;">Chính sách bảo mật</a>
                &nbsp;·&nbsp;
                <a href="#" style="color:#a1a1aa;text-decoration:none;">Điều khoản sử dụng</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`,
    });
  }
}
