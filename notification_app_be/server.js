const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const Log = require('../logging_middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (for demo purposes)
let notifications = [];

// Helper function to validate notification data
function validateNotification(data) {
    const { type, recipient, message } = data;
    
    if (!type || !recipient || !message) {
        return { valid: false, error: 'Missing required fields: type, recipient, message' };
    }
    
    const validTypes = ['email', 'sms', 'whatsapp'];
    if (!validTypes.includes(type)) {
        return { valid: false, error: 'Invalid type. Must be: email, sms, or whatsapp' };
    }
    
    if (type === 'email' && !recipient.includes('@')) {
        return { valid: false, error: 'Invalid email format' };
    }
    
    if (type === 'sms' || type === 'whatsapp') {
        if (!/^\d{10,15}$/.test(recipient.replace(/[\s-]/g, ''))) {
            return { valid: false, error: 'Invalid phone number format' };
        }
    }
    
    return { valid: true };
}

// POST /send-notification
app.post('/send-notification', async (req, res) => {
    try {
        const { type, recipient, message, priority = 'medium' } = req.body;
        
        Log("backend", "info", "controller", `Received notification request: ${type} to ${recipient}`);
        
        // Validate input
        const validation = validateNotification({ type, recipient, message });
        if (!validation.valid) {
            Log("backend", "error", "controller", `Validation failed: ${validation.error}`);
            return res.status(400).json({
                success: false,
                error: validation.error
            });
        }
        
        // Create notification object
        const notification = {
            id: uuidv4(),
            type,
            recipient,
            message,
            priority,
            status: 'pending',
            createdAt: new Date().toISOString(),
            retryCount: 0
        };
        
        // Store notification (in real app, this would go to queue)
        notifications.push(notification);
        
        Log("backend", "info", "controller", `Notification queued successfully: ${notification.id}`);
        
        // Simulate async processing (in real app, this would be handled by queue workers)
        setTimeout(() => {
            const notifIndex = notifications.findIndex(n => n.id === notification.id);
            if (notifIndex !== -1) {
                notifications[notifIndex].status = 'sent';
                notifications[notifIndex].sentAt = new Date().toISOString();
                Log("backend", "info", "cron_job", `Notification sent: ${notification.id}`);
            }
        }, 1000);
        
        res.status(201).json({
            success: true,
            notificationId: notification.id,
            status: 'queued',
            message: 'Notification queued successfully'
        });
        
    } catch (error) {
        Log("backend", "error", "controller", `Server error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /notifications
app.get('/notifications', async (req, res) => {
    try {
        const { page = 1, limit = 10, status, type } = req.query;
        
        Log("backend", "info", "controller", `Fetching notifications: page=${page}, limit=${limit}`);
        
        let filteredNotifications = [...notifications];
        
        // Apply filters
        if (status) {
            filteredNotifications = filteredNotifications.filter(n => n.status === status);
        }
        if (type) {
            filteredNotifications = filteredNotifications.filter(n => n.type === type);
        }
        
        // Sort by creation date (newest first)
        filteredNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            notifications: paginatedNotifications,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filteredNotifications.length,
                pages: Math.ceil(filteredNotifications.length / limit)
            }
        });
        
    } catch (error) {
        Log("backend", "error", "controller", `Error fetching notifications: ${error.message}`);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /notifications/:id
app.get('/notifications/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        Log("backend", "info", "controller", `Fetching notification: ${id}`);
        
        const notification = notifications.find(n => n.id === id);
        
        if (!notification) {
            Log("backend", "warn", "controller", `Notification not found: ${id}`);
            return res.status(404).json({
                success: false,
                error: 'Notification not found'
            });
        }
        
        res.json({
            success: true,
            notification
        });
        
    } catch (error) {
        Log("backend", "error", "controller", `Error fetching notification: ${error.message}`);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Root endpoint - API documentation
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Notification System API',
        version: '1.0.0',
        endpoints: {
            'POST /send-notification': 'Send a new notification',
            'GET /notifications': 'Get all notifications with pagination',
            'GET /notifications/:id': 'Get specific notification by ID',
            'GET /health': 'Health check endpoint'
        },
        examples: {
            'send-notification': {
                method: 'POST',
                url: '/send-notification',
                body: {
                    type: 'email',
                    recipient: 'user@example.com',
                    message: 'Your notification message',
                    priority: 'medium'
                }
            }
        },
        documentation: 'See README.md for complete API documentation'
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Notification API is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    Log("backend", "error", "notification_api", `Unhandled error: ${err.message}`);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start server
app.listen(PORT, () => {
    Log("backend", "info", "controller", `Server started on port ${PORT}`);
    console.log(`Notification API server running on port ${PORT}`);
});
