// Smart Scheduling System - Time Management
class TimeHandler {
    constructor() {
        this.timeElement = document.getElementById('current-time');
        this.startClock();
    }

    startClock() {
        this.updateTime();
        // Update every second
        setInterval(() => this.updateTime(), 1000);
    }

    updateTime() {
        const now = new Date();
        const timeOptions = {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        };
        
        const dateOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };

        const timeString = now.toLocaleTimeString('en-US', timeOptions);
        const dateString = now.toLocaleDateString('en-US', dateOptions);
        
        this.timeElement.innerHTML = `
            <div style="font-size: 1.1rem; font-weight: bold;">${timeString}</div>
            <div style="font-size: 0.9rem; opacity: 0.8;">${dateString}</div>
        `;
    }

    getCurrentTimeSlot() {
        const now = new Date();
        const timeString = now.toTimeString().slice(0, 5); // HH:MM format
        return timeString;
    }

    getCurrentDayOfWeek() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const today = new Date();
        return days[today.getDay()];
    }

    isSchoolHours() {
        const now = new Date();
        const hour = now.getHours();
        const dayOfWeek = now.getDay(); // 0 = Sunday, 6 = Saturday
        
        // Check if it's a weekday (Monday-Friday) and during school hours (7 AM - 6 PM)
        return dayOfWeek >= 1 && dayOfWeek <= 5 && hour >= 7 && hour < 18;
    }

    formatTimeForDisplay(timeString) {
        // Convert 24-hour format to 12-hour format for display
        const [hours, minutes] = timeString.split(':');
        const hour12 = parseInt(hours) % 12 || 12;
        const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
        return `${hour12}:${minutes} ${ampm}`;
    }

    parseTimeString(timeString) {
        // Parse time string (HH:MM) and return minutes since midnight
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    }

    isTimeBetween(currentTime, startTime, endTime) {
        const current = this.parseTimeString(currentTime);
        const start = this.parseTimeString(startTime);
        const end = this.parseTimeString(endTime);
        
        return current >= start && current <= end;
    }

    getTimeRemaining(endTime) {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const endMinutes = this.parseTimeString(endTime);
        
        const remaining = endMinutes - currentMinutes;
        
        if (remaining <= 0) {
            return null;
        }
        
        const hours = Math.floor(remaining / 60);
        const minutes = remaining % 60;
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else {
            return `${minutes}m`;
        }
    }

    getTimeUntil(startTime) {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const startMinutes = this.parseTimeString(startTime);
        
        let remaining = startMinutes - currentMinutes;
        
        // Handle next day scenario
        if (remaining < 0) {
            remaining += 24 * 60; // Add 24 hours
        }
        
        const hours = Math.floor(remaining / 60);
        const minutes = remaining % 60;
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else {
            return `${minutes}m`;
        }
    }
}

// Initialize time handler when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.timeHandler = new TimeHandler();
});