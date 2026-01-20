// 백엔드 API 스키마에 맞는 TypeScript 타입 정의

// 로봇 정보
export interface Robot {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

// 로봇 상태
export interface RobotStatus {
  id: number;
  robot_id: string;
  status: "idle" | "moving" | "working" | "error" | "charging";
  position: number;
  battery_level: number;
  speed: number;
  created_at: string;
}

// 센서 데이터
export interface SensorData {
  id: number;
  robot_id: string;
  h2s: number;
  co: number;
  o2: number;
  co2: number;
  temperature: number;
  humidity: number;
  created_at: string;
}

// 알람 정보
export interface Alarm {
  id: number;
  robot_id: string;
  alarm_type: string;
  severity: "low" | "medium" | "high" | "critical" | "warning";
  description: string;
  message?: string;
  position?: number;
  is_confirmed: boolean;
  confirmed_at?: string;
  created_at: string;
}

// 제어 로그
export interface ControlLog {
  id: number;
  robot_id: string;
  command: string;
  command_value?: number;
  status: "pending" | "success" | "failed";
  created_at: string;
}

// WebSocket 메시지 타입
export type WebSocketMessageType =
  | "sensor_data"
  | "robot_status"
  | "alarm"
  | "control"
  | "ptz_control"
  | "connection"
  | "error";

// WebSocket 센서 데이터 메시지
export interface WSSensorDataMessage {
  type: "sensor_data";
  robot_id: string;
  h2s: number;
  co: number;
  o2: number;
  co2: number;
  temperature: number;
  humidity: number;
  timestamp?: string;
}

// WebSocket 로봇 상태 메시지
export interface WSRobotStatusMessage {
  type: "robot_status";
  robot_id: string;
  status: "idle" | "moving" | "working" | "error" | "charging";
  position: number;
  battery_level: number;
  speed: number;
  timestamp?: string;
}

// WebSocket 알람 메시지
export interface WSAlarmMessage {
  type: "alarm";
  robot_id: string;
  alarm_type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  position?: number;
  timestamp?: string;
}

// WebSocket 제어 명령 메시지
export interface WSControlMessage {
  type: "control";
  robot_id: string;
  command: string;
  command_value?: number;
}

// WebSocket PTZ 제어 메시지
export interface WSPTZControlMessage {
  type: "ptz_control";
  robot_id: string;
  action: "pan" | "tilt" | "zoom" | "preset";
  direction: "left" | "right" | "up" | "down" | "in" | "out" | "home" | "stop";
  speed?: number;
}

// WebSocket 연결 메시지
export interface WSConnectionMessage {
  type: "connection";
  status: "connected" | "disconnected";
  message?: string;
}

// WebSocket 에러 메시지
export interface WSErrorMessage {
  type: "error";
  message: string;
  code?: string;
}

// 모든 WebSocket 메시지 타입의 유니온
export type WebSocketMessage =
  | WSSensorDataMessage
  | WSRobotStatusMessage
  | WSAlarmMessage
  | WSControlMessage
  | WSPTZControlMessage
  | WSConnectionMessage
  | WSErrorMessage;

// API 응답 타입
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

// 페이징 응답
// 페이징 응답
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

// 센서 통계
export interface SensorStats {
  avg_h2s: number;
  avg_co: number;
  avg_o2: number;
  avg_co2: number;
  avg_temperature: number;
  avg_humidity: number;
  min_h2s: number;
  min_co: number;
  min_o2: number;
  min_co2: number;
  min_temperature: number;
  min_humidity: number;
  max_h2s: number;
  max_co: number;
  max_o2: number;
  max_co2: number;
  max_temperature: number;
  max_humidity: number;
}

// 알람 통계
export interface AlarmStats {
  total: number;
  unconfirmed: number;
  by_severity: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
}

// 로봇 상세 정보 (로봇 + 최신 상태)
export interface RobotDetail extends Robot {
  latest_status?: RobotStatus;
}
