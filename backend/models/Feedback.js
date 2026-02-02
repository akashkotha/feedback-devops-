/**
 * Feedback Model - Mongoose Schema
 * Defines the structure for feedback documents in MongoDB
 */

const mongoose = require('mongoose');

// Define the Feedback Schema
const feedbackSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true,
        minlength: [3, 'Subject must be at least 3 characters long'],
        maxlength: [200, 'Subject cannot exceed 200 characters']
    },
    feedback: {
        type: String,
        required: [true, 'Feedback is required'],
        trim: true,
        minlength: [10, 'Feedback must be at least 10 characters long'],
        maxlength: [2000, 'Feedback cannot exceed 2000 characters']
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true // Adds createdAt and updatedAt fields automatically
});

// Add indexes for better query performance
feedbackSchema.index({ timestamp: -1 }); // For sorting by newest first
feedbackSchema.index({ subject: 1 }); // For filtering by subject

// Create and export the Feedback model
const Feedback = mongoose.model('Feedback', feedbackSchema);

module.exports = Feedback;
