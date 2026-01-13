/**
 * API 타입 정의
 */

// ============= 로봇 =============
export interface Robot {
  id: string;
  name: string;
  section_id: number;
  rail_type: string;
  created_at: string;
}

export interface RobotStatus {
  id: number;
  robot_id: string;
  status: string;
  battery_level: number;
  current_position: number;
  error_code: number;
  at_charging_station: boolean;
  timestamp: string;
}

export interface RobotWithStatus extends Robot {
  latest_status: RobotStatus | null;
}

// ============= 센서 =============
export interface SensorData {
  id: number;
  robot_id: string;
  h2s: number;
  co: number;
  o2: number;
  co2: number;
  temperature: number;
  humidity: number;
  timestamp: string;
}

export interface SensorDataList {
  items: SensorData[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

export interface SensorStats {
  robot_id: string;
  sensor_type: string;
  avg: number | null;
  min: number | null;
  max: number | null;
  count: number;
  start_time: string;
  end_time: string;
}

// ============= 알람 =============
export interface Alarm {
  id: number;
  robot_id: string;
  alarm_type: string;
  severity: string;
  section_id: number;
  position: number;
  description: string;
  alarm_metadata: Record<string, any> | null;
  is_confirmed: boolean;
  confirmed_at: string | null;
  confirmed_by: string | null;
  created_at: string;
}

export interface AlarmList {
  items: Alarm[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

export interface AlarmStats {
  total: number;
  unconfirmed: number;
  by_type: Record<string, number>;
  by_severity: Record<string, number>;
  by_robot: Record<string, number>;
}

// ============= 제어 로그 =============
export interface ControlLog {
  id: number;
  robot_id: string;
  command: string;
  command_value: Record<string, any> | null;
  status: string;
  response: Record<string, any> | null;
  executed_at: string;
}

export interface ControlLogList {
  items: ControlLog[];
  total: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

// ============= WebSocket 메시지 =============
export interface SensorDataMessage {
  type: 'sensor_data';
  robot_id: string;
  h2s: number;
  co: number;
  o2: number;
  co2: number;
  temperature: number;
  humidity: number;
  timestamp?: string;
}

export interface RobotStatusMessage {
  type: 'robot_status';
  robot_id: string;
  status: string;
  battery_level: number;
  current_position: number;
  error_code: number;
  at_charging_station: boolean;
  timestamp?: string;
}

export interface AlarmMessage {
  type: 'alarm';
  robot_id: string;
  alarm_type: string;
  severity: string;
  section_id: number;
  position: number;
  description: string;
  alarm_metadata?: Record<string, any>;
  timestamp?: string;
}

export interface ControlCommandMessage {
  type: 'control';
  robot_id: string;
  command: string;
  command_value?: any;
  timestamp?: string;
}

export interface ControlResponseMessage {
  type: 'control_response';
  robot_id: string;
  command: string;
  status: string;
  message?: string;
  response_data?: Record<string, any>;
  timestamp?: string;
}

export type WebSocketMessage =
  | SensorDataMessage
  | RobotStatusMessage
  | AlarmMessage
  | ControlCommandMessage
  | ControlResponseMessage
  | { type: string; [key: string]: any };
