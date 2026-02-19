<?php
// Smart Scheduling System - Search API
require_once 'config.php';

try {
    $pdo = DatabaseConfig::getConnection();
    $type = $_GET['type'] ?? '';
    $query = $_GET['query'] ?? '';

    switch ($type) {
        case 'classroom':
            $result = searchByClassroom($pdo, $query);
            break;
            
        case 'teacher':
            $result = searchByTeacher($pdo, $query);
            break;
            
        case 'teachers':
            $result = getAllTeachers($pdo);
            break;
            
        case 'classrooms':
            $result = getAllClassrooms($pdo);
            break;
            
        default:
            respondWithJson([
                'success' => false,
                'error' => 'Invalid search type'
            ]);
    }
    
    respondWithJson($result);

} catch (Exception $e) {
    error_log("Search API Error: " . $e->getMessage());
    respondWithJson([
        'success' => false,
        'error' => 'Search failed'
    ]);
}

function searchByClassroom($pdo, $classroom) {
    $classroom = sanitizeInput($classroom);
    $currentTime = getCurrentTimeSlot();
    $currentDay = getCurrentDay();
    
    // Find current class in the classroom
    $currentStmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        WHERE c.room_number = ? 
        AND s.day_of_week = ? 
        AND s.start_time <= ? 
        AND s.end_time >= ?
    ");
    
    $currentStmt->execute([$classroom, $currentDay, $currentTime, $currentTime]);
    $current = $currentStmt->fetch();
    
    // Find next class in the classroom
    $upcomingStmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        WHERE c.room_number = ? 
        AND s.day_of_week = ? 
        AND s.start_time > ?
        ORDER BY s.start_time ASC
        LIMIT 1
    ");
    
    $upcomingStmt->execute([$classroom, $currentDay, $currentTime]);
    $upcoming = $upcomingStmt->fetch();
    
    // Check if classroom exists
    $classroomStmt = $pdo->prepare("SELECT * FROM classrooms WHERE room_number = ?");
    $classroomStmt->execute([$classroom]);
    $classroomExists = $classroomStmt->fetch();
    
    if (!$classroomExists) {
        return [
            'success' => false,
            'query' => $classroom,
            'error' => 'Classroom not found'
        ];
    }
    
    return [
        'success' => true,
        'classroom' => $classroom,
        'current' => $current ? formatScheduleItem($current) : null,
        'upcoming' => $upcoming ? formatScheduleItem($upcoming) : null,
        'query' => $classroom
    ];
}

function searchByTeacher($pdo, $teacherName) {
    $teacherName = sanitizeInput($teacherName);
    $currentTime = getCurrentTimeSlot();
    $currentDay = getCurrentDay();
    
    // Find current class for the teacher
    $currentStmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        WHERE t.name LIKE ? 
        AND s.day_of_week = ? 
        AND s.start_time <= ? 
        AND s.end_time >= ?
    ");
    
    $searchTerm = "%{$teacherName}%";
    $currentStmt->execute([$searchTerm, $currentDay, $currentTime, $currentTime]);
    $current = $currentStmt->fetch();
    
    // Find next class for the teacher
    $upcomingStmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        WHERE t.name LIKE ? 
        AND s.day_of_week = ? 
        AND s.start_time > ?
        ORDER BY s.start_time ASC
        LIMIT 1
    ");
    
    $upcomingStmt->execute([$searchTerm, $currentDay, $currentTime]);
    $upcoming = $upcomingStmt->fetch();
    
    // Check if teacher exists
    $teacherStmt = $pdo->prepare("SELECT * FROM teachers WHERE name LIKE ?");
    $teacherStmt->execute([$searchTerm]);
    $teacherExists = $teacherStmt->fetch();
    
    if (!$teacherExists) {
        return [
            'success' => false,
            'query' => $teacherName,
            'error' => 'Teacher not found'
        ];
    }
    
    return [
        'success' => true,
        'teacher' => $teacherExists['name'],
        'current' => $current ? formatScheduleItem($current) : null,
        'upcoming' => $upcoming ? formatScheduleItem($upcoming) : null,
        'query' => $teacherName
    ];
}

function getAllTeachers($pdo) {
    $stmt = $pdo->query("SELECT * FROM teachers ORDER BY name");
    $teachers = $stmt->fetchAll();
    
    return [
        'success' => true,
        'teachers' => $teachers
    ];
}

function getAllClassrooms($pdo) {
    $stmt = $pdo->query("SELECT * FROM classrooms ORDER BY room_number");
    $classrooms = $stmt->fetchAll();
    
    return [
        'success' => true,
        'classrooms' => $classrooms
    ];
}

function formatScheduleItem($item) {
    return [
        'teacher' => $item['teacher'],
        'classroom' => $item['classroom'],
        'subject' => $item['subject'],
        'start_time' => formatTime12Hour($item['start_time']),
        'end_time' => formatTime12Hour($item['end_time']),
        'day_of_week' => $item['day_of_week']
    ];
}
?>