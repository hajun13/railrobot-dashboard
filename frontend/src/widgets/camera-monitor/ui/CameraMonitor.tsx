'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Video, Map as MapIcon, Maximize2 } from 'lucide-react';

export function CameraMonitor() {
  const [activeCamera, setActiveCamera] = useState<'normal' | 'thermal'>('normal');

  return (
    <div className="h-full flex flex-col pt-2">
      <div className="text-sm text-slate-500 font-bold mb-2 flex items-center gap-2 flex-none">
        <Video className="w-4 h-4" />
        LIVE MONITORING & POSITION
      </div>
      
      {/* Changed to Columns for Horizontal Layout */}
      <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
        
        {/* Camera Feed Section */}
        <Card className="border-0 shadow-sm rounded-none bg-white flex flex-col overflow-hidden">
          <CardContent className="p-4 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-4 flex-none">
               <div className="flex gap-2">
                  <Button 
                    variant={activeCamera === 'normal' ? "default" : "outline"}
                    className={`rounded-none h-8 text-xs ${activeCamera === 'normal' ? 'bg-blue-600 hover:bg-blue-700' : 'text-slate-500'}`}
                    onClick={() => setActiveCamera('normal')}
                  >
                    일반 카메라
                  </Button>
                  <Button 
                    variant={activeCamera === 'thermal' ? "default" : "outline"}
                    className={`rounded-none h-8 text-xs ${activeCamera === 'thermal' ? 'bg-blue-600 hover:bg-blue-700' : 'text-slate-500'}`}
                    onClick={() => setActiveCamera('thermal')}
                  >
                    열화상 카메라
                  </Button>
               </div>
               <div className="flex items-center gap-2">
                  <Badge variant="destructive" className="animate-pulse rounded-none px-2">● REC</Badge>
                  <Badge variant="outline" className="rounded-none text-slate-500 border-slate-300">1920x1080</Badge>
               </div>
            </div>

            {/* Video Placeholder */}
            <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden group w-full">
              {/* Grid Overlay */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" 
                   style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
              </div>
              
              {activeCamera === 'normal' ? (
                 <div className="text-center">
                    <div className="text-6xl mb-2 opacity-50">📹</div>
                    <div className="text-gray-400 font-mono text-sm">CAM_01_MAIN_HALL</div>
                 </div>
              ) : (
                <div className="text-center relative z-10">
                    <div className="text-6xl mb-2 opacity-80 text-orange-500">🌡️</div>
                    <div className="text-orange-400 font-mono text-sm">THERMAL_SENSING_ON</div>
                 </div>
              )}
              
              {/* Thermal Overlay Gradient (if thermal) */}
              {activeCamera === 'thermal' && (
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/30 via-purple-900/30 to-orange-500/30 mix-blend-overlay"></div>
              )}

              {/* Timestamp Overlay */}
              <div className="absolute bottom-2 right-2 font-mono text-xs text-green-400 bg-black/50 px-2 py-1">
                2026-01-02 14:24:32
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Viewer Section */}
        <Card className="border-0 shadow-sm rounded-none bg-[#1e293b] text-white overflow-hidden relative flex flex-col">
           {/* Blueprint Pattern Background */}
           <div className="absolute inset-0 opacity-10 pointer-events-none" 
                style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
           </div>

           <CardContent className="p-0 h-full relative flex-1">
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/40 px-3 py-1 backdrop-blur-sm border border-slate-600">
                <MapIcon className="w-4 h-4 text-orange-400" />
                <span className="text-sm font-mono text-slate-200">FLOOR_PLAN_LEVEL_1</span>
              </div>

              {/* Map Layout Simulation */}
              <div className="w-full h-full p-8 flex items-center justify-center">
                  <div className="w-full h-full border-2 border-slate-600 relative">
                      {/* Random Walls/Zones */}
                      <div className="absolute top-0 left-[20%] w-[1px] h-full bg-slate-600"></div>
                      <div className="absolute top-0 right-[20%] w-[1px] h-full bg-slate-600"></div>
                      <div className="absolute top-[30%] left-0 w-full h-[1px] bg-slate-600"></div>
                      
                      {/* Charging Station */}
                      <div className="absolute bottom-4 left-4 w-12 h-12 border border-green-500 bg-green-500/10 flex items-center justify-center">
                          <span className="text-[10px] text-green-400">CHG</span>
                      </div>

                      {/* Robot Icon - Positioned */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 animate-pulse">
                          <div className="w-8 h-8 rounded-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] border-2 border-white flex items-center justify-center text-[10px]">
                            R1
                          </div>
                      </div>
                      
                      {/* Path Line */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        <path d="M 100 300 L 300 150 L 500 150" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" fill="none" />
                      </svg>
                  </div>
              </div>
              
              <div className="absolute bottom-4 right-4 z-10">
                <Button size="icon" variant="secondary" className="bg-slate-700 hover:bg-slate-600 text-white rounded-none w-8 h-8">
                    <Maximize2 className="w-4 h-4" />
                </Button>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
