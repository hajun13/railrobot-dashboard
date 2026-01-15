'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { 
  Battery, Zap, MapPin, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Square, RotateCcw,
  AlertTriangle, FileText, CheckCircle, Bell, AlertOctagon
} from 'lucide-react';
import { useRobotData } from '@/shared/hooks/use-robot-data';
import { api } from '@/shared/services/api-client';
import type { Alarm, ControlLog } from '@/shared/types/api.types';
import { AlarmHistoryModal } from './AlarmHistoryModal';

export function ControlStation() {
  const [activeTab, setActiveTab] = useState<'alerts' | 'logs'>('alerts');
  const [speed, setSpeed] = useState('1.0');
  const [targetPosition, setTargetPosition] = useState('');
  const [controlLogs, setControlLogs] = useState<ControlLog[]>([]);
  const [selectedAlarmId, setSelectedAlarmId] = useState<number | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  
  const { robots, robotStatus, alarms, sendControlCommand, confirmAlarm, loading, error } = useRobotData();
  
  // 첫 번째 로봇 선택
  const currentRobot = robots[0];
  const currentRobotId = currentRobot?.id || 'ROBOT-001';
  const currentStatus = robotStatus[currentRobotId];
  
  // 미확인 알람 필터링
  const unconfirmedAlarms = useMemo(() => {
    return alarms.filter(alarm => !alarm.is_confirmed);
  }, [alarms]);
  
  // 제어 명령 전송 핸들러
  const handleControl = (command: string, value?: number) => {
    sendControlCommand(currentRobotId, command, value);
  };
  
  // 상태 표시 텍스트 변환
  const getStatusText = (status?: string) => {
    switch (status) {
      case 'idle': return '대기중';
      case 'moving': return '이동중';
      case 'working': return '작업중';
      case 'error': return '오류';
      case 'charging': return '충전중';
      default: return '알 수 없음';
    }
  };
  
  // 배터리 바 개수 계산
  const getBatteryBars = (level?: number) => {
    if (level === undefined || level === null) return 0;
    return Math.ceil((level / 100) * 5);
  };
  
  // 제어 로그 로드
  useEffect(() => {
    const loadControlLogs = async () => {
      try {
        const logs = await api.controls.getLatestControlLogs(currentRobotId, 20);
        setControlLogs(logs);
      } catch (error) {
        console.error('제어 로그 로드 실패:', error);
      }
    };
    
    loadControlLogs();
    
    // 10초마다 로그 새로고침
    const interval = setInterval(loadControlLogs, 10000);
    return () => clearInterval(interval);
  }, [currentRobotId]);
  
  // 로그 타입에 따른 배지 색상
  const getLogBadgeVariant = (status: string) => {
    switch (status) {
      case 'success': return 'default';
      case 'failed': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'outline';
    }
  };
  
  // 명령 타입 한글 변환
  const getCommandText = (command: string) => {
    switch (command) {
      case 'forward': return '전진';
      case 'backward': return '후진';
      case 'stop': return '정지';
      case 'return': return '복귀';
      case 'goto': return '위치 이동';
      default: return command;
    }
  };

  return (
    <div className="h-full flex flex-col pt-1 relative">
      <AlarmHistoryModal open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
      <div className="text-sm text-slate-500 font-bold mb-1 flex items-center gap-2 flex-none">
         <Zap className="w-4 h-4 text-orange-500" />
         ROBOT CONTROL & STATUS
      </div>
      
      {/* Changed to 4 Columns: Logs(2) + Status(1) + Control(1) = 50% : 50% split */}
      <div className="flex-1 grid grid-cols-4 gap-6 min-h-0">
        
        {/* Col 1-2: Alarm Monitor (50%) */}
        <div className="col-span-2 bg-[#cbd5e1] rounded-none p-2.5 flex gap-2.5 h-full items-stretch shadow-inner">
             
             {/* Left: Alarm Status Counts */}
             <div 
                onClick={() => setIsHistoryOpen(true)}
                className="bg-white rounded-none w-32 flex flex-col justify-center px-4 py-2 shrink-0 shadow-sm cursor-pointer hover:bg-slate-50 transition-colors group"
             >
                <div className="flex items-center gap-2 group-hover:scale-105 transition-transform">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 fill-yellow-100" />
                    <span className="text-sm font-bold text-slate-500">경고: <span className="text-slate-700 ml-1">{unconfirmedAlarms.filter(a => a.severity === 'medium' || a.severity === 'low' || a.severity === 'warning').length}</span></span>
                </div>
                <div className="w-full border-t-2 border-dashed border-slate-200 my-2"></div>
                <div className="flex items-center gap-2 group-hover:scale-105 transition-transform">
                    <AlertOctagon className="w-5 h-5 text-red-500 fill-red-100" />
                    <span className="text-sm font-bold text-slate-500">심각: <span className="text-slate-700 ml-1">{unconfirmedAlarms.filter(a => a.severity === 'critical' || a.severity === 'high').length}</span></span>
                </div>
             </div>

            {/* Center: Alarm List */}
             <div className="bg-white rounded-none flex-1 flex flex-col shadow-sm overflow-hidden relative min-h-0 border border-slate-200">
                {alarms.length > 0 ? (
                    <div className="absolute inset-0 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        {alarms.map((alarm) => (
                            <div 
                                key={alarm.id} 
                                onClick={() => setSelectedAlarmId(alarm.id)}
                                onDoubleClick={() => setIsHistoryOpen(true)}
                                className={`flex items-center text-xs p-2 border-b border-slate-100 last:border-0 transition-colors gap-3 cursor-pointer ${
                                    selectedAlarmId === alarm.id ? 'bg-blue-50 hover:bg-blue-50' : 'hover:bg-slate-50'
                                }`}
                            >
                                {/* Severity Dot & Text */}
                                <div className="flex items-center gap-1.5 w-14 shrink-0">
                                    <div className={`w-2 h-2 rounded-full ${
                                        alarm.severity === 'critical' || alarm.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                                    }`}></div>
                                    <span className={`font-bold ${
                                        alarm.severity === 'critical' || alarm.severity === 'high' ? 'text-red-500' : 'text-slate-600'
                                    }`}>
                                        {alarm.severity === 'critical' || alarm.severity === 'high' ? '심각' : '경고'}
                                    </span>
                                </div>

                                {/* Position */}
                                <div className="w-10 text-slate-500 font-mono text-center shrink-0">
                                    {alarm.position ? `${alarm.position.toFixed(0)}M` : '-'}
                                </div>

                                {/* Message */}
                                <div className="flex-1 text-slate-700 truncate font-medium" title={alarm.description || alarm.message}>
                                    {alarm.description || alarm.message}
                                </div>

                                {/* Time */}
                                <div className="text-slate-400 font-mono text-[10px] w-32 text-right shrink-0">
                                    {new Date(alarm.created_at).toLocaleString('ko-KR', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                        hour12: false
                                    }).replace(/\. /g, '-').replace('.', '')}
                                </div>

                                {/* Status Badge */}
                                <div className="w-12 text-right shrink-0">
                                    <span className={alarm.is_confirmed ? 'text-blue-500 font-bold text-[10px]' : 'text-red-500 font-bold text-[10px]'}>
                                        {alarm.is_confirmed ? '확인' : '미확인'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                   <div className="h-full flex items-center justify-center">
                       <span className="text-sm font-medium text-slate-400">
                           {loading ? '로딩중...' : error ? `오류: ${error}` : '최근 알람이 없습니다.'}
                       </span>
                   </div>
                )}
             </div>

             {/* Right: Confirm Button */}
             <Button 
                className={`h-full w-24 flex flex-col items-center justify-center gap-1.5 shadow-md transition-all rounded-none ${
                    alarms.length > 0
                    ? 'bg-[#4b5563] hover:bg-[#374151] text-white' 
                    : 'bg-[#4b5563] hover:bg-[#374151] text-white opacity-90'
                }`}
                disabled={alarms.length === 0}
                onClick={() => {
                    const targetId = selectedAlarmId || alarms[0]?.id;
                    if (targetId) {
                        // 선택된 알람이 이미 확인된 상태면 무시 or 재확인? (UI 피드백 없음, 그냥 호출)
                        confirmAlarm(targetId);
                        // 선택 상태 유지
                    }
                }}
             >
                <div className="relative">
                     {unconfirmedAlarms.length > 0 && <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span></span>}
                    <Bell className="w-7 h-7 text-yellow-400 fill-yellow-400/90" />
                </div>
                <span className="text-xs font-bold text-white tracking-wide">알람확인</span>
             </Button>
        </div>

        {/* Col 3: Robot Status (25%) */}
        <Card className="border-0 shadow-sm rounded-none bg-white flex flex-col overflow-hidden">
            <CardHeader className="py-1.5 px-4 border-b border-slate-100 bg-slate-50/50 flex-none">
                <div className="text-xs font-semibold text-slate-600">로봇 상태 대시보드</div>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col">
                <div className="flex flex-1 divide-x divide-slate-100 h-full">
                    
                    {/* Item 1: Status */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 p-2">
                        <span className="text-xs font-bold text-slate-500">로봇상태</span>
                        <span className={`text-2xl font-black tracking-tight shadow-blue-100 drop-shadow-sm ${
                            currentStatus?.status === 'error' ? 'text-red-600' :
                            currentStatus?.status === 'moving' ? 'text-green-600' :
                            currentStatus?.status === 'working' ? 'text-orange-600' :
                            'text-blue-600'
                        }`}>
                            {getStatusText(currentStatus?.status)}
                        </span>
                    </div>

                    {/* Item 2: Battery */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 p-2 min-w-[140px]">
                        <span className="text-xs font-bold text-slate-500">배터리</span>
                        <div className="flex flex-col items-center gap-1">
                            {/* Battery Graphic */}
                            <div className="w-16 h-7 border-[1.5px] border-slate-400 rounded-[2px] p-0.5 flex gap-[1px] relative bg-white">
                                {/* Tip */}
                                <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-0.5 h-2.5 bg-slate-400"></div>
                                {/* Bars */}
                                {[1, 2, 3, 4, 5].map((bar) => (
                                    <div 
                                        key={bar}
                                        className={`flex-1 rounded-[0.5px] ${
                                            bar <= getBatteryBars(currentStatus?.battery_level) 
                                                ? (currentStatus?.battery_level || 0) > 20 ? 'bg-blue-500' : 'bg-red-500'
                                                : 'bg-slate-200'
                                        }`}
                                    ></div>
                                ))}
                            </div>
                            <div className="flex items-center gap-1">
                                <Zap className="w-3 h-3 fill-yellow-400 text-yellow-500" />
                                <span className="text-xs font-bold text-slate-700">
                                    {currentStatus?.battery_level?.toFixed(0) || '0'}%
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Item 3: Location */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 p-2">
                         <span className="text-xs font-bold text-slate-500">위치</span>
                         <div className="text-center leading-none">
                            <span className="text-2xl font-black text-slate-800 tracking-tight block">
                                {currentStatus?.position?.toFixed(0) || '0'}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">/ 240 M</span>
                         </div>
                    </div>

                </div>
            </CardContent>
        </Card>

        {/* Col 4: Robot Control (25%) */}
        <Card className="border-0 shadow-sm rounded-none bg-white flex flex-col overflow-hidden">
                <CardHeader className="py-1.5 px-4 border-b border-slate-100 bg-slate-50/50 flex-none">
                <CardTitle className="text-xs font-semibold text-slate-600">로봇 제어</CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-0 flex-1 flex flex-col justify-start">
                <div className="flex gap-4 justify-center -mt-3" >
                    {/* Control Buttons Grid */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {/* Forward (Left Arrow) */}
                        <div className="flex flex-col items-center gap-0.5">
                            <span className="text-[10px] text-slate-500 font-medium">전진</span>
                            <Button 
                                variant="outline" 
                                className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm"
                                onClick={() => handleControl('forward', parseFloat(speed))}
                            >
                                <ArrowLeft className="w-5 h-5 text-slate-600" />
                            </Button>
                        </div>

                        {/* Backward (Right Arrow) */}
                        <div className="flex flex-col items-center gap-0.5">
                             <span className="text-[10px] text-slate-500 font-medium">후진</span>
                            <Button 
                                variant="outline" 
                                className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm"
                                onClick={() => handleControl('backward', parseFloat(speed))}
                            >
                                <ArrowRight className="w-5 h-5 text-slate-600" />
                            </Button>
                        </div>

                        {/* Stop (Square) */}
                        <div className="flex flex-col items-center gap-0.5">
                            <Button 
                                variant="destructive" 
                                className="w-20 h-10 rounded-sm bg-red-500 hover:bg-red-600 shadow-md p-0"
                                onClick={() => handleControl('stop')}
                            >
                                <Square className="w-4 h-4 fill-white" />
                            </Button>
                            <span className="text-[10px] text-slate-500 font-medium">정지</span>
                        </div>

                        {/* Return (Rotate) */}
                        <div className="flex flex-col items-center gap-0.5">
                            <Button 
                                variant="outline" 
                                className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm"
                                onClick={() => handleControl('return')}
                            >
                                <RotateCcw className="w-4 h-4 text-slate-600" />
                            </Button>
                            <span className="text-[10px] text-slate-500 font-medium">복귀</span>
                        </div>
                    </div>

                    <div className="w-[1px] bg-slate-200 h-2/3 mx-2 mt-6"></div>

                    {/* Settings */}
                    <div className="space-y-0 flex flex-col justify-center w-[140px]">
                        <div className="space-y-0.5">
                            <label className="text-[10px] font-semibold text-slate-500">속도 설정</label>
                            <select 
                                className="w-[130px] text-xs border border-slate-300 p-1 bg-slate-50 focus:ring-1 focus:ring-blue-500 outline-none font-mono text-slate-700 h-7"
                                value={speed}
                                onChange={(e) => setSpeed(e.target.value)}
                            >
                                <option value="0.5">0.5 m/s</option>
                                <option value="1.0">1.0 m/s</option>
                                <option value="1.5">1.5 m/s</option>
                            </select>
                        </div>
                        
                        <div className="space-y-0.5">
                            <label className="text-[10px] font-semibold text-slate-500">위치 이동</label>
                            <div className="flex">
                                <input 
                                    type="text" 
                                    className="w-[80px] border border-slate-300 border-r-0 p-1 text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none h-7" 
                                    placeholder="50"
                                    value={targetPosition}
                                    onChange={(e) => setTargetPosition(e.target.value)}
                                />
                                <div className="bg-slate-100 border border-slate-300 border-l-0 px-1 flex items-center text-[10px] text-slate-500 h-7">m</div>
                                <Button 
                                    className="rounded-none bg-blue-600 hover:bg-blue-700 ml-0.5 h-7 text-[10px] px-1.5"
                                    onClick={() => {
                                        const position = parseFloat(targetPosition);
                                        if (!isNaN(position)) {
                                            handleControl('goto', position);
                                        }
                                    }}
                                >
                                    이동
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
