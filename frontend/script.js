/**
 * Student Feedback Management System - Frontend JavaScript
 * Handles form submission, API communication, and dynamic UI updates
 */

// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const feedbackForm = document.getElementById('feedback-form');
const feedbackList = document.getElementById('feedback-list');
const emptyState = document.getElementById('empty-state');
const studentAlert = document.getElementById('student-alert');
const adminAlert = document.getElementById('admin-alert');
const submitBtn = document.getElementById('submit-btn');

/**
 * Switch between Student and Admin views
 * @param {string} view - 'student' or 'admin'
 */
function switchView(view) {
    const studentView = document.getElementById('student-view');
    const adminView = document.getElementById('admin-view');
    const studentTab = document.getElementById('student-tab-btn');
    const adminTab = document.getElementById('admin-tab-btn');

    if (view === 'student') {
        studentView.classList.add('active');
        adminView.classList.remove('active');
        studentTab.classList.add('active');
        adminTab.classList.remove('active');
    } else if (view === 'admin') {
        adminView.classList.add('active');
        studentView.classList.remove('active');
        adminTab.classList.add('active');
        studentTab.classList.remove('active');
        
        // Load feedback when switching to admin view
        loadFeedback();
    }
}

/**
 * Display alert message
 * @param {HTMLElement} alertElement - Alert container element
 * @param {string} message - Message to display
 * @param {string} type - 'success' or 'error'
 */
function showAlert(alertElement, message, type) {
    alertElement.className = `alert alert-${type}`;
    alertElement.textContent = message;
    alertElement.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        alertElement.classList.add('hidden');
    }, 5000);
}

/**
 * Validate form inputs
 * @param {Object} data - Form data object
 * @returns {Object} Validation result with isValid and message
 */
function validateForm(data) {
    if (!data.name || data.name.trim().length < 2) {
        return { isValid: false, message: 'Please enter a valid name (at least 2 characters)' };
    }
    
    if (!data.subject || data.subject.trim().length < 3) {
        return { isValid: false, message: 'Please enter a valid subject (at least 3 characters)' };
    }
    
    if (!data.feedback || data.feedback.trim().length < 10) {
        return { isValid: false, message: 'Please provide detailed feedback (at least 10 characters)' };
    }
    
    return { isValid: true };
}

/**
 * Handle feedback form submission
 */
feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(feedbackForm);
    const data = {
        name: formData.get('name').trim(),
        subject: formData.get('subject').trim(),
        feedback: formData.get('feedback').trim()
    };
    
    // Validate form
    const validation = validateForm(data);
    if (!validation.isValid) {
        showAlert(studentAlert, validation.message, 'error');
        return;
    }
    
    // Disable submit button and show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Submitting...';
    
    try {
        // Send feedback to backend
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        // Show success message
        showAlert(studentAlert, '✅ Feedback submitted successfully! Thank you for your input.', 'success');
        
        // Reset form
        feedbackForm.reset();
        
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showAlert(studentAlert, '❌ Failed to submit feedback. Please ensure the backend server is running and try again.', 'error');
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Feedback';
    }
});

/**
 * Load and display all feedback from backend
 */
async function loadFeedback() {
    try {
        // Show loading state
        feedbackList.innerHTML = '<div style="text-align: center; padding: 2rem;"><span class="loading"></span> Loading feedback...</div>';
        emptyState.classList.add('hidden');
        
        // Fetch feedback from backend
        const response = await fetch(`${API_BASE_URL}/feedback`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const feedbackData = await response.json();
        
        // Clear loading state
        feedbackList.innerHTML = '';
        
        // Check if there's any feedback
        if (feedbackData.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        
        // Hide empty state
        emptyState.classList.add('hidden');
        
        // Render feedback items (newest first)
        feedbackData.reverse().forEach((item, index) => {
            const feedbackItem = createFeedbackItem(item, index);
            feedbackList.appendChild(feedbackItem);
        });
        
    } catch (error) {
        console.error('Error loading feedback:', error);
        feedbackList.innerHTML = '';
        showAlert(adminAlert, '❌ Failed to load feedback. Please ensure the backend server is running.', 'error');
        emptyState.classList.remove('hidden');
    }
}

/**
 * Create a feedback item DOM element
 * @param {Object} feedback - Feedback data object
 * @param {number} index - Item index for animation delay
 * @returns {HTMLElement} Feedback item element
 */
function createFeedbackItem(feedback, index) {
    const item = document.createElement('div');
    item.className = 'feedback-item';
    item.style.animationDelay = `${index * 0.1}s`;
    
    // Format timestamp
    const timestamp = new Date(feedback.timestamp).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    item.innerHTML = `
        <div class="feedback-header">
            <span class="feedback-name">👤 ${escapeHtml(feedback.name)}</span>
            <span class="feedback-subject">${escapeHtml(feedback.subject)}</span>
        </div>
        <p class="feedback-message">${escapeHtml(feedback.feedback)}</p>
        <p class="feedback-timestamp">📅 Submitted on ${timestamp}</p>
    `;
    
    return item;
}

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Student Feedback Management System initialized');
    
    // Load feedback if admin view is active on page load
    const adminView = document.getElementById('admin-view');
    if (adminView.classList.contains('active')) {
        loadFeedback();
    }
});
