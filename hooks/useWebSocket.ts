import { useWebSocketContext } from '@/components/providers/WebSocketProvider';

/**
 * Hook to access the current WebSocket connection status.
 */
export function useWebSocket() {
  return useWebSocketContext();
}
