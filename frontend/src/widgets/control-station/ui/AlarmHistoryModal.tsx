'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, FileSpreadsheet, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { api } from '@/shared/services/api-client';
import { Alarm } from '@/shared/types/api.types';

// [USER CUSTOMIZATION GUIDE]
// 아래의 설정을 변경하면 헤더와 본문의 열 너비가 동시에 변경됩니다.
// 순서대로: 체크박스, 센서구분, 위치, 알람등급, 내용, 발생일시, 확인여부, 확인일시
const GRID_LAYOUT = "grid-cols-[100px_150px_150px_150px_350px_240px_150px_220px]";

interface AlarmHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SENSOR_NAMES: Record<string, string> = {
  h2s: '황화수소',
  co: '일산화탄소',
  o2: '산소',
  co2: '이산화탄소',
  temperature: '온도',
  humidity: '습도',
  fire: '화재',
  helmet: '안전모',
  led: 'LED'
};

export function AlarmHistoryModal({ open, onOpenChange }: AlarmHistoryModalProps) {
  const [scale, setScale] = useState(1);
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch alarms when modal opens
  useEffect(() => {
    if (open) {
      loadAlarms();
      // Handle resize for scaling
      const handleResize = () => {
        const newScale = window.innerWidth / 1920;
        setScale(newScale);
      };
      handleResize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [open]);

  const loadAlarms = async () => {
    try {
      setLoading(true);
      // Fetch large page size to get "history"
      const data = await api.alarms.getAlarms({ page: 1, page_size: 1000 });
      setAlarms(data); 
      setSelectedIds([]);
    } catch (error) {
      console.error('Failed to load alarms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    console.log('[DEBUG] handleDelete called', selectedIds);
    if (selectedIds.length === 0) return;
    
    if (!window.confirm(`${selectedIds.length}개의 알람을 삭제하시겠습니까?`)) {
      console.log('[DEBUG] Delete cancelled by user');
      return;
    }

    try {
      console.log('[DEBUG] Calling api.alarms.deleteAlarms');
      await api.alarms.deleteAlarms(selectedIds);
      console.log('[DEBUG] Delete API success, reloading alarms');
      await loadAlarms();
      console.log('[DEBUG] Alarms reloaded');
      window.alert(`${selectedIds.length}개의 알람이 삭제되었습니다.`);
    } catch (error) {
      console.error('[DEBUG] Failed to delete alarms:', error);
      window.alert(`삭제 중 오류가 발생했습니다: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handleClearAll = async () => {
    console.log('[DEBUG] handleClearAll called');
    if (!window.confirm('모든 알람 기록을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return;

    try {
      await api.alarms.clearAlarms();
      await loadAlarms();
      window.alert('모든 알람이 삭제되었습니다.');
    } catch (error) {
      console.error('Failed to clear alarms:', error);
      window.alert('초기화 중 오류가 발생했습니다.');
    }
  };

  const handleExportExcel = () => {
    console.log('[DEBUG] handleExportExcel called');
    try {
      if (alarms.length === 0) {
        window.alert('내보낼 데이터가 없습니다.');
        return;
      }

      console.log('[DEBUG] Preparing excel data');
      // 데이터 매핑
      const excelData = alarms.map(alarm => ({
        '센서 구분': SENSOR_NAMES[alarm.alarm_type] || alarm.alarm_type,
        '위치': alarm.position ? `${Math.floor(alarm.position)}M` : '-',
        '알람 등급': alarm.severity === 'critical' || alarm.severity === 'high' ? '심각' : '경고',
        '내용': alarm.description || alarm.message || '',
        '발생 일시': new Date(alarm.created_at).toLocaleString('ko-KR'),
        '확인 여부': alarm.is_confirmed ? '확인' : '미확인',
        '확인 일시': alarm.confirmed_at ? new Date(alarm.confirmed_at).toLocaleString('ko-KR') : '-'
      }));

      console.log('[DEBUG] Creating workbook');
      // 워크북 생성
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // 열 너비 설정
      ws['!cols'] = [
        { wch: 15 }, // 센서 구분
        { wch: 10 }, // 위치
        { wch: 10 }, // 알람 등급
        { wch: 50 }, // 내용
        { wch: 25 }, // 발생 일시
        { wch: 10 }, // 확인 여부
        { wch: 25 }  // 확인 일시
      ];

      XLSX.utils.book_append_sheet(wb, ws, "알람 이력");

      console.log('[DEBUG] Writing workbook file');
      // 브라우저 호환성을 위한 Blob 방식 다운로드
      // type: 'binary'가 더 안정적일 수 있음
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/octet-stream' });
      
      console.log('[DEBUG] Creating download link');
      // 다운로드 링크 생성 및 트리거
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `알람_이력_${new Date().toISOString().slice(0,10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      
      // 정리
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('[DEBUG] Download triggered');
      // alert는 다운로드 시작 후에 뜨도록
      setTimeout(() => window.alert('엑셀 파일이 다운로드되었습니다.'), 100);
    } catch (error) {
      console.error('[DEBUG] Excel export failed:', error);
      window.alert(`엑셀 다운로드 중 오류가 발생했습니다: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(alarms.map(a => a.id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelect = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(pid => pid !== id));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
        <div className="w-[1600px] h-[800px] bg-white rounded-none shadow-2xl flex flex-col overflow-hidden text-slate-900">
          
          {/* Header */}
          <div className="flex-none bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between z-10">
            <DialogTitle className="text-2xl font-bold text-slate-800">
              전체 알람현황 <span className="text-sm text-green-600 font-normal">(Ver 2.0)</span>
            </DialogTitle>
            <button
              onClick={() => onOpenChange(false)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 px-8 py-6 overflow-hidden flex flex-col">
            
            {/* Table */}
            <div className="flex-1 border border-slate-200 bg-white flex flex-col overflow-hidden relative">
                <div className="flex-1 overflow-y-auto relative">

                    {/* Table Header - Sticky */}
                    <div className={`sticky top-0 z-10 grid ${GRID_LAYOUT} bg-slate-50 border-b border-slate-200 font-bold text-sm text-slate-600 h-10 shrink-0 shadow-sm`}>
                        <div className="flex items-center justify-center border-r border-slate-200">
                            <Checkbox 
                                checked={selectedIds.length === alarms.length && alarms.length > 0}
                                onCheckedChange={toggleSelectAll}
                            />
                        </div>
                        <div className="flex items-center justify-center border-r border-slate-200">센서 구분</div>
                        <div className="flex items-center justify-center border-r border-slate-200">위치</div>
                        <div className="flex items-center justify-center border-r border-slate-200">알람</div>
                        <div className="flex items-center justify-center border-r border-slate-200 px-4">내용</div>
                        <div className="flex items-center justify-center border-r border-slate-200">일시</div>
                        <div className="flex items-center justify-center border-r border-slate-200">확인여부</div>
                        <div className="flex items-center justify-center">확인일시</div>
                    </div>

                    {/* Table Body */}
                    {loading ? (
                        <div className="flex items-center justify-center h-[500px] text-slate-400">Loading...</div>
                    ) : alarms.length === 0 ? (
                        <div className="flex items-center justify-center h-[500px] text-slate-400">데이터가 없습니다.</div>
                    ) : (
                        alarms.map((alarm) => (
                            <div key={alarm.id} className={`grid ${GRID_LAYOUT} border-b border-slate-100 hover:bg-slate-50 text-sm text-slate-700 min-h-[40px]`}>
                                <div className="flex items-center justify-center border-r border-slate-100">
                                    <Checkbox 
                                        checked={selectedIds.includes(alarm.id)}
                                        onCheckedChange={(checked) => toggleSelect(alarm.id, checked as boolean)}
                                    />
                                </div>
                                <div className="flex items-center justify-center border-r border-slate-100 font-medium">
                                    {SENSOR_NAMES[alarm.alarm_type] || alarm.alarm_type}
                                </div>
                                <div className="flex items-center justify-center border-r border-slate-100 font-mono text-slate-500">
                                    {alarm.position ? `${Math.floor(alarm.position)}M` : '-'}
                                </div>
                                <div className="flex items-center justify-center border-r border-slate-100 gap-2">
                                    <div className={`w-2 h-2 rounded-full ${
                                        alarm.severity === 'critical' || alarm.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                                    }`}></div>
                                    <span className={alarm.severity === 'critical' || alarm.severity === 'high' ? 'text-red-500 font-bold' : 'text-slate-600 font-bold'}>
                                        {alarm.severity === 'critical' || alarm.severity === 'high' ? '심각' : '경고'}
                                    </span>
                                </div>
                                <div className="flex items-center px-4 border-r border-slate-100 truncate" title={alarm.description || alarm.message}>
                                    {alarm.description || alarm.message}
                                </div>
                                <div className="flex items-center justify-center border-r border-slate-100 font-mono text-xs">
                                    {new Date(alarm.created_at).toLocaleString('ko-KR')}
                                </div>
                                <div className="flex items-center justify-center border-r border-slate-100">
                                    <span className={alarm.is_confirmed ? 'text-blue-500 font-bold' : 'text-red-500 font-bold'}>
                                        {alarm.is_confirmed ? '확인' : '미확인'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-center font-mono text-xs text-slate-400">
                                    {alarm.confirmed_at ? new Date(alarm.confirmed_at).toLocaleString('ko-KR') : '-'}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex-none mt-6 flex gap-3">
                <Button 
                    onClick={handleExportExcel}
                    className="bg-green-600 hover:bg-green-700 text-white gap-2 px-6 h-10 font-bold rounded-sm"
                >
                    <FileSpreadsheet className="w-4 h-4" />
                    XLS 엑셀 다운로드
                </Button>
                <Button 
                    onClick={handleClearAll}
                    className="bg-slate-700 hover:bg-slate-800 text-white px-6 h-10 font-bold rounded-sm ml-auto"
                >
                    전체삭제
                </Button>
                <Button 
                    onClick={handleDelete}
                    disabled={selectedIds.length === 0}
                    className="bg-[#fa5252] hover:bg-red-600 text-white px-6 h-10 font-bold rounded-sm"
                >
                    삭제
                </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
