-- Smart Scheduling System Database Schema
-- Run this script to create the database structure

CREATE DATABASE IF NOT EXISTS smart_scheduling CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_scheduling;

-- Teachers table
CREATE TABLE teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(20),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Classrooms table
CREATE TABLE classrooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    building VARCHAR(50),
    capacity INT,
    equipment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Subjects table
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schedules table
CREATE TABLE schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    classroom_id INT NOT NULL,
    subject_id INT NOT NULL,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    
    -- Prevent overlapping schedules for same teacher
    CONSTRAINT unique_teacher_time UNIQUE (teacher_id, day_of_week, start_time),
    
    -- Prevent overlapping schedules for same classroom
    CONSTRAINT unique_classroom_time UNIQUE (classroom_id, day_of_week, start_time)
);

-- Time periods table (for reference)
CREATE TABLE time_periods (
    id INT PRIMARY KEY AUTO_INCREMENT,
    period_name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Search analytics table (for research purposes)
CREATE TABLE search_analytics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    search_type ENUM('classroom', 'teacher') NOT NULL,
    search_query VARCHAR(255) NOT NULL,
    found BOOLEAN NOT NULL,
    response_time_ms INT,
    user_ip VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System usage statistics
CREATE TABLE usage_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    total_searches INT DEFAULT 0,
    classroom_searches INT DEFAULT 0,
    teacher_searches INT DEFAULT 0,
    peak_hour VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_date (stat_date)
);

-- Indexes for better performance
CREATE INDEX idx_schedules_day_time ON schedules (day_of_week, start_time, end_time);
CREATE INDEX idx_teachers_name ON teachers (name);
CREATE INDEX idx_classrooms_room ON classrooms (room_number);
CREATE INDEX idx_search_analytics_date ON search_analytics (created_at);

-- Views for common queries
CREATE VIEW current_schedule AS
SELECT 
    s.id,
    t.name as teacher,
    c.room_number as classroom,
    sub.name as subject,
    s.day_of_week,
    s.start_time,
    s.end_time
FROM schedules s
JOIN teachers t ON s.teacher_id = t.id
JOIN classrooms c ON s.classroom_id = c.id
JOIN subjects sub ON s.subject_id = sub.id
WHERE s.day_of_week = LOWER(DAYNAME(NOW()))
AND s.start_time <= TIME(NOW())
AND s.end_time >= TIME(NOW());

-- Function to check time conflicts (MySQL 8.0+)
-- DELIMITER //
-- CREATE FUNCTION check_schedule_conflict(
--     p_teacher_id INT,
--     p_classroom_id INT,
--     p_day VARCHAR(10),
--     p_start_time TIME,
--     p_end_time TIME,
--     p_exclude_id INT
-- ) RETURNS BOOLEAN
-- READS SQL DATA
-- DETERMINISTIC
-- BEGIN
--     DECLARE conflict_count INT DEFAULT 0;
--     
--     SELECT COUNT(*) INTO conflict_count
--     FROM schedules
--     WHERE (teacher_id = p_teacher_id OR classroom_id = p_classroom_id)
--     AND day_of_week = p_day
--     AND (
--         (start_time <= p_start_time AND end_time > p_start_time) OR
--         (start_time < p_end_time AND end_time >= p_end_time) OR
--         (start_time >= p_start_time AND end_time <= p_end_time)
--     )
--     AND (p_exclude_id IS NULL OR id != p_exclude_id);
--     
--     RETURN conflict_count > 0;
-- END //
-- DELIMITER ;

-- Insert default time periods
INSERT INTO time_periods (period_name, start_time, end_time) VALUES
('Period 1', '08:00:00', '08:50:00'),
('Period 2', '09:00:00', '09:50:00'),
('Period 3', '10:00:00', '10:50:00'),
('Break', '10:50:00', '11:10:00'),
('Period 4', '11:10:00', '12:00:00'),
('Period 5', '12:00:00', '12:50:00'),
('Lunch', '12:50:00', '13:40:00'),
('Period 6', '13:40:00', '14:30:00'),
('Period 7', '14:30:00', '15:20:00'),
('Period 8', '15:30:00', '16:20:00');

-- Triggers for analytics (optional)
DELIMITER //

CREATE TRIGGER update_usage_stats 
AFTER INSERT ON search_analytics
FOR EACH ROW
BEGIN
    INSERT INTO usage_stats (stat_date, total_searches, classroom_searches, teacher_searches)
    VALUES (DATE(NEW.created_at), 1, 
            IF(NEW.search_type = 'classroom', 1, 0),
            IF(NEW.search_type = 'teacher', 1, 0))
    ON DUPLICATE KEY UPDATE 
        total_searches = total_searches + 1,
        classroom_searches = classroom_searches + IF(NEW.search_type = 'classroom', 1, 0),
        teacher_searches = teacher_searches + IF(NEW.search_type = 'teacher', 1, 0);
END //

DELIMITER ;

-- Create admin user table
CREATE TABLE admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(150),
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin (password: admin123 - change this!)
INSERT INTO admin_users (username, password_hash, full_name, email) 
VALUES ('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'admin@school.edu');

SHOW TABLES;
SELECT 'Database schema created successfully!' as status;