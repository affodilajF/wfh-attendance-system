-- CreateTable
CREATE TABLE `attendances` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `employee_id` BIGINT NOT NULL,
    `attendance_date` DATE NOT NULL,
    `checked_in_at` DATETIME(3) NOT NULL,
    `photo_path` VARCHAR(500) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `attendances_checked_in_at_idx`(`checked_in_at`),
    INDEX `attendances_employee_id_checked_in_at_idx`(`employee_id`, `checked_in_at`),
    UNIQUE INDEX `attendances_employee_id_attendance_date_key`(`employee_id`, `attendance_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
