import { io, Socket } from 'socket.io-client';
import { WS_URL } from '@/lib/config';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  SocketConnectionStatus,
} from '@/types/websocket.types';

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
type StatusListener = (status: SocketConnectionStatus) => void;

class SocketClient {
  private socket: TypedSocket | null = null;
  private currentToken: string | null = null;
  private status: SocketConnectionStatus = 'disconnected';
  private statusListeners = new Set<StatusListener>();

  /**
   * Returns current connection status
   */
  public getStatus(): SocketConnectionStatus {
    return this.status;
  }

  /**
   * Returns active socket instance
   */
  public getSocket(): TypedSocket | null {
    return this.socket;
  }

  /**
   * Subscribe to connection status changes
   */
  public onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status); // Notify immediately with current state
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private setStatus(newStatus: SocketConnectionStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.statusListeners.forEach((listener) => {
        try {
          listener(newStatus);
        } catch {
          // Ignore listener exceptions
        }
      });
    }
  }

  /**
   * Connects to the Socket.IO server with JWT authentication.
   * If already connected with the same token, reuses the existing socket.
   */
  public connect(token: string): TypedSocket | null {
    if (typeof window === 'undefined') {
      return null;
    }

    if (!token) {
      this.disconnect();
      return null;
    }

    // Reuse existing socket if connected with same token
    if (this.socket && this.currentToken === token && (this.socket.connected || this.status === 'connecting')) {
      return this.socket;
    }

    // Clean up previous socket if token changed
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    this.currentToken = token;
    this.setStatus('connecting');

    try {
      // Connect to root host (WS_URL) as specified by Swagger docs
      const socket: TypedSocket = io(WS_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
        autoConnect: true,
      });

      socket.on('connect', () => {
        this.setStatus('connected');
      });

      socket.on('disconnect', (reason) => {
        // 'io client disconnect' means disconnected intentionally by client
        if (reason === 'io client disconnect') {
          this.setStatus('disconnected');
        } else {
          this.setStatus('disconnected');
        }
      });

      socket.on('connect_error', () => {
        this.setStatus('error');
      });

      this.socket = socket;
      return socket;
    } catch {
      this.setStatus('error');
      return null;
    }
  }

  /**
   * Cleanly disconnects the socket and clears state.
   */
  public disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.currentToken = null;
    this.setStatus('disconnected');
  }
}

export const socketClient = new SocketClient();
