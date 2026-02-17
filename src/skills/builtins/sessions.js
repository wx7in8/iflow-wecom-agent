/**
 * Sessions Skill - Lists recent conversation sessions
 */

const { BaseSkill } = require('../base');

class SessionsSkill extends BaseSkill {
  constructor(config = {}) {
    super('sessions', config);
    this.maxSessions = config.maxSessions || 10;
  }

  async canHandle(content, session) {
    const sessionsTriggers = ['sessions', 'session', '/sessions', '历史', '对话历史'];
    return sessionsTriggers.some(trigger => 
      content.toLowerCase().includes(trigger.toLowerCase())
    );
  }

  async execute(context) {
    const { session, memory, userId } = context;
    
    try {
      const recentSessions = await memory.getRecentSessions(userId, this.maxSessions);
      
      let sessionsText = `📚 **Recent Conversations** (showing ${recentSessions.length})\n\n`;
      
      if (recentSessions.length === 0) {
        sessionsText += 'No previous conversations found.';
      } else {
        recentSessions.forEach((s, index) => {
          const createdAt = new Date(s.created_at).toLocaleString();
          const messageCount = s.history ? s.history.length : 0;
          const isActive = s.id === session.id ? ' (current)' : '';
          
          sessionsText += `${index + 1}. **${createdAt}**${isActive}\n`;
          sessionsText += `   Messages: ${messageCount}\n\n`;
        });
        
        sessionsText += `\nUse \`/new\` to start a fresh conversation.`;
      }
      
      return sessionsText;
    } catch (error) {
      return '❌ Error retrieving session history. Please try again later.';
    }
  }
}

module.exports = SessionsSkill;