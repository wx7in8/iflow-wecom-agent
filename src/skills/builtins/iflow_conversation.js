/**
 * iFlow Conversation Skill - Handles general conversation with iFlow CLI
 * This is the main skill that routes user messages to iFlow for AI responses
 */

const { BaseSkill } = require('../base');
const { IFlowIntegration } = require('../../core/iflow');

class IFlowConversationSkill extends BaseSkill {
  constructor(config = {}) {
    super('iflow_conversation', config);
    this.description = 'Handles general conversation using iFlow CLI';
    this.excludeTriggers = ['/help', '/status', '/new', '/sessions', 'help', 'status', 'new', 'sessions'];
    this.iflow = new IFlowIntegration();
  }

  async canHandle(content, session) {
    // Don't handle if it matches other skill triggers
    const lowerContent = content.toLowerCase();
    return !this.excludeTriggers.some(trigger => 
      lowerContent.includes(trigger.toLowerCase())
    );
  }

  async execute(context) {
    const { content, session, userId } = context;
    
    try {
      // Execute iFlow command
      const response = await this.iflow.execute(content, session);
      
      return response;
    } catch (error) {
      console.error('iFlow execution error:', error);
      return `❌ Error communicating with iFlow: ${error.message}\n\nPlease ensure iFlow CLI is installed and accessible in your PATH.`;
    }
  }
}

module.exports = IFlowConversationSkill;