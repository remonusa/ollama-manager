// app/static/js/app.js
// Simple JavaScript for OllamaManager - no external dependencies

// Utility functions
function $(selector) {
    return document.querySelector(selector);
}

function $$(selector) {
    return document.querySelectorAll(selector);
}

// Status indicator functionality
function updateStatusIndicator(status, running) {
    const indicator = $('#status-indicator');
    const statusText = $('#status-text');
    
    if (indicator && statusText) {
        if (running) {
            indicator.className = 'fas fa-circle text-success me-1';
            statusText.textContent = status;
        } else {
            indicator.className = 'fas fa-circle text-warning me-1';
            statusText.textContent = status;
        }
    }
}

// Container control functions
function startContainer() {
    fetch('/api/start', { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Container started successfully!', 'success');
                setTimeout(refreshStatus, 2000);
            } else {
                showAlert('Failed to start container', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error starting container', 'danger');
        });
}

function stopContainer() {
    fetch('/api/stop', { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Container stopped successfully!', 'success');
                setTimeout(refreshStatus, 2000);
            } else {
                showAlert('Failed to stop container', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error stopping container', 'danger');
        });
}

function restartContainer() {
    fetch('/api/restart', { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Container restarted successfully!', 'success');
                setTimeout(refreshStatus, 2000);
            } else {
                showAlert('Failed to restart container', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error restarting container', 'danger');
        });
}

function refreshStatus() {
    fetch('/api/status')
        .then(response => response.json())
        .then(data => {
            updateStatusIndicator(data.status, data.running);
            updateButtonStates(data.running);
        })
        .catch(error => {
            console.error('Error:', error);
            updateStatusIndicator('Error', false);
        });
}

function updateButtonStates(running) {
    const startBtn = $('#start-btn');
    const stopBtn = $('#stop-btn');
    const restartBtn = $('#restart-btn');
    
    if (startBtn) startBtn.disabled = running;
    if (stopBtn) stopBtn.disabled = !running;
    if (restartBtn) restartBtn.disabled = !running;
}

// Alert system
function showAlert(message, type) {
    const alertContainer = $('.container');
    if (!alertContainer) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
    `;
    
    // Insert at the top of the main content
    const mainContent = $('main');
    if (mainContent && mainContent.firstChild) {
        mainContent.insertBefore(alertDiv, mainContent.firstChild);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentElement) {
            alertDiv.remove();
        }
    }, 5000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initial status check
    refreshStatus();
    
    // Set up button event listeners
    const startBtn = $('#start-btn');
    const stopBtn = $('#stop-btn');
    const restartBtn = $('#restart-btn');
    const refreshBtn = $('#refresh-btn');
    
    if (startBtn) startBtn.addEventListener('click', startContainer);
    if (stopBtn) stopBtn.addEventListener('click', stopContainer);
    if (restartBtn) restartBtn.addEventListener('click', restartContainer);
    if (refreshBtn) refreshBtn.addEventListener('click', refreshStatus);
    
    // Set up refresh interval
    setInterval(refreshStatus, 30000); // Refresh every 30 seconds
});

// Simple icon replacement for Font Awesome
function createIcon(iconName) {
    const icon = document.createElement('span');
    icon.className = 'icon';
    
    // Simple icon mapping
    const iconMap = {
        'fa-brain': '🧠',
        'fa-tachometer-alt': '📊',
        'fa-robot': '🤖',
        'fa-file-alt': '📄',
        'fa-comments': '💬',
        'fa-cog': '⚙️',
        'fa-circle': '●',
        'fa-play': '▶️',
        'fa-stop': '⏹️',
        'fa-redo': '🔄',
        'fa-sync': '🔄'
    };
    
    icon.textContent = iconMap[iconName] || '•';
    return icon;
}

// Replace Font Awesome icons with simple text icons
function replaceIcons() {
    const icons = $$(`.fas, .fa`);
    icons.forEach(icon => {
        const iconName = Array.from(icon.classList)
            .find(cls => cls.startsWith('fa-'));
        if (iconName) {
            const newIcon = createIcon(iconName);
            icon.parentNode.replaceChild(newIcon, icon);
        }
    });
}

// Run icon replacement after DOM loads
document.addEventListener('DOMContentLoaded', replaceIcons);
