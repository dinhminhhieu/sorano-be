-- CreateEnum
CREATE TYPE "SettingDataType" AS ENUM ('STRING', 'NUMBER', 'BOOLEAN', 'COLOR', 'IMAGE', 'JSON');

-- AlterTable
ALTER TABLE "SystemSetting" ADD COLUMN     "dataType" "SettingDataType" NOT NULL DEFAULT 'STRING';
