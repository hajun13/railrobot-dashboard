'use client';

import { useState, useMemo } from 'react';
import { Bell, Wifi, WifiOff, Settings, HelpCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { SettingsModal } from "@/widgets/settings-modal/ui/SettingsModal";
import { useRobotData } from '@/shared/hooks/use-robot-data';

export function DashboardHeader() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isConnected, alarms } = useRobotData();

  // 미확인 알람 수 계산
  const unconfirmedCount = useMemo(() => {
    return alarms.filter(alarm => !alarm.is_confirmed).length;
  }, [alarms]);

  return (
    <>
      <div className="bg-[#2d3748] border-b-2 border-slate-700 px-6 py-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div className="text-[#ff6b6b] text-3xl"></div>
          <h1 className="text-2xl font-bold tracking-tight">
            탄천 레일로봇 관제 시스템
          </h1>
        </div>

        <div className="flex items-center gap-6">
          {/* 알람 버튼 - 미확인 알람 수 표시 */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10 relative"
          >
            <Bell className="w-6 h-6" />
            {unconfirmedCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center p-0 text-xs rounded-full"
              >
                {unconfirmedCount > 99 ? '99+' : unconfirmedCount}
              </Badge>
            )}
          </Button>

          {/* WebSocket 연결 상태 버튼 */}
          <Button
            variant="ghost"
            size="icon"
            className={`${
              isConnected 
                ? 'text-green-400 hover:bg-green-400/10' 
                : 'text-red-400 hover:bg-red-400/10'
            }`}
            title={isConnected ? '연결됨' : '연결 끊김'}
          >
            {isConnected ? (
              <Wifi className="w-6 h-6" />
            ) : (
              <WifiOff className="w-6 h-6" />
            )}
          </Button>

          {/* 설정 버튼 */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="w-6 h-6" />
          </Button>

          {/* 도움말 버튼 */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
          >
            <HelpCircle className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <SettingsModal open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </>
  );
}

