-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN "specialtyId" INTEGER;

-- Converte a especialidade textual das consultas existentes para a referência
UPDATE "Appointment" a
SET "specialtyId" = s."id"
FROM "ScheduleSlot" ss
JOIN "Doctor" d ON d."id" = ss."doctorId"
JOIN "Specialty" s ON s."clinicId" = d."clinicId"
WHERE ss."id" = a."slotId"
  AND a."specialty" IS NOT NULL
  AND lower(s."name") = lower(a."specialty");

ALTER TABLE "Appointment" DROP COLUMN "specialty";

-- CreateIndex
CREATE INDEX "Appointment_specialtyId_idx" ON "Appointment"("specialtyId");

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_specialtyId_fkey" FOREIGN KEY ("specialtyId") REFERENCES "Specialty"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
