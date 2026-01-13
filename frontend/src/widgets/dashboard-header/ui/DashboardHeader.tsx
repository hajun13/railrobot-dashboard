'use client';

import { useState } from 'react';
import { Bell, Wifi, Settings, HelpCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { SettingsModal } from "@/widgets/settings-modal/ui/SettingsModal";

export function DashboardHeader() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
          >
            <Bell className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
          >
            <Wifi className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="w-6 h-6" />
          </Button>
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
