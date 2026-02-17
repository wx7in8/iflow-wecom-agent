// Test script to verify project structure
const path = require('path');

// Test core modules
try {
  const { Agent } = require('./src/core/agent');
  const { MemoryManager } = require('./src/core/memory');
  const { WeComChannel } = require('./src/channels/wecom');
  const { IFlowIntegration } = require('./src/core/iflow');
  
  console.log('✅ All core modules loaded successfully');
  
  // Test skill system
  const { BaseSkill } = require('./src/skills/base');
  const { SkillManager } = require('./src/skills/manager');
  
  console.log('✅ Skill system modules loaded successfully');
  
  // Test built-in skills
  const HelpSkill = require('./src/skills/builtins/help');
  const StatusSkill = require('./src/skills/builtins/status');
  const NewSessionSkill = require('./src/skills/builtins/new_session');
  const SessionsSkill = require('./src/skills/builtins/sessions');
  const IFlowConversationSkill = require('./src/skills/builtins/iflow_conversation');
  
  console.log('✅ All built-in skills loaded successfully');
  
  console.log('\n🎉 Project structure is complete and ready for use!');
  console.log('📁 Project location: /home/692453507_wy/clawd/iflow-wecom-agent');
  
} catch (error) {
  console.error('❌ Error loading modules:', error.message);
  process.exit(1);
}