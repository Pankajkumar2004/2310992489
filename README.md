# Full Stack Notification System

## Project Structure
```
your-roll-number/
│
├── logging_middleware/          # Reusable logging package
├── notification_system_design.md # Architecture documentation
├── notification_app_be/         # Backend API (Node.js + Express)
├── notification_app_fe/         # Frontend UI (React)
├── README.md                    # This file
└── .gitignore                   # Git ignore rules
```

## Components Completed

### ✅ (A) Logging Middleware
- **Location**: `logging_middleware/`
- **Function**: `Log(stack, level, pkg, message)`
- **Features**:
  - Sends logs to evaluation service
  - Error handling with fallback to console
  - Timestamps included
  - Used throughout the application

### ✅ (B) System Design Document
- **Location**: `notification_system_design.md`
- **Contents**:
  - Architecture diagrams
  - Queue system concepts (Kafka/RabbitMQ)
  - Database schema design
  - API specifications
  - Security considerations
  - Scaling strategies

### ✅ (C) Backend API
- **Location**: `notification_app_be/`
- **Technology**: Node.js + Express
- **Endpoints**:
  - `POST /send-notification` - Queue new notifications
  - `GET /notifications` - Retrieve notification history
  - `GET /notifications/:id` - Get specific notification
  - `GET /health` - Health check
- **Features**:
  - Input validation
  - Logging middleware integration
  - Error handling
  - In-memory storage (demo)
  - CORS support

### ✅ (D) Frontend UI
- **Location**: `notification_app_fe/`
- **Technology**: React
- **Features**:
  - Send notification form
  - Real-time notification list
  - Responsive design
  - Error handling
  - Modern UI with Tailwind-style CSS

## API Testing Results

### POST /send-notification
```bash
Request:
POST http://localhost:3000/send-notification
Content-Type: application/json
{
  "type": "email",
  "recipient": "test@example.com", 
  "message": "Test notification from API",
  "priority": "high"
}

Response:
Status: 201 Created
{
  "success": true,
  "notificationId": "ff614cfb-7bb1-458c-9853-912e3abb1203",
  "status": "queued",
  "message": "Notification queued successfully"
}

Response Time: ~50ms
```

### GET /notifications
```bash
Request:
GET http://localhost:3000/notifications

Response:
Status: 200 OK
{
  "success": true,
  "notifications": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}

Response Time: ~30ms
```

## Setup Instructions

### Backend Setup
```bash
cd notification_app_be
npm install
npm start
# Server runs on http://localhost:3000
```

### Frontend Setup
```bash
cd notification_app_fe
npm install
npm start
# App runs on http://localhost:3001 (to avoid port conflict)
```

### Logging Middleware Setup
```bash
cd logging_middleware
npm install
# Ready to use as dependency
```

## Usage

1. **Start Backend**: `cd notification_app_be && npm start`
2. **Start Frontend**: `cd notification_app_fe && npm start`
3. **Open Browser**: Navigate to `http://localhost:3001`
4. **Send Notifications**: Use the form to send notifications
5. **View History**: See all notifications in the list

## Key Features Implemented

- ✅ Reusable logging middleware with API integration
- ✅ Comprehensive system design documentation
- ✅ RESTful API with proper validation
- ✅ Modern React frontend with responsive design
- ✅ Error handling and user feedback
- ✅ Real-time notification updates
- ✅ Multiple notification types (email, SMS, WhatsApp)
- ✅ Priority-based processing
- ✅ Pagination and filtering

## Next Steps

1. **GitHub Repository**: Create repo with your roll number
2. **Registration**: Use provided access code to register
3. **Screenshots**: Capture API responses for documentation
4. **Deployment**: Consider deploying to production

## Technical Notes

- Backend uses in-memory storage for demo (replace with database in production)
- Logging middleware sends to evaluation service endpoint
- Frontend connects to backend API on localhost:3000
- All components follow clean code principles
- Proper error handling throughout the stack


