import ScaleLayout from "@/shared/ui/scale-layout";
import { DashboardHeader } from "@/widgets/dashboard-header/ui/DashboardHeader";
import { SensorBoard } from "@/widgets/sensor-board/ui/SensorBoard";
import { CameraMonitor } from "@/widgets/camera-monitor/ui/CameraMonitor";
import { ControlStation } from "@/widgets/control-station/ui/ControlStation";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-black overflow-hidden">
      <ScaleLayout>
        <div className="w-[1920px] h-[1080px] bg-slate-100 flex flex-col overflow-hidden">
          {/* Header - Fixed Height */}
          <div className="flex-none h-[72px] z-20 relative">
            <DashboardHeader />
          </div>

          {/* Main Content Area 
              Total Height: 1080 - 72(Header) = 1008px available
              Padding: 24px top/bottom = 48px reduced -> 960px effective? No, p-6 is 24px all around.
          */}
          <div className="flex-1 p-6 flex flex-col gap-4 overflow-hidden">
            
            {/* Top Row: Sensors - Compact Height (Increased slightly to prevent overlap) */}
            <div className="flex-none h-[120px]">
              <SensorBoard />
            </div>

            {/* Middle Row: Camera & Map (Side by Side) 
                Target: Maximized visibility. 
                Height increased to 600px as per user request.
            */}
            <div className="flex-none h-[600px]">
               <CameraMonitor />
            </div>

            {/* Bottom Row: Control Station (Full Width)
                 Fills the remaining vertical space. 
                 approx 1008 - 48(pad) - 110(sense) - 520(cam) - 32(gaps) ≈ 298px remaining.
            */}
            <div className="flex-1 min-h-0">
              <ControlStation />
            </div>
          </div>
        </div>
      </ScaleLayout>
    </div>
  );
}
