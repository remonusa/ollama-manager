/* File: /static/js/modules/ui.js */
/* Purpose: UI utilities and components for OllamaManager */

class UIService {
  constructor() {
    this.alertContainer = null;
    this.init();
  }

  /**
   * Initialize UI service
   */
  init() {
    this.createAlertContainer();
  }

  /**
   * Create alert container if it doesn't exist
   */
  createAlertContainer() {
    if (!this.alertContainer) {
      this.alertContainer = document.createElement('div');
      this.alertContainer.id = 'alert-container';
      this.alertContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
      document.body.appendChild(this.alertContainer);
    }
  }

  /**
   * Show a notification alert
   * @param {string} message - Alert message
   * @param {string} type - Alert type (success, warning, danger, info)
   * @param {number} duration - Duration in milliseconds (default: 5000)
   */
  showAlert(message, type = 'info', duration = 5000) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
      <div class="flex items-center justify-between">
        <span>${message}</span>
        <button type="button" class="btn-close" onclick="this.parentElement.parentElement.remove()">
          ×
        </button>
      </div>
    `;

    this.alertContainer.appendChild(alert);

    // Auto-remove after duration
    setTimeout(() => {
      if (alert.parentElement) {
        alert.remove();
      }
    }, duration);

    return alert;
  }

  /**
   * Show success alert
   * @param {string} message - Success message
   */
  showSuccess(message) {
    return this.showAlert(message, 'success');
  }

  /**
   * Show warning alert
   * @param {string} message - Warning message
   */
  showWarning(message) {
    return this.showAlert(message, 'warning');
  }

  /**
   * Show error alert
   * @param {string} message - Error message
   */
  showError(message) {
    return this.showAlert(message, 'danger');
  }

  /**
   * Show info alert
   * @param {string} message - Info message
   */
  showInfo(message) {
    return this.showAlert(message, 'info');
  }

  /**
   * Update status indicator
   * @param {string} status - Status text
   * @param {boolean} isRunning - Whether service is running
   */
  updateStatusIndicator(status, isRunning) {
    const indicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    
    if (indicator && statusText) {
      const statusDot = indicator.querySelector('.status-dot');
      if (statusDot) {
        statusDot.className = `status-dot ${isRunning ? '' : 'warning'}`;
      }
      statusText.textContent = status;
    }
  }

  /**
   * Update button states based on container status
   * @param {boolean} isRunning - Whether container is running
   */
  updateButtonStates(isRunning) {
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');
    const restartBtn = document.getElementById('restart-btn');
    
    if (startBtn) startBtn.disabled = isRunning;
    if (stopBtn) stopBtn.disabled = !isRunning;
    if (restartBtn) restartBtn.disabled = !isRunning;
  }

  /**
   * Show loading state on element
   * @param {HTMLElement} element - Element to show loading on
   * @param {string} loadingText - Text to show while loading
   */
  showLoading(element, loadingText = 'Loading...') {
    const originalContent = element.innerHTML;
    element.innerHTML = `
      <span class="loading"></span>
      <span class="ml-2">${loadingText}</span>
    `;
    element.disabled = true;
    
    return () => {
      element.innerHTML = originalContent;
      element.disabled = false;
    };
  }

  /**
   * Create a modal dialog
   * @param {string} title - Modal title
   * @param {string} content - Modal content
   * @param {Array} buttons - Array of button objects
   * @returns {Promise} - Resolves with button action
   */
  async showModal(title, content, buttons = []) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
          <div class="card-header">
            <h3>${title}</h3>
          </div>
          <div class="card-body">
            ${content}
          </div>
          <div class="card-footer flex justify-end gap-2">
            ${buttons.map(btn => `
              <button class="btn btn-${btn.variant || 'secondary'}" data-action="${btn.action}">
                ${btn.text}
              </button>
            `).join('')}
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      // Handle button clicks
      modal.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
          const action = e.target.dataset.action;
          modal.remove();
          resolve(action);
        }
      });

      // Close on backdrop click
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.remove();
          resolve('cancel');
        }
      });
    });
  }

  /**
   * Show confirmation dialog
   * @param {string} message - Confirmation message
   * @param {string} title - Dialog title
   * @returns {Promise<boolean>} - True if confirmed
   */
  async confirm(message, title = 'Confirm') {
    const result = await this.showModal(title, message, [
      { text: 'Cancel', action: 'cancel', variant: 'secondary' },
      { text: 'Confirm', action: 'confirm', variant: 'primary' }
    ]);
    return result === 'confirm';
  }

  /**
   * Format file size in human readable format
   * @param {number} bytes - Size in bytes
   * @returns {string} - Formatted size
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Format date in human readable format
   * @param {string|Date} date - Date to format
   * @returns {string} - Formatted date
   */
  formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  }
}

// Export for use in other modules
window.UIService = UIService;
