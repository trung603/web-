import { io } from 'socket.io-client';

class SocketService {
  socket = null;

  connect(userId) {
    if (this.socket) return;

    this.socket = io('http://localhost:4000', {
      transports: ['websocket'],
    });

    this.socket.emit('join', userId);
  }

  onNotification(callback) {
    if (!this.socket) return;
    this.socket.on('notification', callback);
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export default new SocketService();
