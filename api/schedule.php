<?php
// Smart Scheduling System - Schedule API
require_once 'config.php';

try {
    $pdo = DatabaseConfig::getConnection();
    $day = $_GET['day'] ?? getCurrentDay();
    
    $result = getDailySchedule($pdo, $day);
    respondWithJson($result);

} catch (Exception $e) {
    error_log("Schedule API Error: " . $e->getMessage());
    respondWithJson([
        'success' => false,
        'error' => 'Failed to load schedule'
    ]);
}

function getDailySchedule($pdo, $day) {
    $day = sanitizeInput($day);
    
    $stmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        WHERE s.day_of_week = ?
        ORDER BY s.start_time ASC
    ");
    
    $stmt->execute([$day]);
    $schedule = $stmt->fetchAll();
    
    // Format the schedule items
    $formattedSchedule = array_map(function($item) {
        return [
            'id' => $item['id'],
            'teacher' => $item['teacher'],
            'classroom' => $item['classroom'],
            'subject' => $item['subject'],
            'start_time' => $item['start_time'],
            'end_time' => $item['end_time'],
            'day_of_week' => $item['day_of_week']
        ];
    }, $schedule);
    
    return [
        'success' => true,
        'day' => $day,
        'schedule' => $formattedSchedule
    ];
}

function getWeeklySchedule($pdo, $teacherId = null, $classroomId = null) {
    $whereClause = "WHERE 1=1";
    $params = [];
    
    if ($teacherId) {
        $whereClause .= " AND s.teacher_id = ?";
        $params[] = $teacherId;
    }
    
    if ($classroomId) {
        $whereClause .= " AND s.classroom_id = ?";
        $params[] = $classroomId;
    }
    
    $stmt = $pdo->prepare("
        SELECT s.*, t.name as teacher, c.room_number as classroom, sub.name as subject
        FROM schedules s
        JOIN teachers t ON s.teacher_id = t.id
        JOIN classrooms c ON s.classroom_id = c.id
        JOIN subjects sub ON s.subject_id = sub.id
        {$whereClause}
        ORDER BY 
            FIELD(s.day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
            s.start_time ASC
    ");
    
    $stmt->execute($params);
    $schedule = $stmt->fetchAll();
    
    // Group by day
    $weeklySchedule = [];
    foreach ($schedule as $item) {
        $day = $item['day_of_week'];
        if (!isset($weeklySchedule[$day])) {
            $weeklySchedule[$day] = [];
        }
        $weeklySchedule[$day][] = [
            'id' => $item['id'],
            'teacher' => $item['teacher'],
            'classroom' => $item['classroom'],
            'subject' => $item['subject'],
            'start_time' => $item['start_time'],
            'end_time' => $item['end_time']
        ];
    }
    
    return [
        'success' => true,
        'schedule' => $weeklySchedule
    ];
}
?>