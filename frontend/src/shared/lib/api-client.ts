/**
 * API 클라이언트
 */
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import type {
  Robot,
  RobotWithStatus,
  RobotStatus,
  SensorDataList,
  SensorData,
  SensorStats,
  AlarmList,
  AlarmStats,
  ControlLogList,
  ControlLog,
} from './types';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // ============= 로봇 API =============
  async getRobots(): Promise<Robot[]> {
    return this.request<Robot[]>(API_ENDPOINTS.robots);
  }

  async getRobot(id: string): Promise<RobotWithStatus> {
    return this.request<RobotWithStatus>(API_ENDPOINTS.robot(id));
  }

  async getRobotStatus(id: string): Promise<RobotStatus> {
    return this.request<RobotStatus>(API_ENDPOINTS.robotStatus(id));
  }

  // ============= 센서 API =============
  async getSensors(params?: {
    robot_id?: string;
    start_time?: string;
    end_time?: string;
    page?: number;
    page_size?: number;
  }): Promise<SensorDataList> {
    const searchParams = new URLSearchParams();
    if (params?.robot_id) searchParams.append('robot_id', params.robot_id);
    if (params?.start_time) searchParams.append('start_time', params.start_time);
    if (params?.end_time) searchParams.append('end_time', params.end_time);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());

    const query = searchParams.toString();
    return this.request<SensorDataList>(
      `${API_ENDPOINTS.sensors}${query ? `?${query}` : ''}`
    );
  }

  async getLatestSensors(robot_id?: string): Promise<SensorData[]> {
    const query = robot_id ? `?robot_id=${robot_id}` : '';
    return this.request<SensorData[]>(`${API_ENDPOINTS.sensorsLatest}${query}`);
  }

  async getSensorStats(params?: {
    robot_id?: string;
    start_time?: string;
    end_time?: string;
  }): Promise<{ stats: SensorStats[] }> {
    const searchParams = new URLSearchParams();
    if (params?.robot_id) searchParams.append('robot_id', params.robot_id);
    if (params?.start_time) searchParams.append('start_time', params.start_time);
    if (params?.end_time) searchParams.append('end_time', params.end_time);

    const query = searchParams.toString();
    return this.request<{ stats: SensorStats[] }>(
      `${API_ENDPOINTS.sensorsStats}${query ? `?${query}` : ''}`
    );
  }

  // ============= 알람 API =============
  async getAlarms(params?: {
    robot_id?: string;
    is_confirmed?: boolean;
    alarm_type?: string;
    severity?: string;
    page?: number;
    page_size?: number;
  }): Promise<AlarmList> {
    const searchParams = new URLSearchParams();
    if (params?.robot_id) searchParams.append('robot_id', params.robot_id);
    if (params?.is_confirmed !== undefined)
      searchParams.append('is_confirmed', params.is_confirmed.toString());
    if (params?.alarm_type) searchParams.append('alarm_type', params.alarm_type);
    if (params?.severity) searchParams.append('severity', params.severity);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());

    const query = searchParams.toString();
    return this.request<AlarmList>(
      `${API_ENDPOINTS.alarms}${query ? `?${query}` : ''}`
    );
  }

  async getUnconfirmedAlarms(robot_id?: string, page = 1, page_size = 50): Promise<AlarmList> {
    const searchParams = new URLSearchParams();
    if (robot_id) searchParams.append('robot_id', robot_id);
    searchParams.append('page', page.toString());
    searchParams.append('page_size', page_size.toString());

    const query = searchParams.toString();
    return this.request<AlarmList>(
      `${API_ENDPOINTS.alarmsUnconfirmed}${query ? `?${query}` : ''}`
    );
  }

  async confirmAlarm(alarmId: number, confirmedBy: string): Promise<void> {
    await this.request(API_ENDPOINTS.alarmConfirm(alarmId), {
      method: 'POST',
      body: JSON.stringify({ confirmed_by: confirmedBy }),
    });
  }

  async getAlarmStats(params?: {
    robot_id?: string;
    start_time?: string;
    end_time?: string;
  }): Promise<AlarmStats> {
    const searchParams = new URLSearchParams();
    if (params?.robot_id) searchParams.append('robot_id', params.robot_id);
    if (params?.start_time) searchParams.append('start_time', params.start_time);
    if (params?.end_time) searchParams.append('end_time', params.end_time);

    const query = searchParams.toString();
    return this.request<AlarmStats>(
      `${API_ENDPOINTS.alarmsStats}${query ? `?${query}` : ''}`
    );
  }

  // ============= 제어 로그 API =============
  async getControlLogs(params?: {
    robot_id?: string;
    command?: string;
    status?: string;
    start_time?: string;
    end_time?: string;
    page?: number;
    page_size?: number;
  }): Promise<ControlLogList> {
    const searchParams = new URLSearchParams();
    if (params?.robot_id) searchParams.append('robot_id', params.robot_id);
    if (params?.command) searchParams.append('command', params.command);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.start_time) searchParams.append('start_time', params.start_time);
    if (params?.end_time) searchParams.append('end_time', params.end_time);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());

    const query = searchParams.toString();
    return this.request<ControlLogList>(
      `${API_ENDPOINTS.controls}${query ? `?${query}` : ''}`
    );
  }

  async getLatestControlLogs(robot_id?: string, limit = 10): Promise<ControlLog[]> {
    const searchParams = new URLSearchParams();
    if (robot_id) searchParams.append('robot_id', robot_id);
    searchParams.append('limit', limit.toString());

    const query = searchParams.toString();
    return this.request<ControlLog[]>(
      `${API_ENDPOINTS.controlsLatest}${query ? `?${query}` : ''}`
    );
  }
}

// 싱글톤 인스턴스
export const apiClient = new ApiClient();
