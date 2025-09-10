import { useEffect, useRef, useState, useCallback } from 'react';
import type { WebSocketMessage } from '@shared/schema';

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5
  } = options;

  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  
  const ws = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const clientId = useRef<string>();

  // Store the latest callback functions in refs to avoid stale closures
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const generateClientId = useCallback(() => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }, []);

  const connect = useCallback(() => {
    // Prevent multiple simultaneous connection attempts
    if (ws.current?.readyState === WebSocket.OPEN || 
        ws.current?.readyState === WebSocket.CONNECTING) {
      return;
    }

    // Close any existing connection
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }

    setConnectionStatus('connecting');
    
    if (!clientId.current) {
      clientId.current = generateClientId();
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws?clientId=${clientId.current}`;
    
    console.log('Attempting WebSocket connection to:', wsUrl);
    
    try {
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('WebSocket connected successfully');
        setConnectionStatus('connected');
        reconnectAttempts.current = 0;
        optionsRef.current.onConnect?.();
      };

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          setLastMessage(message);
          optionsRef.current.onMessage?.(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.current.onclose = (event) => {
        console.log('WebSocket disconnected, code:', event.code, 'reason:', event.reason);
        setConnectionStatus('disconnected');
        ws.current = null;
        optionsRef.current.onDisconnect?.();
        
        // Only reconnect if it wasn't a clean close and we haven't exceeded attempts
        if (event.code !== 1000 && reconnectAttempts.current < (optionsRef.current.maxReconnectAttempts || 5)) {
          reconnectAttempts.current++;
          const interval = optionsRef.current.reconnectInterval || 3000;
          const delay = Math.min(interval * Math.pow(2, reconnectAttempts.current - 1), 30000);
          console.log(`Attempting to reconnect (${reconnectAttempts.current}/${optionsRef.current.maxReconnectAttempts || 5}) in ${delay}ms...`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('error');
        optionsRef.current.onError?.(error);
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setConnectionStatus('error');
    }
  }, [generateClientId]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }
    
    setConnectionStatus('disconnected');
  }, []);

  const sendMessage = useCallback((message: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected. Message not sent:', message);
    }
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (ws.current) {
        ws.current.close(1000); // Clean close
        ws.current = null;
      }
      
      setConnectionStatus('disconnected');
    };
  }, []); // Empty dependency array to run only once on mount

  return {
    connectionStatus,
    lastMessage,
    sendMessage,
    connect,
    disconnect,
    clientId: clientId.current
  };
}
