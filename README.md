# OllamaManager 🚀

**Your Local LLM Management GUI - Simple, Modern, and Powerful**

OllamaManager is a user-friendly web interface built with Flask and Docker Compose, designed to simplify the management of your local Ollama Large Language Models (LLMs). It provides a clean, modern GUI to interact with Ollama, pull and remove models, monitor container status, and engage in chat conversations with your selected models.

This project aims to be a generic, open-source solution for anyone looking to easily manage their local LLM setup without diving deep into command-line interfaces.

## ✨ Features

### 🎯 Core Functionality
- **Dashboard**: Overview of your Ollama server and application status
- **Model Management**: View, pull, and remove Ollama models
- **Chat Interface**: Interactive conversations with any installed model
- **Container Monitoring**: Real-time logs and status monitoring
- **Application Settings**: Customizable configuration options

### 🆕 Latest Enhancements
- **Persistent Chat History**: Left sidebar with saved conversations
- **Model Persistence**: Downloaded models survive container rebuilds
- **Modern GUI**: Clean, modular, and responsive design
- **Delete Chat Functionality**: Remove individual chat sessions
- **Enhanced User Experience**: Better visual feedback and animations

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Docker**: [Install Docker Engine](https://docs.docker.com/engine/install/)
- **Docker Compose**: [Install Docker Compose](https://docs.docker.com/compose/install/) (usually comes with Docker Desktop)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/remonusa/ollama-manager.git
cd ollama-manager
```

### 2. Create Environment File

```bash
cp .env.example .env
```

### 3. Build and Run

```bash
docker-compose up --build -d
```

### 4. Access the Application

🌐 **Open your browser and go to:** `http://localhost:5003`

## 📋 Detailed Setup Guide

### Step 1: Environment Configuration

Create a `.env` file in the `ollama-manager` directory:

```bash
cp .env.example .env
```

The default `.env` file contains:

```ini
# Flask Application Configuration
FLASK_APP=app
FLASK_ENV=development
FLASK_DEBUG=1
FLASK_PORT=5003

# Ollama Server Configuration
OLLAMA_BASE_URL=http://ollama:11434

# Chat History Directory
CHATS_DIR=/app/chats
```

### Step 2: Create Data Directories

Create the necessary directories for data persistence:

```bash
mkdir -p data/ollama data/chats data/logs data/cache data/gui
```

### Step 3: Build and Start Containers

```bash
# Build and start in detached mode
docker-compose up --build -d

# Check container status
docker-compose ps

# View logs
docker-compose logs -f
```

### Step 4: Verify Installation

1. **Check Container Status**: Both containers should show "Up (healthy)"
2. **Access Web Interface**: Navigate to `http://localhost:5003`
3. **Check Ollama API**: Visit `http://localhost:11434/api/tags`

## 💡 Usage Guide

### Dashboard
- **Status Overview**: Monitor Ollama server and application health
- **Quick Actions**: Access key features from the main dashboard
- **System Information**: View container status and resource usage

### Models Management
- **View Installed Models**: See all models currently on your system
- **Pull New Models**: Download models from the Ollama library
- **Remove Models**: Delete models you no longer need
- **Model Information**: View details about each model

### Chat Interface
- **Start New Chat**: Click "+ New Chat" to begin a conversation
- **Select Model**: Choose from installed models in the dropdown
- **Chat History**: Left sidebar shows all your conversations
- **Delete Chats**: Remove individual chat sessions as needed
- **Export Chats**: Download chat history as text files

### Settings
- **Application Name**: Customize the interface title
- **Auto-refresh**: Set status update intervals
- **Theme Selection**: Choose your preferred appearance
- **Notifications**: Enable/disable system notifications
- **Ollama Configuration**: Set server host and port

### Logs
- **Container Logs**: View real-time logs from both services
- **Application Logs**: Monitor Flask application activity
- **Ollama Logs**: Track model operations and API calls

## 💾 Data Persistence

OllamaManager is configured to persist important data to your host machine:

| Data Type | Host Path | Container Path | Purpose |
|-----------|-----------|----------------|---------|
| **Ollama Models** | `./data/ollama/` | `/home/ubuntu/.ollama` | Downloaded models & configs |
| **Chat History** | `./data/chats/` | `/app/chats` | Conversation history |
| **Application Logs** | `./data/logs/` | `/app/logs` | Flask app logs |
| **Ollama Logs** | `./data/logs/` | `/var/log/ollama` | Ollama server logs |
| **Model Cache** | `./data/cache/` | `/home/ubuntu/.cache` | Ollama model cache |
| **GUI Data** | `./data/gui/` | `/app/data` | Application data |

**Important**: Your models and chat history will persist even if you:
- Stop containers
- Rebuild containers
- Update the application
- Restart your system

## 📸 Screenshots

### Dashboard View
![Dashboard Screenshot](docs/screenshots/dashboard.png)
*Main dashboard showing system status and quick access to features*

### Models Management
![Models Screenshot](docs/screenshots/models.png)
*Models page displaying installed models with pull and remove options*

### Chat Interface with History
![Chat Screenshot](docs/screenshots/chat.png)
*Chat page featuring the new left sidebar for chat history*

### Application Settings
![Settings Screenshot](docs/screenshots/settings.png)
*Settings page for customizing application behavior*

## 🔧 Troubleshooting

### Common Issues

#### Container Won't Start
```bash
# Check container logs
docker-compose logs ollama-manager
docker-compose logs ollama

# Verify port availability
netstat -an | grep 5003
netstat -an | grep 11434
```

#### Models Not Appearing
```bash
# Check Ollama container status
docker exec ollama-server ollama list

# Verify volume mapping
docker inspect ollama-server | grep -A 10 "Mounts"
```

#### Chat History Not Saving
```bash
# Check chat service logs
docker-compose logs ollama-manager | grep chat

# Verify chat directory permissions
ls -la data/chats/
```

### Performance Optimization

- **Memory Limits**: Adjust `OLLAMA_MAX_LOADED_MODELS` in docker-compose.yml
- **GPU Support**: Enable GPU acceleration if available
- **Model Management**: Keep only frequently used models loaded

## 🚀 Deployment

### Production Deployment

1. **Environment Variables**: Set `FLASK_ENV=production`
2. **Security**: Use reverse proxy (nginx) with SSL
3. **Monitoring**: Enable health checks and logging
4. **Backup**: Regular backups of `data/` directory

### Docker Compose Override

Create `docker-compose.override.yml` for local customizations:

```yaml
version: '3.8'
services:
  ollama:
    environment:
      - OLLAMA_DEBUG=true
    volumes:
      - ./local-models:/home/ubuntu/.ollama
```

## 🤝 Contributing

We welcome contributions to OllamaManager! Here's how you can help:

### Development Setup

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**
4. **Test thoroughly**
5. **Submit a pull request**

### Code Style

- Follow PEP 8 for Python code
- Use meaningful commit messages
- Include tests for new features
- Update documentation as needed

### Reporting Issues

- Use the GitHub issue tracker
- Include detailed error messages
- Provide system information
- Describe steps to reproduce

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Ollama Team**: For the amazing local LLM server
- **Flask Community**: For the robust web framework
- **Docker Community**: For containerization tools
- **Open Source Contributors**: For inspiration and support

## 📧 Support & Contact

- **GitHub Issues**: [Report bugs or request features](https://github.com/remonusa/ollama-manager/issues)
- **Discussions**: [Join community discussions](https://github.com/remonusa/ollama-manager/discussions)
- **Wiki**: [Check the project wiki](https://github.com/remonusa/ollama-manager/wiki)

---

**Made with ❤️ by the OllamaManager Community**

*If you find this project helpful, please consider giving it a ⭐ on GitHub!*
