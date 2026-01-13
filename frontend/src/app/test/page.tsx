/**
 * API & WebSocket 테스트 페이지
 */
'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/shared/lib/api-client';
import { useWebSocket } from '@/shared/lib/use-websocket';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
// import { ScrollArea } from '@/shared/ui/scroll-area';
import type {
  Robot,
  SensorData,
  Alarm,
  ControlLog,
  WebSocketMessage,
} from '@/shared/lib/types';

export default function TestPage() {
  // 상태
  const [robots, setRobots] = useState<Robot[]>([]);
  const [latestSensors, setLatestSensors] = useState<SensorData[]>([]);
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [controlLogs, setControlLogs] = useState<ControlLog[]>([]);
  const [wsMessages, setWsMessages] = useState<WebSocketMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRobot, setSelectedRobot] = useState<string>('ROBOT-001');

  // WebSocket
  const { isConnected, isConnecting, connect, disconnect, sendControlCommand } = useWebSocket({
    onMessage: (message) => {
      setWsMessages((prev) => [message, ...prev].slice(0, 50));
      
      // 센서 데이터 업데이트
      if (message.type === 'sensor_data') {
        loadLatestSensors();
      }
      
      // 알람 업데이트
      if (message.type === 'alarm') {
        loadAlarms();
      }
    },
    onOpen: () => {
      console.log('WebSocket opened');
    },
    onClose: () => {
      console.log('WebSocket closed');
    },
    autoConnect: true,
  });

  // API 호출 함수들
  const loadRobots = async () => {
    setLoading(true);
    try {
      const data = await apiClient.getRobots();
      setRobots(data);
    } catch (error) {
      console.error('Failed to load robots:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLatestSensors = async () => {
    try {
      const data = await apiClient.getLatestSensors();
      setLatestSensors(data);
    } catch (error) {
      console.error('Failed to load sensors:', error);
    }
  };

  const loadAlarms = async () => {
    try {
      const data = await apiClient.getUnconfirmedAlarms();
      setAlarms(data.items);
    } catch (error) {
      console.error('Failed to load alarms:', error);
    }
  };

  const loadControlLogs = async () => {
    try {
      const data = await apiClient.getLatestControlLogs(undefined, 20);
      setControlLogs(data);
    } catch (error) {
      console.error('Failed to load control logs:', error);
    }
  };

  // 제어 명령 전송
  const handleControl = (command: string, value?: any) => {
    const success = sendControlCommand(selectedRobot, command, value);
    if (success) {
      setTimeout(loadControlLogs, 500);
    }
  };

  // 초기 로드
  useEffect(() => {
    loadRobots();
    loadLatestSensors();
    loadAlarms();
    loadControlLogs();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">레일로봇 관제 시스템 - API 테스트</h1>
          <p className="text-muted-foreground mt-2">백엔드 API 및 WebSocket 연동 테스트</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge variant={isConnected ? 'default' : 'destructive'} className="text-sm">
            {isConnected ? '✅ WebSocket 연결됨' : isConnecting ? '🔄 연결 중...' : '❌ 연결 안됨'}
          </Badge>
          
          {!isConnected && !isConnecting && (
            <Button onClick={connect} size="sm">
              WebSocket 연결
            </Button>
          )}
          
          {isConnected && (
            <Button onClick={disconnect} variant="destructive" size="sm">
              연결 해제
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="robots" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="robots">로봇</TabsTrigger>
          <TabsTrigger value="sensors">센서</TabsTrigger>
          <TabsTrigger value="alarms">알람</TabsTrigger>
          <TabsTrigger value="controls">제어</TabsTrigger>
          <TabsTrigger value="websocket">WebSocket</TabsTrigger>
        </TabsList>

        {/* 로봇 탭 */}
        <TabsContent value="robots" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">로봇 목록</h2>
            <Button onClick={loadRobots} disabled={loading}>
              {loading ? '로딩 중...' : '새로고침'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {robots.map((robot) => (
              <Card key={robot.id}>
                <CardHeader>
                  <CardTitle>{robot.name}</CardTitle>
                  <CardDescription>{robot.id}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">담당 구간:</span>
                      <span>{robot.section_id}구간</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">레일 형태:</span>
                      <span>{robot.rail_type}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 센서 탭 */}
        <TabsContent value="sensors" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">최신 센서 데이터</h2>
            <Button onClick={loadLatestSensors}>새로고침</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {latestSensors.map((sensor) => (
              <Card key={sensor.id}>
                <CardHeader>
                  <CardTitle>로봇 {sensor.robot_id}</CardTitle>
                  <CardDescription>
                    {new Date(sensor.timestamp).toLocaleString('ko-KR')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>황화수소 (H₂S):</div>
                    <div className="text-right font-mono">{sensor.h2s.toFixed(1)} ppm</div>
                    
                    <div>일산화탄소 (CO):</div>
                    <div className="text-right font-mono">{sensor.co.toFixed(1)} ppm</div>
                    
                    <div>산소 (O₂):</div>
                    <div className="text-right font-mono">{sensor.o2.toFixed(1)} %</div>
                    
                    <div>이산화탄소 (CO₂):</div>
                    <div className="text-right font-mono">{sensor.co2.toFixed(1)} %</div>
                    
                    <div>온도:</div>
                    <div className="text-right font-mono">{sensor.temperature.toFixed(1)} °C</div>
                    
                    <div>습도:</div>
                    <div className="text-right font-mono">{sensor.humidity.toFixed(1)} %</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 알람 탭 */}
        <TabsContent value="alarms" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">미확인 알람 ({alarms.length})</h2>
            <Button onClick={loadAlarms}>새로고침</Button>
          </div>

          <div className="h-[500px] overflow-y-auto border rounded-md p-4">
            <div className="space-y-2">
              {alarms.map((alarm) => (
                <Card key={alarm.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{alarm.alarm_type}</CardTitle>
                      <Badge variant={alarm.severity === '심각' ? 'destructive' : 'default'}>
                        {alarm.severity}
                      </Badge>
                    </div>
                    <CardDescription>
                      {alarm.robot_id} - {alarm.section_id}구간 {alarm.position.toFixed(1)}m
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{alarm.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(alarm.created_at).toLocaleString('ko-KR')}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* 제어 탭 */}
        <TabsContent value="controls" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">로봇 제어</h2>
            <Button onClick={loadControlLogs}>로그 새로고침</Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>제어 명령 전송</CardTitle>
              <CardDescription>WebSocket을 통해 로봇에게 명령을 전송합니다</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">로봇 선택</label>
                <select
                  className="w-full mt-1 p-2 border rounded"
                  value={selectedRobot}
                  onChange={(e) => setSelectedRobot(e.target.value)}
                >
                  {robots.map((robot) => (
                    <option key={robot.id} value={robot.id}>
                      {robot.name} ({robot.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <Button onClick={() => handleControl('forward', 10)} disabled={!isConnected}>
                  ⬆️ 전진 (10m)
                </Button>
                <Button onClick={() => handleControl('backward', 10)} disabled={!isConnected}>
                  ⬇️ 후진 (10m)
                </Button>
                <Button onClick={() => handleControl('stop')} variant="destructive" disabled={!isConnected}>
                  ⏹️ 정지
                </Button>
                <Button onClick={() => handleControl('return')} disabled={!isConnected}>
                  🔌 복귀
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>제어 로그 (최근 20개)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] overflow-y-auto border rounded-md p-2">
                <div className="space-y-2">
                  {controlLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-2 border rounded text-sm">
                      <div>
                        <span className="font-medium">{log.robot_id}</span>
                        <span className="mx-2">→</span>
                        <span className="font-mono">{log.command}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={log.status === 'success' ? 'default' : log.status === 'failed' ? 'destructive' : 'secondary'}>
                          {log.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.executed_at).toLocaleTimeString('ko-KR')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* WebSocket 탭 */}
        <TabsContent value="websocket" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">WebSocket 메시지 (최근 50개)</h2>
            <Button onClick={() => setWsMessages([])} variant="outline">
              지우기
            </Button>
          </div>

          <div className="h-[600px] overflow-y-auto border rounded-md p-4">
            <div className="space-y-2 font-mono text-xs">
              {wsMessages.map((msg, idx) => (
                <Card key={idx}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge>{msg.type}</Badge>
                      <span className="text-muted-foreground">
                        {'timestamp' in msg && msg.timestamp
                          ? new Date(msg.timestamp).toLocaleTimeString('ko-KR')
                          : ''}
                      </span>
                    </div>
                    <pre className="text-xs overflow-x-auto">
                      {JSON.stringify(msg, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
