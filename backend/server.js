/**
 * Student Feedback Management System - Backend Server with Native MongoDB Driver
 * RESTful API built with Node.js, Express.js, and MongoDB Native Driver
 */

require('dotenv').config(); // Load environment variables
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors()); // Enable CORS for frontend communication
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// MongoDB Client with Stable API
const client = new MongoClient(MONGODB_URI, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

// Connection state
let isMongoDBConnected = false;
let db;
let feedbackCollection;

/**
 * Connect to MongoDB with retry logic
 */
async function connectToMongoDB() {
    try {
        await client.connect();

        // Ping to confirm connection
        await client.db("admin").command({ ping: 1 });

        // Get database and collection references
        db = client.db("student-feedback");
        feedbackCollection = db.collection("feedbacks");

        isMongoDBConnected = true;
        console.log('✅ Connected to MongoDB Atlas successfully!');
        console.log('📊 Database: student-feedback');
        console.log('🔗 Using MongoDB Native Driver with Stable API v1');

    } catch (error) {
        isMongoDBConnected = false;
        console.error('❌ MongoDB connection error:', error.message);
        console.log('⚠️  Server will continue running, but data will not persist');
        console.log('💡 Please check:');
        console.log('   1. IP address is whitelisted in MongoDB Atlas');
        console.log('   2. Connection string is correct in .env file');
        console.log('   3. Network/firewall allows MongoDB connections');
        console.log('🔄 Will retry connection in 30 seconds...');

        // Retry connection after 30 seconds
        setTimeout(connectToMongoDB, 30000);
    }
}

// Start connection attempt
connectToMongoDB();

/**
 * Root endpoint - API information
 */
app.get('/', (req, res) => {
    res.json({
        message: 'Student Feedback Management System API',
        version: '2.0.0',
        database: 'MongoDB Atlas (Native Driver)',
        connectionStatus: isMongoDBConnected ? 'Connected' : 'Disconnected',
        endpoints: {
            'GET /api/feedback': 'Retrieve all feedback submissions',
            'POST /api/feedback': 'Submit new feedback',
            'GET /api/stats': 'Get feedback statistics'
        },
        status: 'running'
    });
});

/**
 * GET /api/feedback
 * Retrieve all feedback submissions from MongoDB
 */
app.get('/api/feedback', async (req, res) => {
    try {
        // Check MongoDB connection
        if (!isMongoDBConnected) {
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Database connection not established. Please check MongoDB Atlas configuration.'
            });
        }

        // Fetch all feedback from database, sorted by newest first
        const feedbackList = await feedbackCollection
            .find({})
            .sort({ timestamp: -1 })
            .toArray();

        res.status(200).json(feedbackList);
    } catch (error) {
        console.error('Error retrieving feedback:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve feedback from database'
        });
    }
});

/**
 * POST /api/feedback
 * Submit new feedback to MongoDB
 * Request body: { name, subject, feedback }
 */
app.post('/api/feedback', async (req, res) => {
    try {
        // Check MongoDB connection
        if (!isMongoDBConnected) {
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Database connection not established. Please check MongoDB Atlas configuration.'
            });
        }

        const { name, subject, feedback } = req.body;

        // Validation
        if (!name || !subject || !feedback) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'All fields (name, subject, feedback) are required'
            });
        }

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

        // Create feedback document
        const newFeedback = {
            name: name.trim(),
            subject: subject.trim(),
            feedback: feedback.trim(),
            timestamp: new Date()
        };

        // Insert into database
        const result = await feedbackCollection.insertOne(newFeedback);

        // Add the inserted ID to the response
        newFeedback._id = result.insertedId;

        console.log(`✅ New feedback saved to database from: ${newFeedback.name}`);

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
            message: 'Failed to submit feedback to database'
        });
    }
});

/**
 * GET /api/stats
 * Get feedback statistics from MongoDB
 */
app.get('/api/stats', async (req, res) => {
    try {
        // Check MongoDB connection
        if (!isMongoDBConnected) {
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Database connection not established',
                database: 'MongoDB Atlas (Disconnected)'
            });
        }

        // Get total count
        const totalFeedback = await feedbackCollection.countDocuments();

        // Get unique subjects using aggregation (Strict API compatible)
        const subjectsAgg = await feedbackCollection.aggregate([
            { $group: { _id: "$subject" } },
            { $sort: { _id: 1 } }
        ]).toArray();
        const subjects = subjectsAgg.map(item => item._id);

        // Get latest feedback timestamp
        const latestFeedback = await feedbackCollection
            .find({})
            .sort({ timestamp: -1 })
            .limit(1)
            .toArray();

        const stats = {
            totalFeedback,
            subjects,
            latestFeedback: latestFeedback.length > 0 ? latestFeedback[0].timestamp : null,
            database: 'MongoDB Atlas (Native Driver)'
        };

        res.status(200).json(stats);
    } catch (error) {
        console.error('Error retrieving stats:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve statistics from database'
        });
    }
});

/**
 * DELETE /api/feedback/:id
 * Delete a specific feedback (bonus endpoint for admin)
 */
app.delete('/api/feedback/:id', async (req, res) => {
    try {
        // Check MongoDB connection
        if (!isMongoDBConnected) {
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Database connection not established'
            });
        }

        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid ID',
                message: 'The provided feedback ID is not valid'
            });
        }

        const result = await feedbackCollection.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Feedback not found'
            });
        }

        console.log(`🗑️  Deleted feedback with ID: ${id}`);

        res.status(200).json({
            success: true,
            message: 'Feedback deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting feedback:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to delete feedback'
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
    console.log('='.repeat(60));
    console.log('🎓 Student Feedback Management System - Backend v2.0');
    console.log('='.repeat(60));
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
    console.log(`💾 Database: MongoDB Atlas (Native Driver + Stable API)`);
    console.log('Press Ctrl+C to stop the server');
    console.log('='.repeat(60));
});

/**
 * Graceful shutdown
 */
process.on('SIGINT', async () => {
    console.log('\n\n🛑 Shutting down server gracefully...');

    try {
        if (isMongoDBConnected) {
            await client.close();
            console.log('✅ MongoDB connection closed');
        }

        if (feedbackCollection) {
            const totalFeedback = await feedbackCollection.countDocuments();
            console.log(`📊 Total feedback in database: ${totalFeedback}`);
        }
    } catch (error) {
        console.error('Error during shutdown:', error);
    }

    process.exit(0);
});
