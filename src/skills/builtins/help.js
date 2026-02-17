/**
 * Help Skill - Provides help and skill information
 */

const { BaseSkill } = require('../base');

class HelpSkill extends BaseSkill {
  constructor(config = {}) {
    super('help', config);
  }

  async canHandle(content, session) {
    const helpTriggers = ['help', '帮助', '/help', '?'];
    return helpTriggers.some(trigger => 
      content.toLowerCase().includes(trigger.toLowerCase())
    );
  }

  async execute(context) {
    const { session, skills } = context;
    
    let helpText = '🤖 **iFlow WeCom Agent Help**\n\n';
    
    // Add available skills info
    if (skills && skills.length > 0) {
      helpText += 'Available skills:\n';
      skills.forEach(skill => {
        helpText += `- **${skill.name}**: ${skill.description || 'No description'}\n`;
      });
      helpText += '\n';
    }
    
    helpText += 'Common commands:\n';
    helpText += '- `/help` - Show this help message\n';
    helpText += '- `/status` - Check agent status\n';
    helpText += '- `/new` - Start a new conversation\n';
    helpText += '- `/sessions` - View recent conversations\n\n';
    
    helpText += 'Just type your request naturally, and I\'ll help you with it!';
    
    return helpText;
  }
}

module.exports = HelpSkill;