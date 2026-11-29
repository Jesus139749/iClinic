-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED');

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "specialty" TEXT,
ADD COLUMN     "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING';

