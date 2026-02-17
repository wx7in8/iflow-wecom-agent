/**
 * New Session Skill - Starts a fresh conversation
 */

const { BaseSkill } = require('../base');
const { v4: uuidv4 } = require('uuid');

class NewSessionSkill extends BaseSkill {
  constructor(config = {}) {
    super('new_session', config);
  }

  async canHandle(content, session) {
    const newTriggers = ['new', 'new session', '/new', '新对话', '重新开始'];
    return newTriggers.some(trigger => 
      content.toLowerCase().includes(trigger.toLowerCase())
    );
  }

  async execute(context) {
    const { session, memory, userId } = context;
    
    // Create new session
    const newSession = {
      id: uuidv4(),
      userId: userId,
      createdAt: new Date().toISOString(),
      context: {},
      history: []
    };
    
    await memory.saveSession(newSession);
    
    return '🔄 **New conversation started!**\n\nI\'ve cleared our previous context. How can I help you today?';
  }
}

module.exports = NewSessionSkill;