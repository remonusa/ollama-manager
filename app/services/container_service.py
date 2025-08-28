# app/services/container_service.py
# Service for managing Docker containers

from flask import current_app
import docker


class ContainerService:
    """Service class for Docker container operations"""
    
    def __init__(self):
        # Updated to match new container name
        self.container_name = 'ollama-server'
        self.client = docker.from_env()
    
    def _get_container(self):
        """Get container object by name"""
        try:
            return self.client.containers.get(self.container_name)
        except docker.errors.NotFound:
            return None
        except Exception as e:
            current_app.logger.error(f"Failed to get container: {str(e)}")
            return None
    
    def get_status(self):
        """Get container status"""
        
        try:
            container = self._get_container()
            
            if not container:
                return {'status': 'Not Found', 'running': False}
            
            # Get container status
            container.reload()
            status = container.status
            
            if status == 'running':
                return {'status': 'Running', 'running': True}
            elif status == 'exited':
                return {'status': 'Stopped', 'running': False}
            else:
                return {'status': status.capitalize(), 'running': False}
                
        except Exception as e:
            current_app.logger.error(
                f"Failed to get container status: {str(e)}"
            )
            return {'status': 'Error', 'running': False, 'error': str(e)}
    
    def start(self):
        """Start the container"""
        
        try:
            container = self._get_container()
            if container:
                container.start()
                return {'success': True, 'output': 'Container started'}
            else:
                return {'success': False, 'output': 'Container not found'}
            
        except Exception as e:
            current_app.logger.error(f"Failed to start container: {str(e)}")
            raise
    
    def stop(self):
        """Stop the container"""
        
        try:
            container = self._get_container()
            if container:
                container.stop()
                return {'success': True, 'output': 'Container stopped'}
            else:
                return {'success': False, 'output': 'Container not found'}
            
        except Exception as e:
            current_app.logger.error(f"Failed to stop container: {str(e)}")
            raise
    
    def restart(self):
        """Restart the container"""
        
        try:
            container = self._get_container()
            if container:
                container.restart()
                return {'success': True, 'output': 'Container restarted'}
            else:
                return {'success': False, 'output': 'Container not found'}
            
        except Exception as e:
            current_app.logger.error(f"Failed to restart container: {str(e)}")
            raise
    
    def get_logs(self, lines=100):
        """Get container logs"""
        
        try:
            container = self._get_container()
            if container:
                logs = container.logs(tail=lines, timestamps=True)
                return logs.decode('utf-8').split('\n') if logs else []
            else:
                return []
            
        except Exception as e:
            current_app.logger.error(f"Failed to get container logs: {str(e)}")
            return []
    
    def get_stats(self):
        """Get container resource usage statistics"""
        
        try:
            container = self._get_container()
            if container:
                stats = container.stats(stream=False)
                return stats
            else:
                return {}
                
        except Exception as e:
            current_app.logger.error(
                f"Failed to get container stats: {str(e)}"
            )
            return {}
    
    def get_info(self):
        """Get detailed container information"""
        
        try:
            container = self._get_container()
            if container:
                container.reload()
                return container.attrs
            else:
                return {}
                
        except Exception as e:
            current_app.logger.error(
                f"Failed to get container info: {str(e)}"
            )
            return {}
