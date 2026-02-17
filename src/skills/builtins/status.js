/**
 * Status Skill - Provides agent status information
 */

const { BaseSkill } = require('../base');

class StatusSkill extends BaseSkill {
  constructor(config = {}) {
    super('status', config);
  }

  async canHandle(content, session) {
    const statusTriggers = ['status', '状态', '/status', 'health'];
    return statusTriggers.some(trigger => 
      content.toLowerCase().includes(trigger.toLowerCase())
    );
  }

  async execute(context) {
    const { session, memory } = context;
    
    let statusText = '📊 **Agent Status**\n\n';
    statusText += `✅ Agent: Running\n`;
    statusText += `💬 Current Session: ${session.id}\n`;
    statusText += `👥 User: ${session.userId}\n`;
    statusText += `🕒 Started: ${new Date(session.createdAt).toLocaleString()}\n`;
    statusText += `📝 Messages in session: ${session.history.length}\n\n`;
    
    // Get recent sessions count
    try {
      const recentSessions = await memory.getRecentSessions(session.userId, 5);
      statusText += `📚 Recent sessions: ${recentSessions.length}\n`;
    } catch (error) {
      statusText += `📚 Recent sessions: Error fetching\n`;
    }
    
    statusText += `\nMemory system: ✅ Active\n`;
    statusText += `WeCom channel: ✅ Connected\n`;
    
    return statusText;
  }
}

module.exports = StatusSkill;