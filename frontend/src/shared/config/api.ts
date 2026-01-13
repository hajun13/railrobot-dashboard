/**
 * API 설정
 */

// 환경 변수에서 API URL 가져오기
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

// API 엔드포인트
export const API_ENDPOINTS = {
  // 로봇
  robots: '/api/robots',
  robot: (id: string) => `/api/robots/${id}`,
  robotStatus: (id: string) => `/api/robots/${id}/status`,
  
  // 센서
  sensors: '/api/sensors',
  sensorsLatest: '/api/sensors/latest',
  sensorsStats: '/api/sensors/stats',
  
  // 알람
  alarms: '/api/alarms',
  alarmsUnconfirmed: '/api/alarms/unconfirmed',
  alarmConfirm: (id: number) => `/api/alarms/${id}/confirm`,
  alarmsStats: '/api/alarms/stats',
  
  // 제어 로그
  controls: '/api/controls',
  controlsLatest: '/api/controls/latest',
} as const;

// WebSocket 엔드포인트
export const WS_ENDPOINTS = {
  robot: (id: string) => `/ws/robot/${id}`,
  client: '/ws/client',
} as const;
