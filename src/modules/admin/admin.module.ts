import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { EconomyAdminController } from './economy.admin.controller';
import { EconomyService } from './economy.service';
import { BulkEmailAdminController } from './bulk-email.admin.controller';
import { BulkEmailService } from './bulk-email.service';
import { EmailTemplatesAdminController } from './email-templates.admin.controller';
import { EmailTemplatesService } from './email-templates.service';
import { UsersModule } from '../users/users.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { MailModule } from '../../mail/mail.module';

@Module({
  imports: [UsersModule, AuditLogsModule, MailModule],
  controllers: [
    AdminController,
    EconomyAdminController,
    BulkEmailAdminController,
    EmailTemplatesAdminController,
  ],
  providers: [EconomyService, BulkEmailService, EmailTemplatesService],
})
export class AdminModule {}
