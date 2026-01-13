import { Card, CardContent } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { Cloud, Wind, Droplets, Thermometer, Activity } from 'lucide-react';

export function SensorBoard() {
  const sensors = [
    { 
      label: '황화수소(H₂S)', 
      value: '0.0', 
      unit: 'ppm', 
      status: '양호', 
      ranges: [{ label: '양호:0-9ppm', color: 'bg-blue-500' }, { label: '경고:10-49ppm', color: 'bg-orange-400' }, { label: '심각:50-1000ppm', color: 'bg-red-500' }],
      icon: Cloud,
      iconColor: 'text-cyan-500'
    },
    { 
      label: '일산화탄소(CO)', 
      value: '0.0', 
      unit: 'ppm', 
      status: '양호',
      ranges: [{ label: '양호:0-29ppm', color: 'bg-blue-500' }, { label: '경고:30-199ppm', color: 'bg-orange-400' }, { label: '심각:200-1000ppm', color: 'bg-red-500' }],
      icon: Wind,
      iconColor: 'text-blue-500'
    },
    { 
      label: '산소(O₂)', 
      value: '21.3', 
      unit: '%', 
      status: '양호',
      ranges: [{ label: '양호:19-23%', color: 'bg-blue-500' }, { label: '경고:18%, 23%', color: 'bg-orange-400' }, { label: '심각:0-17%, 24-1000%', color: 'bg-red-500' }],
      icon: Activity,
      iconColor: 'text-blue-400'
    },
    { 
      label: '이산화탄소(CO₂)', 
      value: '0.0492', 
      unit: '%', 
      status: '양호',
      ranges: [{ label: '양호:0-13%', color: 'bg-blue-500' }],
      icon: Cloud,
      iconColor: 'text-orange-400'
    },
    { 
      label: '온도(TEMP)', 
      value: '22.2', 
      unit: '℃', 
      status: '양호',
      ranges: [{ label: '양호:0-29℃', color: 'bg-blue-500' }, { label: '경고:30-39℃', color: 'bg-orange-400' }, { label: '심각:40-1000℃', color: 'bg-red-500' }],
      icon: Thermometer,
      iconColor: 'text-red-400'
    },
    { 
      label: '습도(HUMIDITY)', 
      value: '27.8', 
      unit: '%', 
      status: '양호',
      ranges: [{ label: '양호:10-79%', color: 'bg-blue-500' }],
      icon: Droplets,
      iconColor: 'text-cyan-400'
    }
  ];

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
              <Badge variant="secondary" className="bg-blue-500 text-white rounded-[2px] px-1.5 py-0 text-[10px] font-medium h-5 leading-none flex items-center">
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
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
