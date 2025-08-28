/* File: /static/js/modules/api.js */
/* Purpose: API communication module for OllamaManager */

class ApiService {
  constructor() {
    this.baseUrl = '';
    this.defaultHeaders = {
      'Content-Type': 'application/json'
    };
  }

  /**
   * Make a GET request
   * @param {string} endpoint - API endpoint
   * @returns {Promise} - Response data
   */
  async get(endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: this.defaultHeaders
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API GET request failed:', error);
      throw error;
    }
  }

  /**
   * Make a POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @returns {Promise} - Response data
   */
  async post(endpoint, data = {}) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API POST request failed:', error);
      throw error;
    }
  }

  /**
   * Make a DELETE request
   * @param {string} endpoint - API endpoint
   * @returns {Promise} - Response data
   */
  async delete(endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: this.defaultHeaders
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API DELETE request failed:', error);
      throw error;
    }
  }

  /**
   * Get container and system status
   * @returns {Promise} - Status data
   */
  async getStatus() {
    return this.get('/api/status');
  }

  /**
   * Start the Ollama container
   * @returns {Promise} - Response data
   */
  async startContainer() {
    return this.post('/api/container/start');
  }

  /**
   * Stop the Ollama container
   * @returns {Promise} - Response data
   */
  async stopContainer() {
    return this.post('/api/container/stop');
  }

  /**
   * Restart the Ollama container
   * @returns {Promise} - Response data
   */
  async restartContainer() {
    return this.post('/api/container/restart');
  }

  /**
   * Get list of installed models
   * @returns {Promise} - Models data
   */
  async getModels() {
    return this.get('/api/models');
  }

  /**
   * Pull a new model
   * @param {string} modelName - Name of the model to pull
   * @returns {Promise} - Response data
   */
  async pullModel(modelName) {
    return this.post('/api/models/pull', { model_name: modelName });
  }

  /**
   * Remove a model
   * @param {string} modelName - Name of the model to remove
   * @returns {Promise} - Response data
   */
  async removeModel(modelName) {
    return this.delete(`/api/models/${modelName}`);
  }

  /**
   * Get container logs
   * @returns {Promise} - Logs data
   */
  async getLogs() {
    return this.get('/api/logs');
  }

  /**
   * Send a chat message
   * @param {string} model - Model name
   * @param {string} message - Message content
   * @returns {Promise} - Chat response
   */
  async sendChatMessage(model, message) {
    return this.post('/api/chat', { model, message });
  }
}

// Export for use in other modules
window.ApiService = ApiService;
