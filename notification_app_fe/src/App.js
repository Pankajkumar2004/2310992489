import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:3000';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    type: 'email',
    recipient: '',
    message: '',
    priority: 'medium'
  });

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/notifications`);
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.notifications);
      } else {
        setError('Failed to fetch notifications');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/send-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Notification queued successfully! ID: ${data.notificationId}`);
        setFormData({
          type: 'email',
          recipient: '',
          message: '',
          priority: 'medium'
        });
        // Refresh notifications list
        setTimeout(() => fetchNotifications(), 1500);
      } else {
        setError(data.error || 'Failed to send notification');
      }
    } catch (err) {
      setError('Error sending notification');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'email': return '📧';
      case 'sms': return '💬';
      case 'whatsapp': return '📱';
      default: return '📢';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔔 Notification System</h1>
      </header>

      <main className="main-content">
        {/* Notification Form */}
        <section className="form-section">
          <h2>Send Notification</h2>
          
          {error && <div className="alert error">{error}</div>}
          {success && <div className="alert success">{success}</div>}

          <form onSubmit={handleSubmit} className="notification-form">
            <div className="form-group">
              <label htmlFor="type">Notification Type:</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
              >
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="recipient">
                Recipient:
                {formData.type === 'email' && ' (email@example.com)'}
                {(formData.type === 'sms' || formData.type === 'whatsapp') && ' (phone number)'}
              </label>
              <input
                type="text"
                id="recipient"
                name="recipient"
                value={formData.recipient}
                onChange={handleInputChange}
                placeholder={
                  formData.type === 'email' 
                    ? 'user@example.com' 
                    : '+1234567890'
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message:</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Enter your notification message..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority:</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Sending...' : 'Send Notification'}
            </button>
          </form>
        </section>

        {/* Notifications List */}
        <section className="list-section">
          <div className="list-header">
            <h2>Recent Notifications</h2>
            <button onClick={fetchNotifications} disabled={loading} className="refresh-btn">
              🔄 Refresh
            </button>
          </div>

          {loading && notifications.length === 0 ? (
            <div className="loading">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <p>No notifications yet. Send your first notification above!</p>
            </div>
          ) : (
            <div className="notifications-list">
              {notifications.map((notification) => (
                <div key={notification.id} className="notification-item">
                  <div className="notification-header">
                    <span className="notification-type">
                      {getTypeIcon(notification.type)} {notification.type.toUpperCase()}
                    </span>
                    <span 
                      className="notification-status"
                      style={{ color: getStatusColor(notification.status) }}
                    >
                      {notification.status.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="notification-content">
                    <p className="recipient">To: {notification.recipient}</p>
                    <p className="message">{notification.message}</p>
                  </div>
                  
                  <div className="notification-footer">
                    <span className="priority">Priority: {notification.priority}</span>
                    <span className="timestamp">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
