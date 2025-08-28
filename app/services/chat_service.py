# app/services/chat_service.py
# Service for managing chat history and conversations

import json
import os
from datetime import datetime
from flask import current_app


class ChatService:
    """Service class for managing chat history"""
    
    def __init__(self):
        self.chats_dir = self._get_chats_directory()
        self._ensure_chats_directory()
    
    def _get_chats_directory(self):
        """Get the chats directory path"""
        try:
            return current_app.config.get('CHATS_DIR', '/app/chats')
        except RuntimeError:
            # Fallback when outside Flask context
            return '/app/chats'
    
    def _ensure_chats_directory(self):
        """Ensure the chats directory exists"""
        try:
            os.makedirs(self.chats_dir, exist_ok=True)
        except Exception as e:
            current_app.logger.warning(
                f"Could not create chats directory: {e}"
            )
    
    def _get_chat_file_path(self, chat_id):
        """Get the file path for a specific chat"""
        return os.path.join(self.chats_dir, f"{chat_id}.json")
    
    def create_chat(self, model_name, initial_message=""):
        """Create a new chat session"""
        try:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            chat_id = f"chat_{timestamp}_{model_name}"
            chat_data = {
                'id': chat_id,
                'model': model_name,
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat(),
                'messages': []
            }
            
            if initial_message:
                chat_data['messages'].append({
                    'role': 'user',
                    'content': initial_message,
                    'timestamp': datetime.now().isoformat()
                })
            
            # Save the chat
            self.save_chat(chat_data)
            return chat_data
            
        except Exception as e:
            current_app.logger.error(f"Failed to create chat: {str(e)}")
            raise
    
    def save_chat(self, chat_data):
        """Save a chat to file"""
        try:
            chat_file = self._get_chat_file_path(chat_data['id'])
            with open(chat_file, 'w', encoding='utf-8') as f:
                json.dump(chat_data, f, indent=2, ensure_ascii=False)
            
            # Update the updated_at timestamp
            chat_data['updated_at'] = datetime.now().isoformat()
            
        except Exception as e:
            current_app.logger.error(f"Failed to save chat: {str(e)}")
            raise
    
    def add_message(self, chat_id, role, content):
        """Add a message to an existing chat"""
        try:
            chat_data = self.load_chat(chat_id)
            if not chat_data:
                raise Exception(f"Chat {chat_id} not found")
            
            message = {
                'role': role,
                'content': content,
                'timestamp': datetime.now().isoformat()
            }
            
            chat_data['messages'].append(message)
            chat_data['updated_at'] = datetime.now().isoformat()
            
            self.save_chat(chat_data)
            return chat_data
            
        except Exception as e:
            current_app.logger.error(f"Failed to add message: {str(e)}")
            raise
    
    def load_chat(self, chat_id):
        """Load a chat from file"""
        try:
            chat_file = self._get_chat_file_path(chat_id)
            if not os.path.exists(chat_file):
                return None
            
            with open(chat_file, 'r', encoding='utf-8') as f:
                return json.load(f)
                
        except Exception as e:
            current_app.logger.error(f"Failed to load chat: {str(e)}")
            return None
    
    def list_chats(self):
        """List all available chats"""
        try:
            chats = []
            if not os.path.exists(self.chats_dir):
                return chats
            
            for filename in os.listdir(self.chats_dir):
                if filename.endswith('.json'):
                    chat_id = filename[:-5]  # Remove .json extension
                    chat_data = self.load_chat(chat_id)
                    if chat_data:
                        # Add a preview of the last message
                        if chat_data['messages']:
                            last_message = chat_data['messages'][-1]
                            content = last_message['content']
                            if len(content) > 50:
                                preview = content[:50] + '...'
                            else:
                                preview = content
                            chat_data['last_message_preview'] = preview
                        else:
                            chat_data['last_message_preview'] = 'No messages yet'
                        
                        chats.append(chat_data)
            
            # Sort by updated_at (most recent first)
            chats.sort(key=lambda x: x['updated_at'], 
                      reverse=True)
            return chats
            
        except Exception as e:
            current_app.logger.error(f"Failed to list chats: {str(e)}")
            return []
    
    def delete_chat(self, chat_id):
        """Delete a chat"""
        try:
            chat_file = self._get_chat_file_path(chat_id)
            if os.path.exists(chat_file):
                os.remove(chat_file)
                return True
            return False
            
        except Exception as e:
            current_app.logger.error(f"Failed to delete chat: {str(e)}")
            return False
    
    def get_chat_summary(self, chat_id):
        """Get a summary of a chat"""
        try:
            chat_data = self.load_chat(chat_id)
            if not chat_data:
                return None
            
            last_message_content = 'No messages'
            if chat_data['messages']:
                content = chat_data['messages'][-1]['content']
                if len(content) > 100:
                    last_message_content = content[:100] + '...'
                else:
                    last_message_content = content
            
            return {
                'id': chat_data['id'],
                'model': chat_data['model'],
                'created_at': chat_data['created_at'],
                'updated_at': chat_data['updated_at'],
                'message_count': len(chat_data['messages']),
                'last_message_preview': last_message_content
            }
            
        except Exception as e:
            current_app.logger.error(f"Failed to get chat summary: {str(e)}")
            return None
