# IFlow WeCom Agent 🦾

Enterprise WeChat controlled AI assistant with continuous conversation memory, skills system, and **full iFlow CLI integration**.

![Architecture](https://img.shields.io/badge/Architecture-Modular-blue)
![Skills](https://img.shields.io/badge/Skills-Hybrid_System-green)
![Memory](https://img.shields.io/badge/Memory-Persistent_SQLite-orange)
![iFlow](https://img.shields.io/badge/iFlow-Full_Integration-red)

## ✨ Features

- **Enterprise WeChat Integration**: Control your local AI assistant via Enterprise WeChat
- **Full iFlow CLI Integration**: Real AI responses powered by Alibaba's iFlow
- **Continuous Conversation**: Automatic session management with persistent memory
- **Skills System**: Hybrid file-based + configuration-driven skill architecture
- **Easy Deployment**: `git clone` + minimal configuration
- **Extensible**: Add custom skills by dropping `.js` files in the `skills/` directory
- **Robust**: Comprehensive error handling and logging

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.0.0
- **iFlow CLI installed** ([Installation Guide](https://github.com/iflow-ai/iflow-cli))
- Enterprise WeChat administrator access

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/iflow-wecom-agent.git
cd iflow-wecom-agent

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your Enterprise WeChat credentials
```

### Configuration
Edit the `.env` file with your Enterprise WeChat application details:

```env
# Required WeCom Configuration
CORP_ID=your_corp_id_here
AGENT_ID=your_agent_id_here  
SECRET=your_app_secret_here
USER_ID=your_user_id_here

# Optional Server Configuration  
PORT=3000
MAX_HISTORY_LENGTH=50
```

### Running the Agent
```bash
# Start the agent
npm start

# The agent will:
# 1. Verify iFlow CLI is installed and working
# 2. Connect to Enterprise WeChat API
# 3. Start webhook server for message receiving
# 4. Initialize persistent memory system
# 5. Load built-in and custom skills
```

## 💬 Usage

Once running, send messages to your Enterprise WeChat application:

- **General conversation**: "Help me write a Python script" → Gets real iFlow AI response
- **Multi-turn dialogue**: Continue conversations naturally - context is preserved!
- **Built-in commands**: 
  - `/help` - Show help and available skills
  - `/status` - Check agent status and session info  
  - `/new` - Start a new conversation (clear context)
  - `/sessions` - View recent conversation history

## 🔧 Custom Skills

Add your own skills by creating `.js` files in the `skills/` directory:

```javascript
// skills/my_skill.js
const { BaseSkill } = require('../src/skills/base');

class MySkill extends BaseSkill {
  constructor(config = {}) {
    super('my_skill', config);
  }

  async canHandle(content, session) {
    return content.includes('trigger');
  }

  async execute(context) {
    return 'Custom skill response!';
  }
}

module.exports = MySkill;
```

The agent automatically loads all skills from the `skills/` directory!

## 🏗️ Project Structure

```
iflow-wecom-agent/
├── src/
│   ├── core/              # Core agent logic + iFlow integration
│   ├── channels/          # Channel integrations (WeCom)
│   ├── skills/            # Skill system
│   │   ├── base.js        # Skill base class
│   │   ├── manager.js     # Skill manager
│   │   └── builtins/      # Built-in skills (including iFlow)
│   └── utils/             # Utility functions
├── skills/                # Custom user skills
├── data/                  # Persistent data (SQLite database)
├── logs/                  # Application logs
├── .env.example           # Configuration template
└── README.md              # This file
```

## 🔒 Security

- All sensitive configuration is stored in `.env` (not committed to git)
- Enterprise WeChat API authentication handled securely
- Webhook signature verification (basic implementation)
- Input validation and sanitization

## 🛠️ Troubleshooting

### "iFlow not found" error
Ensure iFlow CLI is installed and accessible in your PATH:
```bash
# Test iFlow installation
iflow --version
```

### WeCom API connection errors
- Verify your `CORP_ID`, `AGENT_ID`, `SECRET`, and `USER_ID` are correct
- Ensure your Enterprise WeChat app has proper permissions
- Check that your server IP is whitelisted in Enterprise WeChat admin panel

### Webhook receiving issues
For production use, you'll need to set up proper webhook receiving:
- Use Cloudflare Tunnel or similar service for public URL
- Configure webhook URL in Enterprise WeChat app settings
- Set up proper SSL certificate

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

⭐ **Star this repository if you find it useful!**

Made with ❤️ for the iFlow community.