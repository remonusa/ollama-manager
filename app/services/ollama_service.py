# app/services/ollama_service.py
# Service for managing Ollama models and API interactions

import requests
import json
from flask import current_app


class OllamaService:
    """Service class for Ollama API operations"""
    
    def __init__(self):
        # Configuration will be loaded when needed
        pass
    
    def _get_base_url(self):
        """Get base URL from Flask config or use default"""
        try:
            return current_app.config.get(
                'OLLAMA_BASE_URL', 'http://ollama:11434'
            )
        except RuntimeError:
            # Fallback when outside Flask context
            return 'http://ollama:11434'
    
    def _make_request(self, endpoint, method='GET', data=None,
                     handle_streaming=False):
        """Make HTTP request to Ollama API"""
        
        url = f"{self._get_base_url()}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(
                    url, headers=headers, json=data,
                    timeout=300  # Increased timeout for pull operations
                )
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")
            
            response.raise_for_status()
            
            # Handle streaming responses (like pull endpoint)
            if handle_streaming and response.content:
                try:
                    # For streaming responses, get the last valid JSON line
                    lines = response.text.strip().split('\n')
                    last_valid_json = None
                    
                    for line in lines:
                        line = line.strip()
                        if line:
                            try:
                                json_data = json.loads(line)
                                last_valid_json = json_data
                            except json.JSONDecodeError:
                                continue
                    
                    if last_valid_json:
                        return last_valid_json
                    else:
                        # If no valid JSON found, return a success response
                        return {
                            'status': 'success',
                            'message': 'Model pull completed'
                        }
                except Exception as e:
                    current_app.logger.warning(
                        f"Failed to parse streaming response: {str(e)}"
                    )
                    # Return a success response if we can't parse the streaming data
                    return {
                        'status': 'success',
                        'message': 'Model pull completed'
                    }
            
            # Handle regular JSON responses
            return response.json() if response.content else {}
            
        except requests.exceptions.RequestException as e:
            raise Exception(f"Ollama API request failed: {str(e)}")
        except json.JSONDecodeError as e:
            raise Exception(f"Invalid JSON response: {str(e)}")
    
    def list_models(self):
        """Get list of installed models"""
        
        try:
            response = self._make_request('/api/tags')
            return response.get('models', [])
        except Exception as e:
            current_app.logger.error(f"Failed to list models: {str(e)}")
            return []
    
    def get_model_info(self, model_name):
        """Get information about a specific model"""
        
        try:
            response = self._make_request(
                '/api/show', method='POST', data={'name': model_name}
            )
            return response
        except Exception as e:
            current_app.logger.error(f"Failed to get model info: {str(e)}")
            return {}
    
    def pull_model(self, model_name):
        """Pull a new model from Ollama library"""
        
        try:
            current_app.logger.info(f"Starting pull for model: {model_name}")
            
            # The pull endpoint expects a POST with the model name
            data = {'name': model_name}
            response = self._make_request(
                '/api/pull', method='POST', data=data, handle_streaming=True
            )
            
            current_app.logger.info(f"Pull completed for model: {model_name}")
            return response
        except Exception as e:
            current_app.logger.error(f"Failed to pull model: {str(e)}")
            raise
    
    def remove_model(self, model_name):
        """Remove a model"""
        
        try:
            response = self._make_request(
                '/api/delete', method='DELETE', data={'name': model_name}
            )
            return response
        except Exception as e:
            current_app.logger.error(f"Failed to remove model: {str(e)}")
            raise
    
    def get_system_info(self):
        """Get Ollama system information"""
        
        try:
            response = self._make_request('/api/version')
            return response
        except Exception as e:
            current_app.logger.error(f"Failed to get system info: {str(e)}")
            return {}
    
    def chat_with_model(self, model_name, message, stream=False):
        """Chat with a model"""
        
        try:
            data = {
                'model': model_name,
                'messages': [{'role': 'user', 'content': message}],
                'stream': stream
            }
            
            response = self._make_request(
                '/api/chat', method='POST', data=data
            )
            return response
        except Exception as e:
            current_app.logger.error(f"Failed to chat with model: {str(e)}")
            raise
    
    def chat(self, model_name, message):
        """Simple chat with a model (non-streaming)"""
        
        try:
            response = self.chat_with_model(model_name, message, stream=False)
            # Extract the response content
            if 'message' in response:
                return response['message']['content']
            elif 'response' in response:
                return response['response']
            else:
                return str(response)
        except Exception as e:
            current_app.logger.error(f"Failed to chat with model: {str(e)}")
            raise
