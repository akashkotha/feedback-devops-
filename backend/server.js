/**
 * Student Feedback Management System - Backend Server
 * RESTful API built with Node.js and Express.js
 */

const express = require('express');
const cors = require('cors');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS for frontend communication
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// In-memory storage for feedback (will be lost on server restart)
let feedbackStore = [];
let feedbackIdCounter = 1;

/**
 * Root endpoint - API information
 */
app.get('/', (req, res) => {
    res.json({
        message: 'Student Feedback Management System API',
        version: '1.0.0',
        endpoints: {
            'GET /api/feedback': 'Retrieve all feedback submissions',
            'POST /api/feedback': 'Submit new feedback'
        },
        status: 'running'
    });
});

/**
 * GET /api/feedback
 * Retrieve all feedback submissions
 */
app.get('/api/feedback', (req, res) => {
    try {
        res.status(200).json(feedbackStore);
    } catch (error) {
        console.error('Error retrieving feedback:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve feedback'
        });
    }
});

/**
 * POST /api/feedback
 * Submit new feedback
 * Request body: { name, subject, feedback }
 */
app.post('/api/feedback', (req, res) => {
    try {
        const { name, subject, feedback } = req.body;

        // Validation
        if (!name || !subject || !feedback) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'All fields (name, subject, feedback) are required'
            });
        }

        // Additional validation
        if (name.trim().length < 2) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'Name must be at least 2 characters long'
            });
        }

        if (subject.trim().length < 3) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'Subject must be at least 3 characters long'
            });
        }

        if (feedback.trim().length < 10) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'Feedback must be at least 10 characters long'
            });
        }

        // Create feedback object
        const newFeedback = {
            id: feedbackIdCounter++,
            name: name.trim(),
            subject: subject.trim(),
            feedback: feedback.trim(),
            timestamp: new Date().toISOString()
        };

        // Store feedback
        feedbackStore.push(newFeedback);

        console.log(`New feedback received from: ${newFeedback.name}`);

        // Send success response
        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            data: newFeedback
        });

    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to submit feedback'
        });
    }
});

/**
 * GET /api/stats
 * Get feedback statistics (bonus endpoint)
 */
app.get('/api/stats', (req, res) => {
    try {
        const stats = {
            totalFeedback: feedbackStore.length,
            subjects: [...new Set(feedbackStore.map(f => f.subject))],
            latestFeedback: feedbackStore.length > 0
                ? feedbackStore[feedbackStore.length - 1].timestamp
                : null
        };

        res.status(200).json(stats);
    } catch (error) {
        console.error('Error retrieving stats:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve statistics'
        });
    }
});

/**
 * 404 handler for undefined routes
 */
app.use((req, res) => {
    res.status(404).json({
        error: 'Not found',
        message: `Route ${req.method} ${req.path} not found`
    });
});

/**
 * Global error handler
 */
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

/**
 * Start the server
 */
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('Student Feedback Management System - Backend');
    console.log('='.repeat(50));
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoints available at http://localhost:${PORT}/api`);
    console.log('Press Ctrl+C to stop the server');
    console.log('='.repeat(50));
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nShutting down server gracefully...');
    console.log(`Total feedback received: ${feedbackStore.length}`);
    process.exit(0);
});
