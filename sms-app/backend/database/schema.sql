-- Siba database ya kera niba ibaho, kugirango tutangire neza
DROP DATABASE IF EXISTS SMS;

-- Rema database nshya izwi nka SMS (Store Management System)
CREATE DATABASE SMS;

-- Koresha database SMS mu bikorwa byose bikurikira
USE SMS;

-- Ameza ya Users: irimo amakuru y'abakoresha ba sisitemu
-- Role igena uburenganzira: admin afite uburenganzira bwose, manager agena ibintu gusa
CREATE TABLE Users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,                   -- Inomero y'umukoresha (PK)
  User_Name VARCHAR(50) NOT NULL UNIQUE,                   -- Izina ry'umukoresha, ntishobora gusubira
  Password VARCHAR(255) NOT NULL,                          -- Ijambo banga ryahinduwe (hashed)
  Role ENUM('admin','manager') NOT NULL DEFAULT 'manager', -- Uruhare: admin cg manager
  ResetToken VARCHAR(255) DEFAULT NULL,                    -- Token yo gusubiramo ijambo banga (hashed)
  ResetTokenExpiry BIGINT DEFAULT NULL                      -- Expiry nk'Unix ms (kugirango timezone zitandukanye zitabangamira)
);

-- Ameza ya StockIn: irimo amakuru y'ibintu byinjiye mu bubiko
CREATE TABLE StockIn (
  StockInID INT AUTO_INCREMENT PRIMARY KEY,      -- Inomero y'inyandiko ya StockIn (PK)
  ItemName VARCHAR(100) NOT NULL,                -- Izina ry'igicuruzwa cyinjiye mu bubiko
  Description VARCHAR(255),                      -- Ibisobanuro by'igicuruzwa (ntibisabwa)
  QuantityIn INT NOT NULL,                       -- Umubare w'ibintu byinjiye ubu
  TotalQuantityIn INT NOT NULL DEFAULT 0,        -- Umubare wose w'ibintu byinjiye kuri iryo zina
  SupplierName VARCHAR(100) NOT NULL,            -- Izina ry'uwatanze ibintu
  StockInDate DATE NOT NULL,                     -- Itariki ibintu byinjiye mu bubiko
  UserID INT NOT NULL,                           -- Umukoresha wanditse iyi nyandiko (FK)
  FOREIGN KEY (UserID) REFERENCES Users(UserID) -- Inzira ya gahunda igana kuri ameza ya Users
);

-- Ameza ya StockOut: irimo amakuru y'ibintu byavuye mu bubiko
CREATE TABLE StockOut (
  StockOutID INT AUTO_INCREMENT PRIMARY KEY,              -- Inomero y'inyandiko ya StockOut (PK)
  QuantityOut INT NOT NULL,                               -- Umubare w'ibintu byavuye ubu
  TotalQuantityOut INT NOT NULL DEFAULT 0,                -- Umubare wose w'ibintu byavuye kuri iryo zina
  StockOutDate DATE NOT NULL,                             -- Itariki ibintu byavuye mu bubiko
  StockInID INT NOT NULL,                                 -- Inzira igana kuri StockIn (FK)
  UserID INT NOT NULL,                                    -- Umukoresha wanditse iyi nyandiko (FK)
  FOREIGN KEY (StockInID) REFERENCES StockIn(StockInID), -- Inzira ya gahunda igana kuri ameza ya StockIn
  FOREIGN KEY (UserID) REFERENCES Users(UserID)           -- Inzira ya gahunda igana kuri ameza ya Users
);

-- Shyiramo umukoresha wa mbere (admin) ufite uburenganzira bwose
-- Ijambo banga ryahinduwe ni: admin123
INSERT INTO Users (User_Name, Password, Role)
VALUES ('admin', '$2b$10$aULsUjp9bb9lf5CZZyY.7./KhwsocVO0duyPlqu0Qnte75xHBdG5C', 'admin')
ON DUPLICATE KEY UPDATE User_Name = User_Name; -- Niba admin asanzwe ahari, ntugire icyo uhinduye