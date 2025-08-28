# app/routes/api.py
# API routes for Ollama container and model management

from flask import Blueprint, request, jsonify
from app.services.ollama_service import OllamaService
from app.services.container_service import ContainerService

# Create blueprint
api_bp = Blueprint('api', __name__)

# Services will be initialized when needed


@api_bp.route('/status', methods=['GET'])
def get_status():
    """Get container and system status"""
    
    try:
        container_service = ContainerService()
        ollama_service = OllamaService()
        
        container_status = container_service.get_status()
        system_info = ollama_service.get_system_info()
        
        return jsonify({
            'success': True,
            'container': container_status,
            'system': system_info
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/container/start', methods=['POST'])
def start_container():
    """Start the Ollama container"""
    
    try:
        container_service = ContainerService()
        result = container_service.start()
        return jsonify({
            'success': True,
            'message': 'Container started successfully',
            'result': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/container/stop', methods=['POST'])
def stop_container():
    """Stop the Ollama container"""
    
    try:
        container_service = ContainerService()
        result = container_service.stop()
        return jsonify({
            'success': True,
            'message': 'Container stopped successfully',
            'result': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/container/restart', methods=['POST'])
def restart_container():
    """Restart the Ollama container"""
    
    try:
        container_service = ContainerService()
        result = container_service.restart()
        return jsonify({
            'success': True,
            'message': 'Container restarted successfully',
            'result': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/models', methods=['GET'])
def list_models():
    """List all installed models"""
    
    try:
        ollama_service = OllamaService()
        models = ollama_service.list_models()
        return jsonify({
            'success': True,
            'models': models
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/models/pull', methods=['POST'])
def pull_model():
    """Pull a new model"""
    
    try:
        data = request.get_json()
        model_name = data.get('model_name')
        
        if not model_name:
            return jsonify({
                'success': False,
                'error': 'Model name is required'
            }), 400
        
        ollama_service = OllamaService()
        result = ollama_service.pull_model(model_name)
        return jsonify({
            'success': True,
            'message': f'Model {model_name} pulled successfully',
            'result': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/models/<model_name>', methods=['DELETE'])
def remove_model(model_name):
    """Remove a model"""
    
    try:
        ollama_service = OllamaService()
        result = ollama_service.remove_model(model_name)
        return jsonify({
            'success': True,
            'message': f'Model {model_name} removed successfully',
            'result': result
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/logs', methods=['GET'])
def get_logs():
    """Get container logs"""
    
    try:
        container_service = ContainerService()
        logs = container_service.get_logs()
        return jsonify({
            'success': True,
            'logs': logs
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@api_bp.route('/chat', methods=['POST'])
def chat():
    """Send a chat message to a model"""
    
    try:
        data = request.get_json()
        model_name = data.get('model')
        message = data.get('message')
        
        if not model_name or not message:
            return jsonify({
                'success': False,
                'error': 'Model name and message are required'
            }), 400
        
        ollama_service = OllamaService()
        response = ollama_service.chat(model_name, message)
        
        return jsonify({
            'success': True,
            'response': response
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
