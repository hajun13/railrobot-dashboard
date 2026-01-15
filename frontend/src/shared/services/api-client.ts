// API 클라이언트 서비스

import type {
  Robot,
  RobotDetail,
  RobotStatus,
  SensorData,
  SensorStats,
  Alarm,
  AlarmStats,
  ControlLog,
  PaginatedResponse,
} from '@/shared/types/api.types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

// 기본 fetch 래퍼
async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `API Error: ${response.status}`);
    }

    if (response.status === 204) {
      return null as T;
    }

    return await response.json();
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

// 로봇 관리 API
export const robotApi = {
  // 로봇 목록 조회
  async getRobots(): Promise<Robot[]> {
    return apiFetch<Robot[]>('/api/robots');
  },

  // 로봇 상세 조회 (최신 상태 포함)
  async getRobotDetail(robotId: string): Promise<RobotDetail> {
    return apiFetch<RobotDetail>(`/api/robots/${robotId}`);
  },

  // 로봇 최신 상태 조회
  async getRobotStatus(robotId: string): Promise<RobotStatus> {
    return apiFetch<RobotStatus>(`/api/robots/${robotId}/status`);
  },
};

// 센서 데이터 API
export const sensorApi = {
  // 센서 데이터 목록 조회
  async getSensorData(params?: {
    robot_id?: string;
    skip?: number;
    limit?: number;
  }): Promise<SensorData[]> {
    const queryParams = new URLSearchParams();
    if (params?.robot_id) queryParams.append('robot_id', params.robot_id);
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    const response = await apiFetch<PaginatedResponse<SensorData>>(`/api/sensors${query ? `?${query}` : ''}`);
    return response.items;
  },

  // 최신 센서 데이터 조회
  async getLatestSensorData(robotId?: string): Promise<SensorData[]> {
    const query = robotId ? `?robot_id=${robotId}` : '';
    return apiFetch<SensorData[]>(`/api/sensors/latest${query}`);
  },

  // 센서 데이터 통계
  async getSensorStats(params?: {
    robot_id?: string;
    hours?: number;
  }): Promise<SensorStats> {
    const queryParams = new URLSearchParams();
    if (params?.robot_id) queryParams.append('robot_id', params.robot_id);
    if (params?.hours !== undefined) queryParams.append('hours', params.hours.toString());
    
    const query = queryParams.toString();
    return apiFetch<SensorStats>(`/api/sensors/stats${query ? `?${query}` : ''}`);
  },
};

// 알람 관리 API
export const alarmApi = {
  // 알람 목록 조회
  async getAlarms(params?: {
    robot_id?: string;
    severity?: string;
    is_confirmed?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<Alarm[]> {
    const queryParams = new URLSearchParams();
    if (params?.robot_id) queryParams.append('robot_id', params.robot_id);
    if (params?.severity) queryParams.append('severity', params.severity);
    if (params?.is_confirmed !== undefined) queryParams.append('is_confirmed', params.is_confirmed.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
    
    const query = queryParams.toString();
    // Add trailing slash to avoid 307 redirect
    const response = await apiFetch<PaginatedResponse<Alarm>>(`/api/alarms/${query ? `?${query}` : ''}`);
    return response.items;
  },



  // 미확인 알람 조회
  async getUnconfirmedAlarms(robotId?: string): Promise<Alarm[]> {
    const query = robotId ? `?robot_id=${robotId}` : '';
    const response = await apiFetch<PaginatedResponse<Alarm>>(`/api/alarms/unconfirmed${query}`);
    return response.items;
  },

  // 알람 확인 처리
  async confirmAlarm(alarmId: number): Promise<Alarm> {
    return apiFetch<Alarm>(`/api/alarms/${alarmId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ confirmed_by: 'admin' }), // Default user
    });
  },

  async deleteAlarm(id: number): Promise<void> {
    return apiFetch<void>(`/api/alarms/${id}`, {
      method: "DELETE",
    });
  },

  async deleteAlarms(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    
    return apiFetch<void>('/api/alarms/delete', {
      method: "POST",
      body: JSON.stringify({ ids }),
    });
  },

  async clearAlarms(): Promise<void> {
    return apiFetch<void>('/api/alarms/delete', {
      method: "POST",
      body: JSON.stringify({ delete_all: true }),
    });
  },

  // 알람 통계
  async getAlarmStats(robotId?: string): Promise<AlarmStats> {
    const query = robotId ? `?robot_id=${robotId}` : '';
    return apiFetch<AlarmStats>(`/api/alarms/stats${query}`);
  },
};

// 제어 로그 API
export const controlApi = {
  // 제어 로그 목록 조회
  async getControlLogs(params?: {
    robot_id?: string;
    skip?: number;
    limit?: number;
  }): Promise<ControlLog[]> {
    const queryParams = new URLSearchParams();
    if (params?.robot_id) queryParams.append('robot_id', params.robot_id);
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    const response = await apiFetch<PaginatedResponse<ControlLog>>(`/api/controls${query ? `?${query}` : ''}`);
    return response.items;
  },

  // 최근 제어 로그 조회
  async getLatestControlLogs(robotId?: string, limit: number = 10): Promise<ControlLog[]> {
    const queryParams = new URLSearchParams();
    if (robotId) queryParams.append('robot_id', robotId);
    queryParams.append('limit', limit.toString());
    
    const query = queryParams.toString();
    return apiFetch<ControlLog[]>(`/api/controls/latest${query ? `?${query}` : ''}`);
  },
};

// 모든 API를 하나의 객체로 export
export const api = {
  robots: robotApi,
  sensors: sensorApi,
  alarms: alarmApi,
  controls: controlApi,
};

export default api;
