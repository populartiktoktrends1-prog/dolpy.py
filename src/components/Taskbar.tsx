import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Shield, Wifi, ChevronUp } from 'lucide-react';
import { WindowState, XpTheme, AppId } from '../types';
import { playSound } from '../utils/audio';

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: string | null;
  theme: XpTheme;
  startMenuOpen: boolean;
  onToggleStartMenu: () => void;
  onSelectWindow: (id: string) => void;
  onOpenApp: (appId: AppId) => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  theme,
  startMenuOpen,
  onToggleStartMenu,
  onSelectWindow,
  onOpenApp
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [showVolumePopup, setShowVolumePopup] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(
        d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getTaskbarBg = () => {
    switch (theme) {
      case 'royale-noir':
        return 'bg-gradient-to-t from-[#111111] via-[#222222] to-[#333333] border-t border-[#444]';
      case 'olive-green':
        return 'bg-gradient-to-t from-[#4D652B] via-[#65823D] to-[#7E9F4E] border-t border-[#8FA8E0]';
      case 'metallic-silver':
        return 'bg-gradient-to-t from-[#7E889B] via-[#9AA4B8] to-[#B4C0D4] border-t border-[#C0C8D8]';
      case 'luna-blue':
      default:
        return 'bg-gradient-to-t from-[#1941A5] via-[#245EDB] to-[#3B7BF6] border-t border-[#4B8CF7]';
    }
  };

  return (
    <div
      id="xp-taskbar"
      className={`fixed bottom-0 left-0 right-0 h-[36px] ${getTaskbarBg()} z-40 flex items-center justify-between select-none shadow-lg px-0.5`}
    >
      {/* Left side: Start button & Quick Launch */}
      <div className="flex items-center gap-1.5 h-full">
        {/* Iconic Green Start Button */}
        <button
          id="btn-xp-start"
          onClick={() => {
            playSound('click');
            onToggleStartMenu();
          }}
          className={`h-[34px] px-3.5 rounded-r-[14px] bg-gradient-to-b ${
            startMenuOpen
              ? 'from-[#2B6F2E] via-[#388E3C] to-[#1E5621] shadow-inner text-green-100'
              : 'from-[#388E3C] via-[#4CAF50] to-[#2E7D32] hover:from-[#43A047] hover:to-[#388E3C] text-white'
          } flex items-center gap-2 border-t border-r border-[#81C784] shadow-md cursor-pointer font-bold italic text-[14px] tracking-wider drop-shadow-sm`}
        >
          {/* Windows 4-Color Flag */}
          <div className="grid grid-cols-2 gap-[1.5px] w-3.5 h-3.5 rotate-[-5deg] shrink-0">
            <div className="bg-[#FF4B2B] rounded-tl-[2px]" />
            <div className="bg-[#4CAF50] rounded-tr-[2px]" />
            <div className="bg-[#0055EA] rounded-bl-[2px]" />
            <div className="bg-[#FFBF00] rounded-br-[2px]" />
          </div>
          <span className="font-sans not-italic font-black text-[13px] text-shadow">
            start
          </span>
        </button>

        {/* Quick Launch Icons */}
        <div className="flex items-center gap-1 pl-1 border-l border-white/20 h-5">
          <button
            onClick={() => onOpenApp('qemu-launcher')}
            className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
            title="Windows XP QEMU Emulator Launcher"
          >
            <span className="text-[14px]">🖥️</span>
          </button>
          <button
            onClick={() => onOpenApp('download-hub')}
            className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
            title="Download Launcher Scripts & Tools"
          >
            <span className="text-[14px]">📥</span>
          </button>
          <button
            onClick={() => onOpenApp('ie6')}
            className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
            title="Internet Explorer 6"
          >
            <span className="text-[14px]">🌐</span>
          </button>
          <button
            onClick={() => onOpenApp('cmd')}
            className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
            title="Command Prompt (cmd.exe)"
          >
            <span className="text-[14px]">📟</span>
          </button>
        </div>
      </div>

      {/* Middle: Active Running Windows Tasks */}
      <div className="flex-1 flex items-center gap-1 px-2 overflow-x-auto h-full scrollbar-none">
        {windows.map((win) => {
          const isCurrent = win.id === activeWindowId && !win.isMinimized;
          return (
            <button
              key={win.id}
              onClick={() => onSelectWindow(win.id)}
              className={`h-[28px] max-w-[170px] flex-1 px-2.5 rounded-[3px] flex items-center gap-1.5 text-white text-[11px] font-sans truncate transition-colors cursor-pointer border ${
                isCurrent
                  ? 'bg-gradient-to-b from-[#193F8A] to-[#122E68] border-[#0E2350] shadow-inner font-bold'
                  : 'bg-gradient-to-b from-[#3C7FFB] to-[#2563EB] hover:from-[#508DFD] hover:to-[#3B7BF6] border-[#1D4ED8] shadow-xs'
              }`}
            >
              <span className="text-[12px] shrink-0">{win.icon}</span>
              <span className="truncate">{win.title}</span>
            </button>
          );
        })}
      </div>

      {/* Right side: System Notification Tray */}
      <div className="relative h-full flex items-center gap-2 px-3 bg-gradient-to-b from-[#0F387A] to-[#134494] border-l border-[#0B2A5E] text-white text-[11px] font-sans shadow-inner">
        {/* Security Shield */}
        <span className="text-[13px]" title="Security Center: Protected">🛡️</span>

        {/* Network Icon */}
        <Wifi className="w-3.5 h-3.5 text-blue-200" title="Local Area Connection (10.0.2.15) - Connected" />

        {/* Volume Icon */}
        <button
          onClick={() => setShowVolumePopup(!showVolumePopup)}
          className="hover:bg-white/10 p-0.5 rounded cursor-pointer"
          title="Volume Control"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-3.5 h-3.5 text-red-300" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-blue-200" />
          )}
        </button>

        {/* Digital Clock */}
        <span className="font-semibold text-[11px] text-blue-100 tracking-tight ml-1">
          {timeStr || '12:00 PM'}
        </span>

        {/* Volume Popup */}
        {showVolumePopup && (
          <div className="absolute bottom-10 right-2 w-32 bg-[#ECE9D8] text-black border-2 border-[#0055EA] rounded-t shadow-2xl p-3 space-y-2 text-[11px] z-50">
            <div className="font-bold text-center border-b pb-1">Volume</div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isMuted}
                onChange={(e) => setIsMuted(e.target.checked)}
              />
              <span>Mute</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
