// 로봇 데이터 관리를 위한 React Hook

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useWebSocket } from './use-websocket';
import { api } from '@/shared/services/api-client';
import type {
  Robot,
  RobotDetail,
  RobotStatus,
  SensorData,
  Alarm,
  WebSocketMessage,
} from '@/shared/types/api.types';

export function useRobotData(robotId?: string) {
  const [robots, setRobots] = useState<Robot[]>([]);
  const [selectedRobot, setSelectedRobot] = useState<RobotDetail | null>(null);
  const [robotStatus, setRobotStatus] = useState<Record<string, RobotStatus>>({});
  const [sensorData, setSensorData] = useState<Record<string, SensorData>>({});
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // WebSocket 메시지 처리
  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'sensor_data':
        setSensorData(prev => ({
          ...prev,
          [message.robot_id]: {
            id: 0, // WebSocket 메시지에는 ID가 없음
            robot_id: message.robot_id,
            h2s: message.h2s,
            co: message.co,
            o2: message.o2,
            co2: message.co2,
            temperature: message.temperature,
            humidity: message.humidity,
            created_at: message.timestamp || new Date().toISOString(),
          },
        }));
        break;

      case 'robot_status':
        setRobotStatus(prev => ({
          ...prev,
          [message.robot_id]: {
            id: 0, // WebSocket 메시지에는 ID가 없음
            robot_id: message.robot_id,
            status: message.status,
            position: message.position,
            battery_level: message.battery_level,
            speed: message.speed,
            created_at: message.timestamp || new Date().toISOString(),
          },
        }));
        break;

      case 'alarm':
        const newAlarm: Alarm = {
          id: Date.now(), // 임시 ID
          robot_id: message.robot_id,
          alarm_type: message.alarm_type,
          severity: message.severity,
          description: message.message,
          message: message.message,
          position: message.position,
          is_confirmed: false,
          created_at: message.timestamp || new Date().toISOString(),
        };
        setAlarms(prev => [newAlarm, ...prev]);
        break;
    }
  }, []);

  // WebSocket 연결
  const { isConnected, sendMessage } = useWebSocket({
    autoConnect: true,
    onMessage: handleWebSocketMessage,
  });

  // 로봇 목록 로드
  const loadRobots = useCallback(async () => {
    try {
      const data = await api.robots.getRobots();
      setRobots(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load robots');
      console.error('Failed to load robots:', err);
    }
  }, []);

  // 로봇 상세 정보 로드
  const loadRobotDetail = useCallback(async (id: string) => {
    try {
      const data = await api.robots.getRobotDetail(id);
      setSelectedRobot(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load robot detail');
      console.error('Failed to load robot detail:', err);
    }
  }, []);

  // 최신 센서 데이터 로드
  const loadLatestSensorData = useCallback(async (id?: string) => {
    try {
      const data = await api.sensors.getLatestSensorData(id);
      const sensorMap: Record<string, SensorData> = {};
      data.forEach(sensor => {
        sensorMap[sensor.robot_id] = sensor;
      });
      setSensorData(sensorMap);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sensor data');
      console.error('Failed to load sensor data:', err);
    }
  }, []);

  // 최근 알람 로드 (확인/미확인 포함 50개)
  const loadAlarms = useCallback(async (id?: string) => {
    try {
      // 로봇 ID가 없으면 패스하거나 전체 조회
      const data = await api.alarms.getAlarms({ 
        robot_id: id,
        page: 1, 
        page_size: 50 
      });
      setAlarms(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load alarms');
      console.error('Failed to load alarms:', err);
    }
  }, []);

  // 알람 확인 처리
  const confirmAlarm = useCallback(async (alarmId: number) => {
    try {
      await api.alarms.confirmAlarm(alarmId);
      // Optimistic update
      setAlarms(prev => prev.map(alarm => 
        alarm.id === alarmId 
          ? { ...alarm, is_confirmed: true, confirmed_at: new Date().toISOString() }
          : alarm
      ));
      // Re-fetch to ensure sync
      loadAlarms(robotId);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm alarm');
      console.error('Failed to confirm alarm:', err);
    }
  }, [loadAlarms, robotId]);

  // 로봇 제어 명령 전송
  const sendControlCommand = useCallback((
    robotId: string,
    command: string,
    commandValue?: number
  ) => {
    sendMessage({
      type: 'control',
      robot_id: robotId,
      command,
      command_value: commandValue,
    });
  }, [sendMessage]);

  // PTZ 제어 명령 전송
  const sendPTZCommand = useCallback((
    robotId: string,
    action: "pan" | "tilt" | "zoom" | "preset",
    direction: "left" | "right" | "up" | "down" | "in" | "out" | "home" | "stop",
    speed: number = 5
  ) => {
    sendMessage({
      type: 'ptz_control',
      robot_id: robotId,
      action,
      direction,
      speed,
    });
  }, [sendMessage]);

  // 초기 데이터 로드
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      await Promise.all([
        loadRobots(),
        loadLatestSensorData(robotId),
        loadAlarms(robotId),
      ]);
      
      if (robotId) {
        await loadRobotDetail(robotId);
      }
      
      setLoading(false);
    };

    loadInitialData();
  }, [robotId, loadRobots, loadRobotDetail, loadLatestSensorData, loadAlarms]);

  return {
    // 데이터
    robots,
    selectedRobot,
    robotStatus,
    sensorData,
    alarms,
    
    // 상태
    loading,
    error,
    isConnected,
    
    // 액션
    loadRobots,
    loadRobotDetail,
    loadLatestSensorData,
    loadAlarms,
    confirmAlarm,
    sendControlCommand,
    sendPTZCommand,
  };
}
