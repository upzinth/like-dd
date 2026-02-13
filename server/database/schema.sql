-- KingdomLikes Database Schema
-- Run this in MySQL/phpMyAdmin

CREATE DATABASE IF NOT EXISTS kingdomlikes CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kingdomlikes;

-- =============================================
-- 1. Users Table - ข้อมูลผู้ใช้
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    points INT DEFAULT 100,  -- เริ่มต้นให้ 100 points
    is_vip BOOLEAN DEFAULT FALSE,
    vip_expires_at DATETIME NULL,
    hits_today INT DEFAULT 0,
    last_hit_date DATE NULL,
    email_verified BOOLEAN DEFAULT FALSE,  -- สถานะยืนยันอีเมล
    email_verified_at TIMESTAMP NULL,      -- เวลายืนยันอีเมล
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username),
    INDEX idx_email_verified (email_verified)
) ENGINE=InnoDB;

-- =============================================
-- 2. Site Types - ประเภท Social Media
-- =============================================
CREATE TABLE IF NOT EXISTS site_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) NOT NULL,
    icon VARCHAR(100),
    color VARCHAR(20) DEFAULT '#6366f1',
    points_per_action INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0
) ENGINE=InnoDB;

-- Insert default site types
INSERT INTO site_types (name, slug, icon, color, points_per_action, sort_order) VALUES
('Facebook Page Like', 'facebook-page', '👍', '#1877f2', 2, 1),
('Facebook Post Like', 'facebook-post', '❤️', '#1877f2', 1, 2),
('Facebook Follow', 'facebook-follow', '➕', '#1877f2', 3, 3),
('Instagram Follow', 'instagram-follow', '📷', '#e4405f', 3, 4),
('Instagram Like', 'instagram-like', '❤️', '#e4405f', 1, 5),
('Twitter/X Follow', 'twitter-follow', '🐦', '#1da1f2', 3, 6),
('Twitter/X Like', 'twitter-like', '❤️', '#1da1f2', 1, 7),
('Twitter/X Retweet', 'twitter-retweet', '🔁', '#1da1f2', 2, 8),
('YouTube Subscribe', 'youtube-subscribe', '📺', '#ff0000', 5, 9),
('YouTube Like', 'youtube-like', '👍', '#ff0000', 2, 10),
('TikTok Follow', 'tiktok-follow', '🎵', '#000000', 3, 11),
('TikTok Like', 'tiktok-like', '❤️', '#000000', 1, 12),
('Website Visit', 'website-visit', '🌐', '#6366f1', 1, 13);

-- =============================================
-- 3. Email Verification Tokens - สำหรับยืนยันอีเมล
-- =============================================
CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB;

-- =============================================
-- 4. Sites Table - Sites ที่ผู้ใช้เพิ่ม
-- =============================================
CREATE TABLE IF NOT EXISTS sites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    site_type_id INT NOT NULL,
    url VARCHAR(500) NOT NULL,
    title VARCHAR(200),
    cpc INT DEFAULT 1 CHECK (cpc >= 1 AND cpc <= 10),  -- Cost per click (1-10 points)
    total_clicks INT DEFAULT 0,
    daily_clicks INT DEFAULT 0,
    last_click_date DATE NULL,
    daily_limit INT NULL,      -- NULL = unlimited
    total_limit INT NULL,      -- NULL = unlimited
    is_worldwide BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (site_type_id) REFERENCES site_types(id),
    INDEX idx_user_id (user_id),
    INDEX idx_active (is_active),
    INDEX idx_site_type (site_type_id)
) ENGINE=InnoDB;

-- =============================================
-- 5. Clicks Table - บันทึกการคลิก
-- =============================================
CREATE TABLE IF NOT EXISTS clicks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    site_id INT NOT NULL,
    clicker_user_id INT NOT NULL,
    points_earned INT NOT NULL,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    click_date DATE GENERATED ALWAYS AS (DATE(clicked_at)) STORED,
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE,
    FOREIGN KEY (clicker_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_site_id (site_id),
    INDEX idx_clicker (clicker_user_id),
    INDEX idx_clicked_at (clicked_at),
    -- ป้องกันคลิกซ้ำ site เดิมในวันเดียวกัน
    UNIQUE KEY unique_click_per_day (site_id, clicker_user_id, click_date)
) ENGINE=InnoDB;

-- =============================================
-- 6. Transactions Table - ประวัติ Points
-- =============================================
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount INT NOT NULL,  -- บวก = ได้รับ, ลบ = ใช้ไป
    type ENUM('earn', 'spend', 'purchase', 'reward', 'refund', 'bonus') NOT NULL,
    description VARCHAR(255),
    reference_id INT NULL,  -- อ้างอิง click_id หรือ site_id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- =============================================
-- 7. Countries Table - ประเทศ
-- =============================================
CREATE TABLE IF NOT EXISTS countries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(2) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    flag VARCHAR(10)
) ENGINE=InnoDB;

-- Insert some countries
INSERT INTO countries (code, name, flag) VALUES
('TH', 'Thailand', '🇹🇭'),
('US', 'United States', '🇺🇸'),
('GB', 'United Kingdom', '🇬🇧'),
('DE', 'Germany', '🇩🇪'),
('FR', 'France', '🇫🇷'),
('JP', 'Japan', '🇯🇵'),
('KR', 'South Korea', '🇰🇷'),
('CN', 'China', '🇨🇳'),
('IN', 'India', '🇮🇳'),
('BR', 'Brazil', '🇧🇷'),
('ID', 'Indonesia', '🇮🇩'),
('VN', 'Vietnam', '🇻🇳'),
('PH', 'Philippines', '🇵🇭'),
('MY', 'Malaysia', '🇲🇾'),
('SG', 'Singapore', '🇸🇬');

-- =============================================
-- 8. Site Countries - Many-to-Many
-- =============================================
CREATE TABLE IF NOT EXISTS site_countries (
    site_id INT NOT NULL,
    country_id INT NOT NULL,
    PRIMARY KEY (site_id, country_id),
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================
-- View: Top Users Today (สำหรับ Leaderboard)
-- =============================================
CREATE OR REPLACE VIEW top_users_today AS
SELECT 
    u.id,
    u.username,
    u.hits_today,
    u.is_vip,
    CASE 
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) = 1 THEN 500
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) = 2 THEN 300
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) = 3 THEN 200
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) <= 10 THEN 100
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) <= 20 THEN 50
        WHEN ROW_NUMBER() OVER (ORDER BY u.hits_today DESC) <= 30 THEN 25
        ELSE 0
    END as potential_reward
FROM users u
WHERE u.last_hit_date = CURDATE()
ORDER BY u.hits_today DESC
LIMIT 30;

-- =============================================
-- Trigger: Reset daily clicks at midnight
-- =============================================
DELIMITER //
CREATE EVENT IF NOT EXISTS reset_daily_stats
ON SCHEDULE EVERY 1 DAY
STARTS CONCAT(CURDATE() + INTERVAL 1 DAY, ' 00:00:00')
DO
BEGIN
    UPDATE users SET hits_today = 0 WHERE last_hit_date < CURDATE();
    UPDATE sites SET daily_clicks = 0 WHERE last_click_date < CURDATE();
END//
DELIMITER ;

-- Enable event scheduler
SET GLOBAL event_scheduler = ON;
