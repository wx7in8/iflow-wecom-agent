/**
 * Base Skill Class - All skills should extend this
 * 
 * Provides standardized interface for skill execution, metadata, and configuration
 */

const winston = require('winston');

class BaseSkill {
  constructor(config = {}) {
    this.name = this.constructor.name;
    this.config = config;
    this.enabled = config.enabled !== false; // Default to enabled
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.File({ filename: `logs/skills/${this.name.toLowerCase()}.log` }),
        new winston.transports.Console()
      ]
    });
  }

  /**
   * Check if this skill can handle the given message/context
   * @param {string} message - User message
   * @param {Object} context - Current conversation context
   * @returns {boolean|number} - True/false or confidence score (0-1)
   */
  canHandle(message, context) {
    throw new Error('canHandle method must be implemented by subclass');
  }

  /**
   * Execute the skill logic
   * @param {string} message - User message
   * @param {Object} context - Current conversation context  
   * @param {Object} session - Full session data
   * @returns {Promise<string>} - Response to send back to user
   */
  async execute(message, context, session) {
    throw new Error('execute method must be implemented by subclass');
  }

  /**
   * Get skill metadata for discovery and help
   * @returns {Object} - Skill metadata
   */
  getMetadata() {
    return {
      name: this.name,
      description: 'No description provided',
      examples: [],
      configSchema: {}
    };
  }
}

module.exports = { BaseSkill };