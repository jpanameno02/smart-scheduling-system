// Smart Scheduling System - Search Functionality
class SearchManager {
    constructor() {
        this.currentTab = 'classroom';
        this.apiClient = new ApiClient();
        this.initializeEventListeners();
        this.loadDailySchedule();
    }

    initializeEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });

        // Search forms
        document.getElementById('classroom-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.searchByClassroom();
        });

        document.getElementById('teacher-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.searchByTeacher();
        });

        // Day selector
        document.getElementById('day-select').addEventListener('change', () => {
            this.loadDailySchedule();
        });

        // Auto-refresh every minute
        setInterval(() => {
            this.loadDailySchedule();
            this.refreshCurrentTime();
        }, 60000);
    }

    switchTab(e) {
        const targetTab = e.target.dataset.tab;
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        // Update active panel
        document.querySelectorAll('.search-panel').forEach(panel => panel.classList.remove('active'));
        document.getElementById(`${targetTab}-search`).classList.add('active');

        this.currentTab = targetTab;
        this.clearResults();
    }

    async searchByClassroom() {
        const classroom = document.getElementById('classroom-input').value.trim();
        if (!classroom) return;

        this.showLoading();
        
        try {
            const result = await this.apiClient.searchByClassroom(classroom);
            this.displayClassroomResult(result);
        } catch (error) {
            this.showError('Failed to search classroom. Please try again.');
            console.error('Classroom search error:', error);
        }
    }

    async searchByTeacher() {
        const teacher = document.getElementById('teacher-input').value.trim();
        if (!teacher) return;

        this.showLoading();
        
        try {
            const result = await this.apiClient.searchByTeacher(teacher);
            this.displayTeacherResult(result);
        } catch (error) {
            this.showError('Failed to search teacher. Please try again.');
            console.error('Teacher search error:', error);
        }
    }

    displayClassroomResult(result) {
        const resultsSection = document.getElementById('search-results');
        
        if (!result.success) {
            resultsSection.innerHTML = `
                <div class="error">
                    <strong>Classroom not found</strong><br>
                    No schedule found for classroom "${result.query}". Please check the classroom number.
                </div>
            `;
        } else {
            const current = result.current;
            const upcoming = result.upcoming;
            
            let html = `
                <div class="search-result">
                    <div class="result-header">
                        <div class="result-title">🏫 Classroom ${result.classroom}</div>
                        <div class="result-status ${current ? 'status-current' : 'status-upcoming'}">
                            ${current ? 'Currently In Use' : 'Available'}
                        </div>
                    </div>
                    <div class="result-details">
            `;

            if (current) {
                html += `
                    <strong>Current Class:</strong> ${current.subject}<br>
                    <strong>Teacher:</strong> ${current.teacher}<br>
                    <strong>Time:</strong> ${current.start_time} - ${current.end_time}<br>
                `;
            } else {
                html += `<strong>Status:</strong> No current class scheduled<br>`;
            }

            if (upcoming) {
                html += `
                    <br><strong>Next Class:</strong> ${upcoming.subject} with ${upcoming.teacher}<br>
                    <strong>Time:</strong> ${upcoming.start_time} - ${upcoming.end_time}
                `;
            }

            html += `</div></div>`;
            resultsSection.innerHTML = html;
        }

        this.showResults();
    }

    displayTeacherResult(result) {
        const resultsSection = document.getElementById('search-results');
        
        if (!result.success) {
            resultsSection.innerHTML = `
                <div class="error">
                    <strong>Teacher not found</strong><br>
                    No schedule found for teacher "${result.query}". Please check the spelling.
                </div>
            `;
        } else {
            const current = result.current;
            const upcoming = result.upcoming;
            
            let html = `
                <div class="search-result">
                    <div class="result-header">
                        <div class="result-title">👨‍🏫 ${result.teacher}</div>
                        <div class="result-status ${current ? 'status-current' : 'status-upcoming'}">
                            ${current ? 'Currently Teaching' : 'Available'}
                        </div>
                    </div>
                    <div class="result-details">
            `;

            if (current) {
                html += `
                    <strong>Current Location:</strong> Classroom ${current.classroom}<br>
                    <strong>Subject:</strong> ${current.subject}<br>
                    <strong>Time:</strong> ${current.start_time} - ${current.end_time}<br>
                `;
            } else {
                html += `<strong>Status:</strong> No current class scheduled<br>`;
            }

            if (upcoming) {
                html += `
                    <br><strong>Next Class:</strong> ${upcoming.subject} in Classroom ${upcoming.classroom}<br>
                    <strong>Time:</strong> ${upcoming.start_time} - ${upcoming.end_time}
                `;
            }

            html += `</div></div>`;
            resultsSection.innerHTML = html;
        }

        this.showResults();
    }

    async loadDailySchedule() {
        const selectedDay = document.getElementById('day-select').value;
        const currentDay = this.getCurrentDay().toLowerCase();
        
        // Auto-select current day
        if (document.getElementById('day-select').value !== currentDay) {
            document.getElementById('day-select').value = currentDay;
        }

        try {
            const schedule = await this.apiClient.getDailySchedule(selectedDay);
            this.displayDailySchedule(schedule);
        } catch (error) {
            console.error('Failed to load daily schedule:', error);
        }
    }

    displayDailySchedule(schedule) {
        const scheduleContainer = document.getElementById('daily-schedule');
        const currentTime = new Date();
        const currentTimeStr = currentTime.toTimeString().slice(0, 5);

        let html = '';
        
        if (schedule.length === 0) {
            html = '<div class="schedule-item">No classes scheduled for this day.</div>';
        } else {
            schedule.forEach(item => {
                const isCurrentClass = this.isCurrentTime(item.start_time, item.end_time, currentTimeStr);
                const className = isCurrentClass ? 'schedule-item current' : 'schedule-item';
                
                html += `
                    <div class="${className}">
                        <div class="time-slot">${item.start_time} - ${item.end_time}</div>
                        <div class="subject">${item.subject}</div>
                        <div class="teacher-name">${item.teacher}</div>
                        <div class="classroom-number">${item.classroom}</div>
                    </div>
                `;
            });
        }

        scheduleContainer.innerHTML = html;
    }

    isCurrentTime(startTime, endTime, currentTime) {
        return currentTime >= startTime && currentTime <= endTime;
    }

    getCurrentDay() {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = new Date();
        return days[today.getDay()];
    }

    showLoading() {
        const resultsSection = document.getElementById('search-results');
        resultsSection.innerHTML = '<div class="loading">🔍 Searching...</div>';
        this.showResults();
    }

    showResults() {
        document.getElementById('results-section').classList.add('show');
    }

    clearResults() {
        document.getElementById('results-section').classList.remove('show');
    }

    showError(message) {
        const resultsSection = document.getElementById('search-results');
        resultsSection.innerHTML = `<div class="error">${message}</div>`;
        this.showResults();
    }

    refreshCurrentTime() {
        // Time handler will update automatically
        if (window.timeHandler) {
            window.timeHandler.updateTime();
        }
    }
}

// Initialize search manager when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.searchManager = new SearchManager();
});