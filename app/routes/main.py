# app/routes/main.py
# Main web interface routes for the Ollama Management GUI

from flask import Blueprint, render_template, flash
from app.services.ollama_service import OllamaService
from app.services.container_service import ContainerService

# Create blueprint
main_bp = Blueprint('main', __name__)

# Services will be initialized when needed


@main_bp.route('/')
def dashboard():
    """Main dashboard page"""
    
    try:
        # Initialize services
        container_service = ContainerService()
        ollama_service = OllamaService()
        
        # Get container status
        container_status = container_service.get_status()
        
        # Get installed models
        models = ollama_service.list_models()
        
        # Get system info
        system_info = ollama_service.get_system_info()
        
        return render_template(
            'dashboard.html',
            container_status=container_status,
            models=models,
            system_info=system_info
        )
    
    except Exception as e:
        flash(f'Error loading dashboard: {str(e)}', 'error')
        return render_template(
            'dashboard.html',
            container_status={'status': 'Error'},
            models=[],
            system_info={}
        )


@main_bp.route('/models')
def models_page():
    """Models management page"""
    
    try:
        ollama_service = OllamaService()
        models = ollama_service.list_models()
        return render_template('models.html', models=models)
    
    except Exception as e:
        flash(f'Error loading models: {str(e)}', 'error')
        return render_template('models.html', models=[])


@main_bp.route('/logs')
def logs_page():
    """Container logs page"""
    
    try:
        container_service = ContainerService()
        logs = container_service.get_logs()
        return render_template('logs.html', logs=logs)
    
    except Exception as e:
        flash(f'Error loading logs: {str(e)}', 'error')
        return render_template('logs.html', logs=[])


@main_bp.route('/settings')
def settings_page():
    """Application settings page"""
    
    return render_template('settings.html')


@main_bp.route('/chat')
def chat_page():
    """Chat page with selected model"""
    
    try:
        ollama_service = OllamaService()
        models = ollama_service.list_models()
        return render_template('chat.html', models=models)
    
    except Exception as e:
        flash(f'Error loading chat: {str(e)}', 'error')
        return render_template('chat.html', models=[])


@main_bp.route('/health')
def health_check():
    """Health check endpoint for Docker"""
    
    try:
        # Check if Ollama is accessible
        ollama_service = OllamaService()
        ollama_service.get_system_info()
        return {'status': 'healthy', 'service': 'ollama-manager'}, 200
    
    except Exception as e:
        return {'status': 'unhealthy', 'error': str(e)}, 500
