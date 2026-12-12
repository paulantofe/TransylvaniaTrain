-- AlterTable
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';

-- Remove the temporary default so all newly-created users must provide a hash.
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP DEFAULT;
