import React from 'react';
import { Power, LogOut, Search, HelpCircle, Settings, HardDrive, Folder, Disc, Terminal, Download, Shield, Cpu } from 'lucide-react';
import { AppId, XpTheme } from '../types';
import { playSound } from '../utils/audio';

interface StartMenuProps {
  isOpen: boolean;
  theme: XpTheme;
  onClose: () => void;
  onOpenApp: (appId: AppId) => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  theme,
  onClose,
  onOpenApp
}) => {
  if (!isOpen) return null;

  const handleAppClick = (appId: AppId) => {
    playSound('click');
    onOpenApp(appId);
    onClose();
  };

  return (
    <div
      id="xp-start-menu"
      className="fixed bottom-[36px] left-0 w-[420px] rounded-t-lg overflow-hidden shadow-2xl z-50 border-2 border-[#0055EA] bg-[#ECE9D8] select-none font-sans text-[12px]"
    >
      {/* User Avatar Header Banner */}
      <div className="bg-gradient-to-r from-[#0055EA] via-[#3882F6] to-[#0055EA] p-3 text-white flex items-center gap-3 border-b border-[#003B9E] shadow-sm">
        <div className="w-11 h-11 bg-white/20 rounded-lg border-2 border-white/60 flex items-center justify-center text-[22px] shadow-inner">
          ♟️
        </div>
        <div>
          <h3 className="font-bold text-[14px] leading-tight drop-shadow font-sans">
            Administrator
          </h3>
          <p className="text-[10px] text-blue-100 opacity-90">
            Windows XP Professional QEMU Station
          </p>
        </div>
      </div>

      {/* Dual Column Menu */}
      <div className="flex border-b border-[#999]">
        {/* Left Column: Programs (White Background) */}
        <div className="w-1/2 bg-white p-2 space-y-1">
          <div
            onClick={() => handleAppClick('qemu-launcher')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">🖥️</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-blue-900">QEMU XP Launcher</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Launch or configure VM</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('download-hub')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">📥</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-emerald-800">Download Hub</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Batch, Python, Scripts & ISOs</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('ie6')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">🌐</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Internet Explorer</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Retro Web Browser</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('cmd')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">📟</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Command Prompt</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">cmd.exe CLI & QEMU tools</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('pinball')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">🚀</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">3D Pinball Space Cadet</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Classic Arcade Pinball</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('minesweeper')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">💣</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Minesweeper</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">winmine.exe</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('notepad')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">📝</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Notepad</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Text Editor</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('paint')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">🎨</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Paint</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">mspaint.exe</div>
            </div>
          </div>

          <div
            onClick={() => handleAppClick('media-player')}
            className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[18px]">🎵</span>
            <div>
              <div className="font-bold text-[11px] group-hover:text-white text-gray-900">Windows Media Player</div>
              <div className="text-[10px] text-gray-500 group-hover:text-blue-100">Audio & Visualizer</div>
            </div>
          </div>
        </div>

        {/* Right Column: System Places (Light Blue Tint) */}
        <div className="w-1/2 bg-[#D3E5FA] p-2 space-y-1 border-l border-[#B8D1F2]">
          <div
            onClick={() => handleAppClick('my-computer')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[16px]">📁</span>
            <span className="font-bold text-[11px] text-[#001E50] group-hover:text-white">My Documents</span>
          </div>

          <div
            onClick={() => handleAppClick('my-computer')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[16px]">🖥️</span>
            <span className="font-bold text-[11px] text-[#001E50] group-hover:text-white">My Computer</span>
          </div>

          <div
            onClick={() => handleAppClick('system-properties')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[16px]">⚙️</span>
            <span className="font-bold text-[11px] text-[#001E50] group-hover:text-white">Control Panel</span>
          </div>

          <div
            onClick={() => handleAppClick('system-properties')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <span className="text-[16px]">🎛️</span>
            <span className="font-bold text-[11px] text-[#001E50] group-hover:text-white">System Properties</span>
          </div>

          <hr className="border-[#B0C4DE] my-1" />

          <div
            onClick={() => handleAppClick('download-hub')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <Search className="w-4 h-4 text-blue-700 group-hover:text-white" />
            <span className="font-semibold text-[11px] text-gray-800 group-hover:text-white">Search Downloads</span>
          </div>

          <div
            onClick={() => handleAppClick('cmd')}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-[#316AC5] hover:text-white cursor-pointer group"
          >
            <Terminal className="w-4 h-4 text-blue-700 group-hover:text-white" />
            <span className="font-semibold text-[11px] text-gray-800 group-hover:text-white">Run...</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer: Log Off & Shutdown */}
      <div className="bg-gradient-to-r from-[#0055EA] via-[#3882F6] to-[#0055EA] p-2 flex items-center justify-end gap-3 text-white text-[11px] font-bold">
        <button
          onClick={() => {
            playSound('balloon');
            onClose();
          }}
          className="flex items-center gap-1.5 hover:bg-white/20 px-2 py-1 rounded cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4 text-yellow-300" />
          <span>Log Off</span>
        </button>

        <button
          onClick={() => {
            playSound('error');
            alert('Windows XP QEMU Station is running. Use the QEMU launcher or Download Hub to run VMs!');
            onClose();
          }}
          className="flex items-center gap-1.5 hover:bg-red-600/80 px-2 py-1 rounded cursor-pointer transition-colors"
        >
          <Power className="w-4 h-4 text-red-300" />
          <span>Turn Off Computer</span>
        </button>
      </div>
    </div>
  );
};
