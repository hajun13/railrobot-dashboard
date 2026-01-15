'use client';

import { Card, CardContent } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { Cloud, Wind, Droplets, Thermometer, Activity } from 'lucide-react';
import { useRobotData } from '@/shared/hooks/use-robot-data';
import { useMemo } from 'react';

export function SensorBoard() {
  const { sensorData, robots, isConnected } = useRobotData();

  // 첫 번째 로봇의 센서 데이터 사용 (또는 모든 로봇의 평균)
  const currentSensorData = useMemo(() => {
    const robotIds = Object.keys(sensorData);
    if (robotIds.length === 0) return null;
    
    // 첫 번째 로봇의 데이터 사용
    return sensorData[robotIds[0]];
  }, [sensorData]);

  // 센서 값에 따른 상태 판정
  const getSensorStatus = (type: string, value: number): string => {
    switch (type) {
      case 'h2s':
        if (value >= 50) return '심각';
        if (value >= 10) return '경고';
        return '양호';
      case 'co':
        if (value >= 200) return '심각';
        if (value >= 30) return '경고';
        return '양호';
      case 'o2':
        if (value < 18 || value > 23) return '심각';
        if (value < 19 || value > 23) return '경고';
        return '양호';
      case 'co2':
        if (value > 13) return '경고';
        return '양호';
      case 'temperature':
        if (value >= 40) return '심각';
        if (value >= 30) return '경고';
        return '양호';
      case 'humidity':
        if (value < 10 || value > 79) return '경고';
        return '양호';
      default:
        return '양호';
    }
  };

  const sensors = useMemo(() => [
    { 
      label: '황화수소(H₂S)', 
      value: currentSensorData?.h2s.toFixed(1) || '0.0', 
      unit: 'ppm', 
      status: currentSensorData ? getSensorStatus('h2s', currentSensorData.h2s) : '양호', 
      ranges: [{ label: '양호:0-9ppm', color: 'bg-blue-500' }, { label: '경고:10-49ppm', color: 'bg-orange-400' }, { label: '심각:50-1000ppm', color: 'bg-red-500' }],
      icon: Cloud,
      iconColor: 'text-cyan-500'
    },
    { 
      label: '일산화탄소(CO)', 
      value: currentSensorData?.co.toFixed(1) || '0.0', 
      unit: 'ppm', 
      status: currentSensorData ? getSensorStatus('co', currentSensorData.co) : '양호',
      ranges: [{ label: '양호:0-29ppm', color: 'bg-blue-500' }, { label: '경고:30-199ppm', color: 'bg-orange-400' }, { label: '심각:200-1000ppm', color: 'bg-red-500' }],
      icon: Wind,
      iconColor: 'text-blue-500'
    },
    { 
      label: '산소(O₂)', 
      value: currentSensorData?.o2.toFixed(1) || '21.3', 
      unit: '%', 
      status: currentSensorData ? getSensorStatus('o2', currentSensorData.o2) : '양호',
      ranges: [{ label: '양호:19-23%', color: 'bg-blue-500' }, { label: '경고:18%, 23%', color: 'bg-orange-400' }, { label: '심각:0-17%, 24-1000%', color: 'bg-red-500' }],
      icon: Activity,
      iconColor: 'text-blue-400'
    },
    { 
      label: '이산화탄소(CO₂)', 
      value: currentSensorData?.co2.toFixed(4) || '0.0492', 
      unit: '%', 
      status: currentSensorData ? getSensorStatus('co2', currentSensorData.co2) : '양호',
      ranges: [{ label: '양호:0-13%', color: 'bg-blue-500' }],
      icon: Cloud,
      iconColor: 'text-orange-400'
    },
    { 
      label: '온도(TEMP)', 
      value: currentSensorData?.temperature.toFixed(1) || '22.2', 
      unit: '℃', 
      status: currentSensorData ? getSensorStatus('temperature', currentSensorData.temperature) : '양호',
      ranges: [{ label: '양호:0-29℃', color: 'bg-blue-500' }, { label: '경고:30-39℃', color: 'bg-orange-400' }, { label: '심각:40-1000℃', color: 'bg-red-500' }],
      icon: Thermometer,
      iconColor: 'text-red-400'
    },
    { 
      label: '습도(HUMIDITY)', 
      value: currentSensorData?.humidity.toFixed(1) || '27.8', 
      unit: '%', 
      status: currentSensorData ? getSensorStatus('humidity', currentSensorData.humidity) : '양호',
      ranges: [{ label: '양호:10-79%', color: 'bg-blue-500' }],
      icon: Droplets,
      iconColor: 'text-cyan-400'
    }
  ], [currentSensorData]);

  return (
    <div className="grid grid-cols-6 gap-4 h-full">
      {sensors.map((sensor, i) => (
        <Card key={i} className="border-0 shadow-sm rounded-none bg-white h-full relative overflow-hidden">
          <CardContent className="p-2.5 h-full flex flex-col">
            {/* 1. Header Section (Label & Badge) - Fixed Height Alignment */}
            <div className="flex items-start justify-between h-8 mb-1">
              <div className="flex items-center gap-2">
                <sensor.icon className={`w-4 h-4 ${sensor.iconColor}`} />
                <span className="font-bold text-slate-700 text-xs whitespace-nowrap">{sensor.label}</span>
              </div>
              <Badge 
                variant="secondary" 
                className={`${
                  sensor.status === '심각' ? 'bg-red-500' :
                  sensor.status === '경고' ? 'bg-orange-400' :
                  'bg-blue-500'
                } text-white rounded-[2px] px-1.5 py-0 text-[10px] font-medium h-5 leading-none flex items-center`}
              >
                {sensor.status}
              </Badge>
            </div>
            
            {/* 2. Value Section - Fixed Position/Height */}
            <div className="mb-3 h-10 flex items-end">
              <span className="text-3xl font-black text-slate-800 tracking-tighter leading-none">{sensor.value}</span>
              <span className="text-slate-500 ml-1 text-xs font-bold mb-1">{sensor.unit}</span>
            </div>

            {/* 3. Range Info - Fills remaining space, Top aligned */}
            <div className="flex-1">
                <div className="space-y-0.5">
                {sensor.ranges.map((range, j) => (
                    <div key={j} className="flex items-center gap-1.5 text-[9px] text-slate-500 font-medium leading-tight">
                        <div className={`w-1.5 h-1.5 rounded-[1px] ${range.color}`}></div>
                        <span>{range.label}</span>
                    </div>
                ))}
                </div>
            </div>

            {/* 연결 상태 표시 */}
            {!isConnected && (
              <div className="absolute top-1 right-1">
                <div className="w-2 h-2 rounded-full bg-gray-400" title="연결 끊김" />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

