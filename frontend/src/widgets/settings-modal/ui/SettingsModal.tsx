'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { Switch } from '@/shared/ui/switch';

type SensorRange = {
  min: string;
  max: string;
};

type SensorConfig = {
  normal: SensorRange;
  warning: SensorRange;
  critical: SensorRange;
};

type SensorSettings = {
  h2s: SensorConfig;
  co: SensorConfig;
  o2: SensorConfig;
  co2: SensorConfig;
  temperature: SensorConfig;
  humidity: SensorConfig;
};

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [scale, setScale] = useState(1);
  const [lidarCollisionPrevention, setLidarCollisionPrevention] = useState(false);
  const [sensorSettings, setSensorSettings] = useState<SensorSettings>({
    h2s: {
      normal: { min: '0', max: '9' },
      warning: { min: '10', max: '49' },
      critical: { min: '50', max: '1000' },
    },
    co: {
      normal: { min: '0', max: '29' },
      warning: { min: '30', max: '199' },
      critical: { min: '200', max: '1000' },
    },
    o2: {
      normal: { min: '19', max: '22' },
      warning: { min: '18', max: '23' },
      critical: { min: '0', max: '17' },
    },
    co2: {
      normal: { min: '0', max: '1.3' },
      warning: { min: '1.4', max: '1.4' },
      critical: { min: '1.5', max: '100' },
    },
    temperature: {
      normal: { min: '0', max: '10' },
      warning: { min: '11', max: '12' },
      critical: { min: '13', max: '1000' },
    },
    humidity: {
      normal: { min: '10', max: '79' },
      warning: { min: '80', max: '1000' },
      critical: { min: '0', max: '9' },
    },
  });

  const sensors = [
    { id: 'h2s', name: '황화수소', unit: 'ppm', note: '정상: 0ppm ~ 9ppm\n경고: 10ppm ~ 49ppm\n심각: 50ppm ~' },
    { id: 'co', name: '일산화탄소', unit: 'ppm', note: '정상: 0ppm ~ 29ppm\n경고: 30ppm ~ 199ppm\n심각: 200ppm ~' },
    { id: 'o2', name: '산소', unit: '%', note: '정상: 19% ~ 22%\n경고: 18%, 23%\n심각: 0% ~ 17%, 24% ~' },
    { id: 'co2', name: '이산화탄소', unit: '%', note: '정상: 0% ~ 1.3%\n경고: 1.4%\n심각: 1.5% ~' },
    { id: 'temperature', name: '온도', unit: '°C', note: '정상: 0℃ ~ 29℃\n경고: 30℃ ~ 39℃\n심각: 40℃ ~' },
    { id: 'humidity', name: '습도', unit: '%', note: '정상: 30% ~ 79%\n경고: 0% ~ 29%, 80% ~' },
  ];

  useEffect(() => {
    const handleResize = () => {
      // 1920px 기준 스케일 계산
      const newScale = window.innerWidth / 1920;
      setScale(newScale);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSave = () => {
    console.log('Sensor settings:', sensorSettings);
    console.log('Lidar collision prevention:', lidarCollisionPrevention);
    onOpenChange(false);
  };

  const updateSensorRange = (
    sensorId: keyof SensorSettings,
    level: keyof SensorConfig,
    type: 'min' | 'max',
    value: string
  ) => {
    setSensorSettings((prev) => ({
      ...prev,
      [sensorId]: {
        ...prev[sensorId],
        [level]: {
          ...prev[sensorId][level],
          [type]: value,
        },
      },
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* DialogContent에 스케일링 적용 - translate(-50%, -50%)를 포함하여 중앙 정렬 유지 */}
      <DialogContent 
        className="!max-w-none !w-auto !h-auto !p-0 border-0 bg-transparent shadow-none"
        style={{
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
          top: '50%',
          left: '50%',
          position: 'fixed'
        }}
      >
        {/* 실제 모달 컨텐츠 (1920px 기준 크기로 고정하지만 높이는 자동으로 조정) */}
        <div className="w-[1600px] h-auto min-h-[400px] bg-white rounded-none shadow-2xl flex flex-col overflow-hidden text-slate-900">
          
          {/* Header */}
          <div className="flex-none bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between z-10">
            <div>
              <DialogTitle className="text-2xl font-bold text-slate-800">센서 범위 설정</DialogTitle>
              <p className="text-base text-slate-500 mt-2">※ 양쪽, 끝고, 심각에 대한 범위를 설정합니다.</p>
              <p className="text-base text-slate-500">※ 해당 설정값이 너무 낮거나 너무 이상이 아닌 범위에서만 설정하세요</p>
            </div>
            <div className="flex items-center gap-8">
              {/* Lidar Toggle - Moved to Header */}
              <div className="flex items-center gap-4 bg-slate-50 px-5 py-2.5 rounded-lg border border-slate-200">
                <div className="text-right mr-2">
                    <span className="block text-sm font-bold text-slate-700">라이다 충돌방지</span>
                    <span className="block text-xs text-slate-500">자동 충돌 방지 기능 활성화</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`text-lg font-bold w-9 text-center ${lidarCollisionPrevention ? 'text-blue-600' : 'text-slate-600'}`}>
                      {lidarCollisionPrevention ? 'ON' : 'OFF'}
                    </span>
                    <Switch
                        className="scale-125 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-slate-300"
                        checked={lidarCollisionPrevention}
                        onCheckedChange={setLidarCollisionPrevention}
                    />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button 
                  onClick={handleSave}
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-sm px-8 h-12 text-lg font-medium"
                >
                  저장
                </Button>
                <button
                  onClick={() => onOpenChange(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-8 h-8" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 px-8 py-6 overflow-y-auto">

            {/* Sensor Settings Table */}
            <div className="border border-slate-200">
              {/* Table Header */}
              <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200">
                <div className="col-span-1 p-4 text-center text-sm font-bold text-slate-700 border-r border-slate-200 flex items-center justify-center bg-white">번호</div>
                <div className="col-span-1 p-4 text-center text-sm font-bold text-slate-700 border-r border-slate-200 flex items-center justify-center bg-white">센서</div>
                
                {/* Status Headers */}
                <div className="col-span-7 bg-white">
                  <div className="grid grid-cols-3 h-full">
                    <div className="bg-[#4dabf7] text-white py-3 text-center border-r border-slate-200 flex flex-col items-center justify-center gap-1">
                      <span className="text-base font-bold">양호</span>
                      <span className="text-xs font-normal opacity-90">00 이상 ~ 00 이하</span>
                    </div>
                    <div className="bg-[#ffc078] text-white py-3 text-center border-r border-slate-200 flex flex-col items-center justify-center gap-1">
                      <span className="text-base font-bold">경고</span>
                      <span className="text-xs font-normal opacity-90">00 이상 ~ 00 이하</span>
                    </div>
                    <div className="bg-[#ff6b6b] text-white py-3 text-center flex flex-col items-center justify-center gap-1">
                      <span className="text-base font-bold">심각</span>
                      <span className="text-xs font-normal opacity-90">00 이상 ~ 00 이하</span>
                    </div>
                  </div>
                </div>

                <div className="col-span-3 p-4 text-center text-sm font-bold text-slate-700 bg-white flex flex-col items-center justify-center border-l border-slate-200">
                  <span>비고</span>
                  <span className="text-xs font-normal mt-1 text-slate-500">(※ 밀폐공간 적정 수치)</span>
                </div>
              </div>

              {/* Table Body */}
              {sensors.map((sensor, index) => {
                const config = sensorSettings[sensor.id as keyof SensorSettings];
                return (
                  <div key={sensor.id} className="grid grid-cols-12 border-b border-slate-200 last:border-b-0 min-h-[80px]">
                    {/* Number */}
                    <div className="col-span-1 p-4 text-center text-base text-slate-600 border-r border-slate-200 flex items-center justify-center bg-white">
                      {index + 1}
                    </div>
                    
                    {/* Sensor Name */}
                    <div className="col-span-1 p-4 text-center text-base font-medium text-slate-700 border-r border-slate-200 flex items-center justify-center bg-white">
                      {sensor.name}
                    </div>
                    
                    {/* Range Inputs */}
                    <div className="col-span-7 bg-white">
                      <div className="grid grid-cols-3 h-full">
                        {/* Normal Range */}
                        <div className="px-4 border-r border-slate-200 flex items-center justify-center h-full">
                          <div className="flex items-center justify-center gap-4 w-full">
                            <input
                              type="text"
                              value={config.normal.min}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'normal', 'min', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                            <div className="text-slate-400 font-medium">~</div>
                            <input
                              type="text"
                              value={config.normal.max}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'normal', 'max', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                          </div>
                        </div>

                        {/* Warning Range */}
                        <div className="px-4 border-r border-slate-200 flex items-center justify-center h-full">
                          <div className="flex items-center justify-center gap-4 w-full">
                            <input
                              type="text"
                              value={config.warning.min}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'warning', 'min', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                            <div className="text-slate-400 font-medium">~</div>
                            <input
                              type="text"
                              value={config.warning.max}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'warning', 'max', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                          </div>
                        </div>

                        {/* Critical Range */}
                        <div className="px-4 flex items-center justify-center h-full">
                          <div className="flex items-center justify-center gap-4 w-full">
                            <input
                              type="text"
                              value={config.critical.min}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'critical', 'min', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-red-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                            <div className="text-slate-400 font-medium">~</div>
                            <input
                              type="text"
                              value={config.critical.max}
                              onChange={(e) => updateSensorRange(sensor.id as keyof SensorSettings, 'critical', 'max', e.target.value)}
                              className="w-24 h-10 border border-slate-300 rounded-md px-2 text-center text-lg focus:ring-2 focus:ring-red-500 outline-none bg-white font-medium text-slate-600 placeholder-slate-300"
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Note */}
                    <div className="col-span-3 p-4 text-xs text-slate-500 whitespace-pre-line flex items-center justify-start leading-relaxed bg-white border-l border-slate-200">
                      {sensor.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
