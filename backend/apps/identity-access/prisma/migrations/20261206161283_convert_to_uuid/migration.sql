-- Drop foreign key constraint
ALTER TABLE `employees` DROP FOREIGN KEY `employees_id_fkey`;

-- Convert users table
ALTER TABLE `users`
  MODIFY COLUMN `id` VARCHAR(36) NOT NULL,
  MODIFY COLUMN `created_by` VARCHAR(36) NULL,
  MODIFY COLUMN `updated_by` VARCHAR(36) NULL;

-- Convert employees table
ALTER TABLE `employees`
  MODIFY COLUMN `id` VARCHAR(36) NOT NULL,
  MODIFY COLUMN `created_by` VARCHAR(36) NULL,
  MODIFY COLUMN `updated_by` VARCHAR(36) NULL;

-- Recreate foreign key constraint
ALTER TABLE `employees` ADD CONSTRAINT `employees_id_fkey` FOREIGN KEY (`id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
