-- OTP storage moved to Redis. Drop the now-unused columns from User.
ALTER TABLE "User"
  DROP COLUMN "otpCode",
  DROP COLUMN "otpExpiresAt",
  DROP COLUMN "otpAttempts",
  DROP COLUMN "otpSentAt";
