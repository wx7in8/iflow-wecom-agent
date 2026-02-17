# Custom Skills

This directory is where you can add your own custom skills for the iFlow WeCom Agent.

## How to Create a Custom Skill

1. Create a new `.js` file in this directory (e.g., `my_custom_skill.js`)
2. Extend the `BaseSkill` class
3. Implement the required methods:
   - `canHandle(content, session)` - Returns true if this skill can handle the message
   - `execute(context)` - Executes the skill logic and returns a response

## Example Custom Skill

```javascript
const { BaseSkill } = require('../src/skills/base');

class MyCustomSkill extends BaseSkill {
  constructor(config = {}) {
    super('my_custom_skill', config);
    this.description = 'Does something amazing';
  }

  async canHandle(content, session) {
    return content.toLowerCase().includes('amazing');
  }

  async execute(context) {
    return '✨ This is amazing! Your custom skill works!';
  }
}

module.exports = MyCustomSkill;
```

## Skill Configuration

Skills can be configured via the main configuration system. Create a `skills.config.js` file in your project root:

```javascript
module.exports = {
  my_custom_skill: {
    enabled: true,
    config: {
      // Your skill-specific configuration
    }
  }
};
```

## Built-in vs Custom Skills

- **Built-in skills** are located in `src/skills/builtins/` and provide core functionality
- **Custom skills** go in this `skills/` directory and can be added/removed without modifying core code

The agent will automatically load all `.js` files in this directory as skills!