<?php
// Smart Scheduling System - Database Configuration

class DatabaseConfig {
    // Database settings - Update these for your environment
    private static $host = 'localhost';
    private static $dbname = 'smart_scheduling';
    private static $username = 'your_username';
    private static $password = 'your_password';
    private static $charset = 'utf8mb4';

    public static function getConnection() {
        try {
            $dsn = "mysql:host=" . self::$host . ";dbname=" . self::$dbname . ";charset=" . self::$charset;
            $pdo = new PDO($dsn, self::$username, self::$password);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            return $pdo;
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            throw new Exception("Database connection failed");
        }
    }
}

// Utility functions
function respondWithJson($data) {
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    echo json_encode($data);
    exit;
}

function getCurrentTimeSlot() {
    return date('H:i');
}

function getCurrentDay() {
    return strtolower(date('l'));
}

function formatTime12Hour($time24) {
    return date('g:i A', strtotime($time24));
}

function sanitizeInput($input) {
    return htmlspecialchars(strip_tags(trim($input)));
}
?>