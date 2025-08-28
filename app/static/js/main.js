/* File: /static/js/main.js */
/* Purpose: Main application logic for OllamaManager */

// Initialize services when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Initialize services
  const apiService = new ApiService();
  const uiService = new UIService();
  
  // Initialize application
  App.init(apiService, uiService);
});

// Main application class
class App {
  constructor(apiService, uiService) {
    this.api = apiService;
    this.ui = uiService;
    this.statusInterval = null;
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.setupEventListeners();
    this.startStatusPolling();
    this.loadInitialData();
  }

  /**
   * Set up event listeners for the application
   */
  setupEventListeners() {
    // Container control buttons
    this.setupContainerControls();
    
    // Model management
    this.setupModelManagement();
    
    // Chat functionality
    this.setupChatFunctionality();
    
    // Navigation
    this.setupNavigation();
  }

  /**
   * Set up container control event listeners
   */
  setupContainerControls() {
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');
    const restartBtn = document.getElementById('restart-btn');
    const refreshBtn = document.getElementById('refresh-btn');

    if (startBtn) {
      startBtn.addEventListener('click', () => this.startContainer());
    }
    
    if (stopBtn) {
      stopBtn.addEventListener('click', () => this.stopContainer());
    }
    
    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.restartContainer());
    }
    
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.refreshStatus());
    }
  }

  /**
   * Set up model management event listeners
   */
  setupModelManagement() {
    const pullModelForm = document.getElementById('pull-model-form');
    const pullModelBtn = document.getElementById('pull-model-btn');
    
    if (pullModelForm) {
      pullModelForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.pullModel();
      });
    }
    
    if (pullModelBtn) {
      pullModelBtn.addEventListener('click', () => this.pullModel());
    }
  }

  /**
   * Set up chat functionality event listeners
   */
  setupChatFunctionality() {
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const clearChatBtn = document.getElementById('clear-chat');
    const exportChatBtn = document.getElementById('export-chat');
    
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendChatMessage());
    }
    
    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !sendBtn.disabled) {
          this.sendChatMessage();
        }
      });
    }
    
    if (clearChatBtn) {
      clearChatBtn.addEventListener('click', () => this.clearChat());
    }
    
    if (exportChatBtn) {
      exportChatBtn.addEventListener('click', () => this.exportChat());
    }
  }

  /**
   * Set up navigation event listeners
   */
  setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  /**
   * Start status polling
   */
  startStatusPolling() {
    this.refreshStatus();
    this.statusInterval = setInterval(() => {
      this.refreshStatus();
    }, 30000); // Poll every 30 seconds
  }

  /**
   * Load initial data
   */
  async loadInitialData() {
    try {
      await this.refreshStatus();
      await this.loadModels();
    } catch (error) {
      console.error('Failed to load initial data:', error);
      this.ui.showError('Failed to load initial data');
    }
  }

  /**
   * Refresh container status
   */
  async refreshStatus() {
    try {
      const status = await this.api.getStatus();
      this.updateStatusDisplay(status);
    } catch (error) {
      console.error('Failed to refresh status:', error);
      this.ui.updateStatusIndicator('Error', false);
    }
  }

  /**
   * Update status display
   */
  updateStatusDisplay(status) {
    if (status.success) {
      const containerStatus = status.container;
      const isRunning = containerStatus.status === 'running';
      
      this.ui.updateStatusIndicator(containerStatus.status, isRunning);
      this.ui.updateButtonStates(isRunning);
    }
  }

  /**
   * Start container
   */
  async startContainer() {
    try {
      const startBtn = document.getElementById('start-btn');
      const stopLoading = this.ui.showLoading(startBtn, 'Starting...');
      
      const result = await this.api.startContainer();
      
      if (result.success) {
        this.ui.showSuccess('Container started successfully!');
        setTimeout(() => this.refreshStatus(), 2000);
      } else {
        this.ui.showError('Failed to start container');
      }
      
      stopLoading();
    } catch (error) {
      console.error('Failed to start container:', error);
      this.ui.showError('Error starting container');
    }
  }

  /**
   * Stop container
   */
  async stopContainer() {
    try {
      const stopBtn = document.getElementById('stop-btn');
      const stopLoading = this.ui.showLoading(stopBtn, 'Stopping...');
      
      const result = await this.api.stopContainer();
      
      if (result.success) {
        this.ui.showSuccess('Container stopped successfully!');
        setTimeout(() => this.refreshStatus(), 2000);
      } else {
        this.ui.showError('Failed to stop container');
      }
      
      stopLoading();
    } catch (error) {
      console.error('Failed to stop container:', error);
      this.ui.showError('Error stopping container');
    }
  }

  /**
   * Restart container
   */
  async restartContainer() {
    try {
      const restartBtn = document.getElementById('restart-btn');
      const stopLoading = this.ui.showLoading(restartBtn, 'Restarting...');
      
      const result = await this.api.restartContainer();
      
      if (result.success) {
        this.ui.showSuccess('Container restarted successfully!');
        setTimeout(() => this.refreshStatus(), 2000);
      } else {
        this.ui.showError('Failed to restart container');
      }
      
      stopLoading();
    } catch (error) {
      console.error('Failed to restart container:', error);
      this.ui.showError('Error restarting container');
    }
  }

  /**
   * Load models
   */
  async loadModels() {
    try {
      const models = await this.api.getModels();
      this.updateModelsDisplay(models);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  }

  /**
   * Update models display
   */
  updateModelsDisplay(models) {
    const modelsContainer = document.getElementById('models-list');
    if (!modelsContainer) return;
    
    if (models.success && models.models.length > 0) {
      modelsContainer.innerHTML = models.models.map(model => `
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">${model.name}</h5>
            <p class="text-muted">Size: ${this.ui.formatFileSize(model.size || 0)}</p>
            <p class="text-muted">Modified: ${this.ui.formatDate(model.modified_at || new Date())}</p>
            <button class="btn btn-danger btn-sm" onclick="App.removeModel('${model.name}')">
              Remove
            </button>
          </div>
        </div>
      `).join('');
    } else {
      modelsContainer.innerHTML = '<p class="text-muted">No models installed</p>';
    }
  }

  /**
   * Pull a new model
   */
  async pullModel() {
    const modelNameInput = document.getElementById('model-name');
    const modelName = modelNameInput?.value?.trim();
    
    if (!modelName) {
      this.ui.showError('Please enter a model name');
      return;
    }
    
    try {
      const pullBtn = document.getElementById('pull-model-btn');
      const stopLoading = this.ui.showLoading(pullBtn, 'Pulling...');
      
      const result = await this.api.pullModel(modelName);
      
      if (result.success) {
        this.ui.showSuccess(`Model ${modelName} pulled successfully!`);
        modelNameInput.value = '';
        setTimeout(() => this.loadModels(), 2000);
      } else {
        this.ui.showError(`Failed to pull model: ${result.error}`);
      }
      
      stopLoading();
    } catch (error) {
      console.error('Failed to pull model:', error);
      this.ui.showError('Error pulling model');
    }
  }

  /**
   * Remove a model
   */
  async removeModel(modelName) {
    const confirmed = await this.ui.confirm(
      `Are you sure you want to remove the model "${modelName}"?`,
      'Remove Model'
    );
    
    if (!confirmed) return;
    
    try {
      const result = await this.api.removeModel(modelName);
      
      if (result.success) {
        this.ui.showSuccess(`Model ${modelName} removed successfully!`);
        setTimeout(() => this.loadModels(), 1000);
      } else {
        this.ui.showError(`Failed to remove model: ${result.error}`);
      }
    } catch (error) {
      console.error('Failed to remove model:', error);
      this.ui.showError('Error removing model');
    }
  }

  /**
   * Send chat message
   */
  async sendChatMessage() {
    const messageInput = document.getElementById('message-input');
    const modelSelect = document.getElementById('model-select');
    
    const message = messageInput?.value?.trim();
    const model = modelSelect?.value;
    
    if (!message || !model) {
      this.ui.showError('Please select a model and enter a message');
      return;
    }
    
    try {
      const sendBtn = document.getElementById('send-btn');
      const stopLoading = this.ui.showLoading(sendBtn, 'Sending...');
      
      const result = await this.api.sendChatMessage(model, message);
      
      if (result.success) {
        this.addChatMessage('user', message);
        this.addChatMessage('assistant', result.response);
        messageInput.value = '';
      } else {
        this.ui.showError(`Chat error: ${result.error}`);
      }
      
      stopLoading();
    } catch (error) {
      console.error('Failed to send chat message:', error);
      this.ui.showError('Error sending message');
    }
  }

  /**
   * Add message to chat
   */
  addChatMessage(role, content) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message mb-3`;
    
    const icon = role === 'user' ? '👤' : '🤖';
    const bgColor = role === 'user' ? 'bg-primary text-white' : 'bg-light';
    
    messageDiv.innerHTML = `
      <div class="flex items-start">
        <div class="me-2">${icon}</div>
        <div class="flex-grow-1">
          <div class="p-2 rounded ${bgColor}">
            ${content.replace(/\n/g, '<br>')}
          </div>
          <small class="text-muted mt-1 d-block">
            ${this.ui.formatDate(new Date())}
          </small>
        </div>
      </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  /**
   * Clear chat
   */
  clearChat() {
    const confirmed = this.ui.confirm(
      'Are you sure you want to clear the chat history?',
      'Clear Chat'
    );
    
    if (confirmed) {
      const chatMessages = document.getElementById('chat-messages');
      if (chatMessages) {
        chatMessages.innerHTML = `
          <div class="text-center text-muted">
            <p>Chat cleared. Select a model and start chatting!</p>
          </div>
        `;
      }
    }
  }

  /**
   * Export chat
   */
  exportChat() {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messages = Array.from(chatMessages.children).map(msg => {
      const role = msg.classList.contains('user-message') ? 'USER' : 'ASSISTANT';
      const content = msg.querySelector('.p-2')?.textContent || '';
      const time = msg.querySelector('small')?.textContent || '';
      return `[${time}] ${role}: ${content}`;
    }).join('\n\n');
    
    if (messages.trim()) {
      const blob = new Blob([messages], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      this.ui.showWarning('No chat history to export');
    }
  }

  /**
   * Cleanup on page unload
   */
  cleanup() {
    if (this.statusInterval) {
      clearInterval(this.statusInterval);
    }
  }
}

// Static initialization method
App.init = function(apiService, uiService) {
  App.instance = new App(apiService, uiService);
};

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (App.instance) {
    App.instance.cleanup();
  }
});
