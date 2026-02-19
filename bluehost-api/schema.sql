-- Run this in your Bluehost cPanel > phpMyAdmin

CREATE TABLE IF NOT EXISTS contacts (
  id CHAR(36) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50),
  company VARCHAR(255),
  status ENUM('lead', 'active', 'inactive') NOT NULL DEFAULT 'lead',
  notes TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS email_logs (
  id CHAR(36) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  contact_id CHAR(36) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
);
