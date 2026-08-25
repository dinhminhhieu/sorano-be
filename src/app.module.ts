import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { JwtModule } from '@nestjs/jwt';

import configuration, { validationSchema } from './config/configuration';

// Infrastructure modules
import { PrismaModule } from './prisma/prisma.module';
import { LoggerModule } from './logger/logger.module';
import { MailModule } from './mail/mail.module';
import { RedisModule } from './redis/redis.module';

// Feature modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { AdminModule } from './modules/admin/admin.module';
import { LevelsModule } from './modules/levels/levels.module';
import { TopicsModule } from './modules/topics/topics.module';
import { SkillsModule } from './modules/skills/skills.module';
import { LessonTypesModule } from './modules/lesson-types/lesson-types.module';
import { DifficultiesModule } from './modules/difficulties/difficulties.module';
import { MediaModule } from './modules/media/media.module';
import { VocabulariesModule } from './modules/vocabularies/vocabularies.module';
import { CoursesModule } from './modules/courses/courses.module';
import { UnitsModule } from './modules/units/units.module';
import { LessonsModule } from './modules/lessons/lessons.module';
import { GrammarModule } from './modules/grammar/grammar.module';
import { ReadingPassagesModule } from './modules/reading-passages/reading-passages.module';
import { ListeningTracksModule } from './modules/listening-tracks/listening-tracks.module';
import { SpeakingPromptsModule } from './modules/speaking-prompts/speaking-prompts.module';
import { WritingPromptsModule } from './modules/writing-prompts/writing-prompts.module';
import { ExercisesModule } from './modules/exercises/exercises.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { TestsModule } from './modules/tests/tests.module';
import { SystemSettingsModule } from './modules/system-settings/system-settings.module';
import { BannersModule } from './modules/banners/banners.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { NewsModule } from './modules/news/news.module';
import { FaqsModule } from './modules/faqs/faqs.module';
import { AppVersionsModule } from './modules/app-versions/app-versions.module';
import { OverallAggregationRulesModule } from './modules/overall-aggregation-rules/overall-aggregation-rules.module';
import { ScoreConversionTablesModule } from './modules/score-conversion-tables/score-conversion-tables.module';
import { RubricsModule } from './modules/rubrics/rubrics.module';
import { AudioSubmissionsModule } from './modules/audio-submissions/audio-submissions.module';
import { GradingSessionsModule } from './modules/grading-sessions/grading-sessions.module';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module';
import { LessonProgressModule } from './modules/lesson-progress/lesson-progress.module';
import { GrammarProgressModule } from './modules/grammar-progress/grammar-progress.module';
import { ExerciseAttemptsModule } from './modules/exercise-attempts/exercise-attempts.module';
import { WritingSubmissionsModule } from './modules/writing-submissions/writing-submissions.module';
import { TestAttemptsModule } from './modules/test-attempts/test-attempts.module';
import { DevicesModule } from './modules/devices/devices.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { BadgesModule } from './modules/badges/badges.module';

// Global providers
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

// Services needed by global guards/interceptors
import { UsersService } from './modules/users/users.service';
import { AuditLogsService } from './modules/audit-logs/audit-logs.service';
import { RedisService } from './redis/redis.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),

    ThrottlerModule.forRootAsync({
      inject: [RedisService],
      useFactory: (redis: RedisService) => ({
        throttlers: [
          {
            ttl: parseInt(process.env.THROTTLE_TTL ?? '60000'),
            limit: parseInt(process.env.THROTTLE_LIMIT ?? '5'),
          },
        ],
        storage: new ThrottlerStorageRedisService(redis),
      }),
    }),

    // JwtModule registered globally so JwtAuthGuard có thể inject ngoài AuthModule
    JwtModule.register({ global: true }),

    // Global infrastructure
    PrismaModule,
    LoggerModule,
    MailModule,
    RedisModule,

    // Feature modules
    AuthModule,
    UsersModule,
    AuditLogsModule,
    AdminModule,
    LevelsModule,
    TopicsModule,
    SkillsModule,
    LessonTypesModule,
    DifficultiesModule,
    MediaModule,
    VocabulariesModule,
    CoursesModule,
    UnitsModule,
    LessonsModule,
    GrammarModule,
    ReadingPassagesModule,
    ListeningTracksModule,
    SpeakingPromptsModule,
    WritingPromptsModule,
    ExercisesModule,
    QuestionsModule,
    TestsModule,
    SystemSettingsModule,
    BannersModule,
    OnboardingModule,
    AnnouncementsModule,
    NewsModule,
    FaqsModule,
    AppVersionsModule,
    OverallAggregationRulesModule,
    ScoreConversionTablesModule,
    RubricsModule,
    AudioSubmissionsModule,
    GradingSessionsModule,

    // Client learning flow
    EnrollmentsModule,
    LessonProgressModule,
    GrammarProgressModule,
    ExerciseAttemptsModule,
    WritingSubmissionsModule,
    TestAttemptsModule,

    // Mobile: push devices + notifications
    DevicesModule,
    NotificationsModule,
    BadgesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    // ResponseInterceptor phải đứng TRƯỚC AuditLogInterceptor vì Nest chạy
    // interceptor theo thứ tự khai báo: response → audit log
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditLogInterceptor },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },

    UsersService,
    AuditLogsService,
  ],
})
export class AppModule {}
