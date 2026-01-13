'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { 
  Battery, Zap, MapPin, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Square, RotateCcw,
  AlertTriangle, FileText, CheckCircle
} from 'lucide-react';

export function ControlStation() {
  const [activeTab, setActiveTab] = useState<'alerts' | 'logs'>('alerts');
  const [speed, setSpeed] = useState('1.0');

  return (
    <div className="h-full flex flex-col pt-1">
      <div className="text-sm text-slate-500 font-bold mb-1 flex items-center gap-2 flex-none">
         <Zap className="w-4 h-4 text-orange-500" />
         ROBOT CONTROL & STATUS
      </div>
      
      {/* Changed to 4 Columns: Logs(2) + Status(1) + Control(1) = 50% : 50% split */}
      <div className="flex-1 grid grid-cols-4 gap-6 min-h-0">
        
        {/* Col 1-2: Logs & Alerts (50%) - MOVED TO FIRST POSITION */}
        <Card className="border-0 shadow-sm rounded-none bg-white flex flex-col overflow-hidden col-span-2">
            <div className="flex items-center border-b border-slate-200 flex-none">
                <button 
                    onClick={() => setActiveTab('alerts')}
                    className={`flex-1 py-1.5 text-xs font-bold border-b-2 transition-colors ${activeTab === 'alerts' ? 'border-red-500 text-red-600 bg-red-50/50' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                >
                    <div className="flex items-center justify-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        ALERTS (2)
                    </div>
                </button>
                <button 
                    onClick={() => setActiveTab('logs')}
                    className={`flex-1 py-1.5 text-xs font-bold border-b-2 transition-colors ${activeTab === 'logs' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
                >
                        <div className="flex items-center justify-center gap-1">
                        <FileText className="w-3 h-3" />
                        LOGS
                    </div>
                </button>
            </div>
            
            <CardContent className="p-0 flex-2 bg-slate-50 overflow-y-auto">
                {activeTab === 'alerts' ? (
                    <div className="divide-y divide-slate-200">
                        {[1, 2, 3].map((_, i) => (
                            <div key={i} className="p-1.5 hover:bg-white transition-colors bg-red-50/30 border-l-4 border-red-500">
                                <div className="flex items-start justify-between mb-0.5">
                                    <Badge variant="destructive" className="rounded-none text-[8px] px-1 py-0 h-3">WARNING</Badge>
                                    <span className="text-[8px] text-slate-400 font-mono">14:20:30</span>
                                </div>
                                <div className="text-[10px] text-slate-700 font-medium truncate">
                                    화학물질(H2S) 농도 경고 수치 감지
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                        <div className="divide-y divide-slate-200">
                        {[1, 2, 3, 4, 5, 6].map((_, i) => (
                            <div key={i} className="p-1.5 hover:bg-white transition-colors border-l-4 border-slate-300">
                                <div className="flex items-start justify-between mb-0.5">
                                    <Badge variant="outline" className="rounded-none text-[8px] px-1 py-0 h-3 text-slate-500">INFO</Badge>
                                    <span className="text-[8px] text-slate-400 font-mono">14:15:00</span>
                                </div>
                                <div className="text-[10px] text-slate-600 truncate">
                                    시스템 정기 점검 완료
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>

            <div className="p-1.5 border-t border-slate-200 bg-white flex-none">
                <Button className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-none h-6 text-[10px] font-bold shadow-sm">
                    <CheckCircle className="w-2.5 h-2.5 mr-1.5" />
                    {activeTab === 'alerts' ? '확인 (ACK)' : '전체 보기'}
                </Button>
            </div>
        </Card>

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
                        <span className="text-2xl font-black text-blue-600 tracking-tight shadow-blue-100 drop-shadow-sm">충전중</span>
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
                                <div className="flex-1 bg-blue-500 rounded-[0.5px]"></div>
                                <div className="flex-1 bg-blue-500 rounded-[0.5px]"></div>
                                <div className="flex-1 bg-blue-500 rounded-[0.5px]"></div>
                                <div className="flex-1 bg-blue-500 rounded-[0.5px]"></div>
                                <div className="flex-1 bg-blue-500 rounded-[0.5px]"></div>
                            </div>
                            <div className="flex items-center gap-1">
                                <Zap className="w-3 h-3 fill-yellow-400 text-yellow-500" />
                                <span className="text-xs font-bold text-slate-700">100%</span>
                            </div>
                        </div>
                    </div>

                    {/* Item 3: Location */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 p-2">
                         <span className="text-xs font-bold text-slate-500">위치</span>
                         <div className="text-center leading-none">
                            <span className="text-2xl font-black text-slate-800 tracking-tight block">0</span>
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
                            <Button variant="outline" className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm">
                                <ArrowLeft className="w-5 h-5 text-slate-600" />
                            </Button>
                        </div>

                        {/* Backward (Right Arrow) */}
                        <div className="flex flex-col items-center gap-0.5">
                             <span className="text-[10px] text-slate-500 font-medium">후진</span>
                            <Button variant="outline" className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm">
                                <ArrowRight className="w-5 h-5 text-slate-600" />
                            </Button>
                        </div>

                        {/* Stop (Square) */}
                        <div className="flex flex-col items-center gap-0.5">
                            <Button variant="destructive" className="w-20 h-10 rounded-sm bg-red-500 hover:bg-red-600 shadow-md p-0">
                                <Square className="w-4 h-4 fill-white" />
                            </Button>
                            <span className="text-[10px] text-slate-500 font-medium">정지</span>
                        </div>

                        {/* Return (Rotate) */}
                        <div className="flex flex-col items-center gap-0.5">
                            <Button variant="outline" className="w-20 h-10 rounded-sm border-slate-300 hover:bg-slate-100 hover:border-blue-400 p-0 shadow-sm">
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
                                />
                                <div className="bg-slate-100 border border-slate-300 border-l-0 px-1 flex items-center text-[10px] text-slate-500 h-7">m</div>
                                <Button className="rounded-none bg-blue-600 hover:bg-blue-700 ml-0.5 h-7 text-[10px] px-1.5">이동</Button>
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
