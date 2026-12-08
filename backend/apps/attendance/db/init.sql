CREATE DATABASE IF NOT EXISTS attendance;

CREATE USER IF NOT EXISTS 'attendance_user'@'%' IDENTIFIED BY 'attendance_pass';

GRANT ALL PRIVILEGES ON attendance.* TO 'attendance_user'@'%';
