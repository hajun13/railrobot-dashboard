// WebSocket 연결을 위한 React Hook

'use client';

import { useEffect, useState, useCallback } from 'react';
import { getWebSocketManager } from '@/shared/services/websocket-manager';
import type { WebSocketMessage, WSControlMessage, WSPTZControlMessage } from '@/shared/types/api.types';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  onMessage?: (message: WebSocketMessage) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { autoConnect = true, onMessage } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);

  // WebSocket 매니저 인스턴스 가져오기
  const wsManager = getWebSocketManager();

  // 메시지 전송 함수
  const sendMessage = useCallback((message: WSControlMessage | WSPTZControlMessage) => {
    wsManager.send(message);
  }, [wsManager]);

  // 연결 함수
  const connect = useCallback(() => {
    wsManager.connect();
  }, [wsManager]);

  // 연결 해제 함수
  const disconnect = useCallback(() => {
    wsManager.disconnect();
  }, [wsManager]);

  useEffect(() => {
    // 메시지 핸들러 등록
    const unsubscribeMessage = wsManager.onMessage((message) => {
      setLastMessage(message);
      onMessage?.(message);
    });

    // 연결 상태 핸들러 등록
    const unsubscribeConnection = wsManager.onConnectionChange((connected) => {
      setIsConnected(connected);
    });

    // 자동 연결
    if (autoConnect) {
      wsManager.connect();
    }

    // 클린업
    return () => {
      unsubscribeMessage();
      unsubscribeConnection();
      if (autoConnect) {
        wsManager.disconnect();
      }
    };
  }, [wsManager, autoConnect, onMessage]);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    connect,
    disconnect,
  };
}
