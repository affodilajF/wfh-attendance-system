-- Convert attendances table
ALTER TABLE `attendances`
  MODIFY COLUMN `id` VARCHAR(36) NOT NULL,
  MODIFY COLUMN `employee_id` VARCHAR(36) NOT NULL;
