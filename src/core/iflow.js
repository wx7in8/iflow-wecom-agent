/**
 * iFlow Integration - Handles communication with iFlow CLI
 * 
 * Manages subprocess execution, session context, and response parsing
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const winston = require('winston');

class IFlowIntegration {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.File({ filename: 'logs/iflow.log' }),
        new winston.transports.Console()
      ]
    });
    
    // Ensure logs directory exists
    const logDir = path.resolve(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  /**
   * Initialize the iFlow integration (no-op for now, but required by agent)
   */
  async initialize() {
    // Check if iFlow is available
    const isAvailable = await this.checkIflowAvailability();
    if (!isAvailable) {
      this.logger.warn('iFlow CLI not found. Please install @iflow-ai/iflow-cli globally or ensure it\'s in PATH.');
    } else {
      this.logger.info('iFlow CLI is available');
    }
  }

  /**
   * Execute iFlow CLI command with given input and session context
   * @param {string} input - User input/command
   * @param {string} sessionId - Session ID for context
   * @returns {Promise<string>} - iFlow response
   */
  async executeCommand(input, sessionId) {
    return new Promise((resolve, reject) => {
      try {
        // Build iFlow command arguments
        const args = [input, '--session', sessionId];
        
        this.logger.info('Executing iFlow command', { args });
        
        // Spawn iFlow process
        const iflowProcess = spawn('npx', ['iflow', ...args], {
          cwd: process.cwd(),
          env: process.env,
          stdio: ['pipe', 'pipe', 'pipe']
        });
        
        let stdout = '';
        let stderr = '';
        
        // Collect output
        iflowProcess.stdout.on('data', (data) => {
          stdout += data.toString();
        });
        
        iflowProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });
        
        // Handle process completion
        iflowProcess.on('close', (code) => {
          if (code === 0) {
            this.logger.info('iFlow execution successful');
            resolve(this.parseIflowResponse(stdout));
          } else {
            const errorMsg = `iFlow failed with code ${code}: ${stderr || stdout}`;
            this.logger.error('iFlow execution failed', { code, stderr, stdout });
            reject(new Error(errorMsg));
          }
        });
        
        // Handle process error
        iflowProcess.on('error', (error) => {
          this.logger.error('iFlow process error', { error });
          reject(error);
        });
        
        // Timeout after 60 seconds
        setTimeout(() => {
          iflowProcess.kill();
          reject(new Error('iFlow execution timed out after 60 seconds'));
        }, 60000);
        
      } catch (error) {
        this.logger.error('Error executing iFlow', { error });
        reject(error);
      }
    });
  }

  /**
   * Parse iFlow response and extract meaningful content
   * @param {string} output - Raw iFlow output
   * @returns {string} - Cleaned response
   */
  parseIflowResponse(output) {
    // Remove any ANSI escape codes
    const cleanOutput = output.replace(/\x1b\[[0-9;]*m/g, '');
    
    // If iFlow supports JSON output, parse it
    try {
      const jsonOutput = JSON.parse(cleanOutput.trim());
      if (jsonOutput.response) {
        return jsonOutput.response;
      }
    } catch (e) {
      // Not JSON, return as-is
    }
    
    return cleanOutput.trim();
  }

  /**
   * Check if iFlow CLI is available
   * @returns {Promise<boolean>}
   */
  async checkIflowAvailability() {
    return new Promise((resolve) => {
      const checkProcess = spawn('npx', ['iflow', '--version'], {
        cwd: process.cwd(),
        env: process.env,
        stdio: ['pipe', 'pipe', 'pipe']
      });
      
      checkProcess.on('close', (code) => {
        resolve(code === 0);
      });
      
      checkProcess.on('error', () => {
        resolve(false);
      });
    });
  }
}

// Create singleton instance
const iFlowManager = new IFlowIntegration();

module.exports = { IFlowIntegration, iFlowManager };