/**
 * Skill Manager - Handles loading, registration, and execution of skills
 * 
 * Implements hybrid approach: file-based skills with configuration-driven control
 */

const fs = require('fs');
const path = require('path');
const { BaseSkill } = require('./base');
const winston = require('winston');

class SkillManager {
  constructor() {
    this.skills = new Map();
    this.config = {};
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.File({ filename: 'logs/skills.log' }),
        new winston.transports.Console()
      ]
    });
  }

  async loadSkills(skillConfig = {}) {
    this.config = skillConfig;
    
    // Ensure skills directory exists
    const skillsDir = path.resolve(process.cwd(), 'skills');
    if (!fs.existsSync(skillsDir)) {
      fs.mkdirSync(skillsDir, { recursive: true });
      this.logger.info('Created skills directory');
    }

    // Load built-in skills
    await this.loadBuiltInSkills();
    
    // Load user skills from skills directory
    await this.loadUserSkills(skillsDir);
    
    this.logger.info(`Loaded ${this.skills.size} skills`);
  }

  async loadBuiltInSkills() {
    // Built-in skills will be added here as they are implemented
    this.logger.info('Built-in skills loading (to be implemented)');
  }

  async loadUserSkills(skillsDir) {
    try {
      const files = fs.readdirSync(skillsDir);
      
      for (const file of files) {
        if (file.endsWith('.js') && file !== 'base.js') {
          const skillPath = path.join(skillsDir, file);
          const skillName = path.basename(file, '.js');
          
          // Check if skill is enabled in config
          const skillConfig = this.config[skillName] || { enabled: true };
          if (!skillConfig.enabled) {
            this.logger.info(`Skipping disabled skill: ${skillName}`);
            continue;
          }
          
          try {
            const SkillClass = require(skillPath);
            
            // Validate that it's a proper skill
            if (typeof SkillClass !== 'function' || !(SkillClass.prototype instanceof BaseSkill)) {
              this.logger.warn(`Invalid skill format: ${skillName}`);
              continue;
            }
            
            const skillInstance = new SkillClass(skillConfig.config || {});
            this.skills.set(skillName, skillInstance);
            this.logger.info(`Loaded skill: ${skillName}`);
            
          } catch (error) {
            this.logger.error(`Failed to load skill ${skillName}:`, error);
          }
        }
      }
    } catch (error) {
      this.logger.error('Error loading user skills:', error);
    }
  }

  getSkill(skillName) {
    return this.skills.get(skillName);
  }

  getAllSkills() {
    return Array.from(this.skills.values());
  }

  async executeSkill(skillName, context) {
    const skill = this.getSkill(skillName);
    if (!skill) {
      throw new Error(`Skill not found: ${skillName}`);
    }
    
    try {
      return await skill.execute(context);
    } catch (error) {
      this.logger.error(`Skill execution failed ${skillName}:`, error);
      throw error;
    }
  }

  // Route message to appropriate skill based on content analysis
  async routeMessage(content, session) {
    // Simple routing logic - will be enhanced with intent detection
    const skills = this.getAllSkills();
    
    // Try each skill to see if it can handle the message
    for (const skill of skills) {
      if (await skill.canHandle(content, session)) {
        return skill.name;
      }
    }
    
    // Default to general conversation if no specific skill matches
    return null;
  }
}

module.exports = { SkillManager };