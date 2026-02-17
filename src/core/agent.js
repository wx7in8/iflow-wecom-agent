/**
 * Agent Core - Main orchestration logic
 * 
 * Handles:
 * - Message routing between channels and skills
 * - Conversation context management
 * - Skill execution and fallback handling
 * - Error recovery and logging
 */

const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
const { SkillManager } = require('../skills/manager');
const path = require('path');

class Agent {
  constructor({ memory, channels }) {
    this.memory = memory;
    this.channels = channels;
    this.skillManager = new SkillManager();
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.File({ filename: 'logs/agent.log' }),
        new winston.transports.Console()
      ]
    });
  }

  async start() {
    // Initialize all channels
    for (const channel of this.channels) {
      await channel.connect(this.handleMessage.bind(this));
    }
    
    // Load skills
    await this.loadSkills();
    
    this.logger.info('Agent started successfully');
  }

  async handleMessage(message) {
    try {
      const { sessionId, userId, content, channel } = message;
      
      // Get or create session context
      let session = await this.memory.getSession(sessionId);
      if (!session) {
        session = {
          id: sessionId,
          userId,
          createdAt: new Date().toISOString(),
          context: {},
          history: []
        };
        await this.memory.saveSession(session);
      }

      // Add message to history
      session.history.push({
        id: uuidv4(),
        role: 'user',
        content,
        timestamp: new Date().toISOString()
      });

      // Route to appropriate skill or handle generically
      const response = await this.processMessage(content, session, userId);
      
      // Send response back through the same channel
      await channel.sendMessage({
        sessionId,
        userId,
        content: response,
        replyTo: message.id
      });

      // Update session with response
      session.history.push({
        id: uuidv4(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      });
      await this.memory.saveSession(session);

    } catch (error) {
      this.logger.error('Error handling message:', error);
      // Send error response
      await message.channel.sendMessage({
        sessionId: message.sessionId,
        userId: message.userId,
        content: '❌ Sorry, I encountered an error processing your request. Please try again.'
      });
    }
  }

  async processMessage(content, session, userId) {
    // Route message to appropriate skill
    const skillName = await this.skillManager.routeMessage(content, session);
    
    if (skillName) {
      // Execute specific skill
      const context = {
        content,
        session,
        userId,
        memory: this.memory,
        skills: this.skillManager.getAllSkills()
      };
      return await this.skillManager.executeSkill(skillName, context);
    } else {
      // Handle as general conversation (placeholder for iFlow integration)
      return `Received: "${content}"\n\nI'll integrate this with iFlow CLI in the next phase. For now, try commands like /help, /status, /new, or /sessions!`;
    }
  }

  async loadSkills() {
    // Load built-in skills manually since dynamic require can be tricky
    try {
      const HelpSkill = require('../skills/builtins/help');
      const StatusSkill = require('../skills/builtins/status');
      const NewSessionSkill = require('../skills/builtins/new_session');
      const SessionsSkill = require('../skills/builtins/sessions');
      const IFlowConversationSkill = require('../skills/builtins/iflow_conversation');
      
      this.skillManager.skills.set('help', new HelpSkill());
      this.skillManager.skills.set('status', new StatusSkill());
      this.skillManager.skills.set('new_session', new NewSessionSkill());
      this.skillManager.skills.set('sessions', new SessionsSkill());
      this.skillManager.skills.set('iflow_conversation', new IFlowConversationSkill());
      
      this.logger.info('Built-in skills loaded successfully');
    } catch (error) {
      this.logger.error('Error loading built-in skills:', error);
    }
    
    // Load user skills from config (if any)
    const skillConfig = {};
    await this.skillManager.loadSkills(skillConfig);
    
    this.logger.info('Skills system loaded successfully');
  }
}

module.exports = { Agent };