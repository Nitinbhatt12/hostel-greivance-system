// backend/utils/emergencyDetector.js
const db = require('../config/database');

class EmergencyDetector {
  static emergencyKeywords = [
    'fire', 'flood', 'leak', 'emergency', 'urgent', 'critical', 
    'accident', 'medical', 'blood', 'smoke', 'short circuit',
    'electrocution', 'gas leak', 'collapse', 'break in', 'theft',
    'fight', 'violence', 'unconscious', 'bleeding', 'heart attack'
  ];

  static highPriorityKeywords = [
    'broken', 'damaged', 'not working', 'stopped', 'outage',
    'overflow', 'blocked', 'stuck', 'leaking', 'sparking'
  ];

  static detectEmergency(text) {
    if (!text) return { isEmergency: false, priority: 'medium' };

    const lowerText = text.toLowerCase();
    
    const hasEmergency = this.emergencyKeywords.some(keyword => 
      lowerText.includes(keyword)
    );

    if (hasEmergency) {
      return { isEmergency: true, priority: 'emergency' };
    }

    const hasHighPriority = this.highPriorityKeywords.some(keyword =>
      lowerText.includes(keyword)
    );

    if (hasHighPriority) {
      return { isEmergency: false, priority: 'high' };
    }

    return { isEmergency: false, priority: 'medium' };
  }

  static async triggerEmergencyAlerts(complaintId, complaintTitle, emergencyType) {
    try {
      // Get all admins and workers
      const [admins] = await db.execute('SELECT id FROM users WHERE role = "admin"');
      const [workers] = await db.execute('SELECT id FROM users WHERE role = "worker"');

      const allRecipients = [...admins, ...workers];
      
      for (const recipient of allRecipients) {
        await db.execute(
          'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
          [
            recipient.id,
            `🚨 EMERGENCY: ${emergencyType}`,
            `Emergency complaint: ${complaintTitle}. Immediate attention required!`,
            'emergency',
            'complaint',
            complaintId
          ]
        );
      }

      return true;
    } catch (error) {
      console.error('Error creating emergency notifications:', error);
      return false;
    }
  }
}

module.exports = EmergencyDetector;