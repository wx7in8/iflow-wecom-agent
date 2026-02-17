#!/usr/bin/env node

/**
 * iFlow WeCom Agent - Main Entry Point
 * 
 * This is the core orchestrator that:
 * 1. Loads configuration
 * 2. Initializes the memory system
 * 3. Sets up the WeCom channel
 * 4. Starts the agent runtime
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });

// Core components
const { Agent } = require('./core/agent');
const { MemoryManager } = require('./core/memory');
const { WeComChannel } = require('./channels/wecom');

// Initialize core systems
async function main() {
  try {
    console.log('🚀 Starting iFlow WeCom Agent...');
    
    // Initialize memory system
    const memory = new MemoryManager();
    await memory.initialize();
    
    // Initialize WeCom channel
    const channel = new WeComChannel();
    await channel.initialize();
    
    // Create and start the agent
    const agent = new Agent({ memory, channels: [channel] });
    await agent.start();
    
    console.log('✅ iFlow WeCom Agent is running!');
    console.log('📱 Ready to receive commands via Enterprise WeChat');
    
  } catch (error) {
    console.error('❌ Failed to start agent:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  process.exit(0);
});

// Start the application
if (require.main === module) {
  main();
}