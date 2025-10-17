CREATE DATABASE IF NOT EXISTS inventar_db;
USE inventar_db;

CREATE TABLE IF NOT EXISTS inventar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    itemName VARCHAR(255) NOT NULL,
    itemQuantity INT NOT NULL,
    itemValue DECIMAL(10, 2) NOT NULL,
    totalValue DECIMAL(10, 2) NOT NULL
);