// Smart Scheduling System - API Client
class ApiClient {
    constructor() {
        this.baseUrl = './api';
    }

    async searchByClassroom(classroom) {
        try {
            const response = await fetch(`${this.baseUrl}/search.php?type=classroom&query=${encodeURIComponent(classroom)}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error (classroom search):', error);
            throw error;
        }
    }

    async searchByTeacher(teacher) {
        try {
            const response = await fetch(`${this.baseUrl}/search.php?type=teacher&query=${encodeURIComponent(teacher)}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error (teacher search):', error);
            throw error;
        }
    }

    async getDailySchedule(day) {
        try {
            const response = await fetch(`${this.baseUrl}/schedule.php?day=${encodeURIComponent(day)}`);
            const data = await response.json();
            return data.success ? data.schedule : [];
        } catch (error) {
            console.error('API Error (daily schedule):', error);
            return [];
        }
    }

    async getAllTeachers() {
        try {
            const response = await fetch(`${this.baseUrl}/search.php?type=teachers`);
            const data = await response.json();
            return data.success ? data.teachers : [];
        } catch (error) {
            console.error('API Error (get teachers):', error);
            return [];
        }
    }

    async getAllClassrooms() {
        try {
            const response = await fetch(`${this.baseUrl}/search.php?type=classrooms`);
            const data = await response.json();
            return data.success ? data.classrooms : [];
        } catch (error) {
            console.error('API Error (get classrooms):', error);
            return [];
        }
    }

    async updateSchedule(scheduleData) {
        try {
            const response = await fetch(`${this.baseUrl}/admin.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'update_schedule',
                    data: scheduleData
                })
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error (update schedule):', error);
            throw error;
        }
    }

    async getSystemStats() {
        try {
            const response = await fetch(`${this.baseUrl}/admin.php?action=stats`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error (system stats):', error);
            throw error;
        }
    }
}