/**
 * WeCom Channel - Enterprise WeChat integration
 * 
 * Handles:
 * - Webhook setup and verification
 * - Message parsing and formatting
 * - Authentication with WeCom API
 * - Sending/receiving messages
 */

const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const winston = require('winston');

class WeComChannel {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.corpId = process.env.CORP_ID;
    this.agentId = process.env.AGENT_ID;
    this.secret = process.env.SECRET;
    this.userId = process.env.USER_ID;
    this.receiveToken = process.env.RECEIVE_TOKEN;
    this.receiveEncodingAesKey = process.env.RECEIVE_ENCODING_AES_KEY;
    
    this.accessToken = null;
    this.tokenExpiry = 0;
    
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.File({ filename: 'logs/wecom.log' }),
        new winston.transports.Console()
      ]
    });
  }

  async initialize() {
    // Validate required configuration
    const required = ['CORP_ID', 'AGENT_ID', 'SECRET', 'USER_ID'];
    for (const key of required) {
      if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
      }
    }

    // Setup Express middleware
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Setup webhook routes
    this.setupWebhookRoutes();

    // Create logs directory
    const fs = require('fs');
    const path = require('path');
    const logDir = path.resolve(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  setupWebhookRoutes() {
    // WeCom webhook verification endpoint
    this.app.get('/wecom/callback', (req, res) => {
      this.logger.info('Received WeCom webhook verification request');
      
      const { msg_signature, timestamp, nonce, echostr } = req.query;
      
      if (!this.verifySignature(msg_signature, timestamp, nonce, echostr)) {
        this.logger.warn('WeCom webhook signature verification failed');
        return res.status(401).send('Invalid signature');
      }
      
      // TODO: Implement proper decryption of echostr
      // For now, return echostr as-is (will be enhanced later)
      res.send(echostr);
    });

    // WeCom message receiving endpoint
    this.app.post('/wecom/callback', async (req, res) => {
      this.logger.info('Received WeCom message');
      
      try {
        // TODO: Implement proper message decryption and parsing
        // For now, handle basic message structure
        const message = req.body;
        
        // Acknowledge receipt immediately
        res.status(200).send('success');
        
        // Process the message asynchronously
        if (this.messageHandler) {
          await this.messageHandler({
            sessionId: message.session_id || message.FromUserName,
            userId: message.FromUserName,
            content: message.Content,
            channel: this,
            id: message.MsgId,
            timestamp: message.CreateTime
          });
        }
      } catch (error) {
        this.logger.error('Error processing WeCom message:', error);
        res.status(500).send('Error processing message');
      }
    });
  }

  verifySignature(msgSignature, timestamp, nonce, echostr) {
    // TODO: Implement proper signature verification
    // This is a placeholder - will be enhanced with actual crypto logic
    return true;
  }

  async connect(messageHandler) {
    this.messageHandler = messageHandler;
    
    // Start the webhook server
    this.server = this.app.listen(this.port, () => {
      this.logger.info(`WeCom webhook server listening on port ${this.port}`);
      console.log(`📡 WeCom webhook server running on http://localhost:${this.port}/wecom/callback`);
    });
    
    // Test WeCom API connection
    try {
      await this.getAccessToken();
      this.logger.info('WeCom API connection successful');
      console.log('✅ WeCom API connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to WeCom API:', error);
      throw new Error('WeCom API connection failed. Please check your configuration.');
    }
  }

  async getAccessToken() {
    const now = Date.now();
    if (this.accessToken && now < this.tokenExpiry) {
      return this.accessToken;
    }

    const url = `https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${this.corpId}&corpsecret=${this.secret}`;
    const response = await axios.get(url);
    
    if (response.data.errcode !== 0) {
      throw new Error(`WeCom API error: ${response.data.errmsg}`);
    }
    
    this.accessToken = response.data.access_token;
    this.tokenExpiry = now + (response.data.expires_in * 1000) - 60000; // Refresh 1 minute early
    
    return this.accessToken;
  }

  async sendMessage({ sessionId, userId, content, replyTo }) {
    try {
      const accessToken = await this.getAccessToken();
      
      const messageData = {
        touser: userId,
        msgtype: "text",
        agentid: this.agentId,
        text: {
          content: content
        },
        safe: 0
      };
      
      const response = await axios.post(
        `https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${accessToken}`,
        messageData
      );
      
      if (response.data.errcode !== 0) {
        this.logger.error('Failed to send WeCom message:', response.data);
        throw new Error(`WeCom send error: ${response.data.errmsg}`);
      }
      
      this.logger.info('Message sent successfully to WeCom');
    } catch (error) {
      this.logger.error('Error sending WeCom message:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.server) {
      this.server.close();
    }
  }
}

module.exports = { WeComChannel };