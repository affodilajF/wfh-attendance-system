CREATE DATABASE IF NOT EXISTS identity_access;

CREATE USER IF NOT EXISTS 'identity_user'@'%' IDENTIFIED BY 'identity_pass';

GRANT ALL PRIVILEGES ON identity_access.* TO 'identity_user'@'%';
