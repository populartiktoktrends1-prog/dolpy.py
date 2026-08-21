import React, { useState } from 'react';
import { Download, Play, Disc, HardDrive, Terminal, FileCode, Package, Sparkles } from 'lucide-react';
import { AppId, QemuConfig } from '../types';
import { playSound } from '../utils/audio';
import { downloadTextFile, generateBatchScript, generatePythonScript, generateSetupZipBundle, downloadBlob } from '../utils/downloads';

interface DesktopProps {
  config: QemuConfig;
  onOpenApp: (appId: AppId, props?: any) => void;
  onInspectIso: () => void;
}

interface DesktopShortcut {
  id: string;
  appId: AppId;
  name: string;
  icon: string;
  badge?: string;
  props?: any;
}

export const Desktop: React.FC<DesktopProps> = ({ config, onOpenApp, onInspectIso }) => {
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [showQuickDownloadBar, setShowQuickDownloadBar] = useState(true);

  const shortcuts: DesktopShortcut[] = [
    { id: 'qemu', appId: 'qemu-launcher', name: 'Windows XP QEMU Launcher', icon: '🖥️', badge: 'PRIMARY' },
    { id: 'dl-hub', appId: 'download-hub', name: 'Download Hub & Scripts', icon: '📥', badge: 'REAL DL' },
    { id: 'my-pc', appId: 'my-computer', name: 'My Computer', icon: '💻' },
    { id: 'ie6', appId: 'ie6', name: 'Internet Explorer', icon: '🌐' },
    { id: 'pinball', appId: 'pinball', name: '3D Pinball: Space Cadet', icon: '🚀', badge: 'ARCADE' },
    { id: 'minesweeper', appId: 'minesweeper', name: 'Minesweeper', icon: '💣' },
    { id: 'paint', appId: 'paint', name: 'Paint (mspaint)', icon: '🎨' },
    { id: 'notepad', appId: 'notepad', name: 'Notepad', icon: '📝' },
    { id: 'cmd', appId: 'cmd', name: 'Command Prompt', icon: '📟' },
    { id: 'wmp', appId: 'media-player', name: 'Windows Media Player', icon: '🎵' },
    { id: 'sysprops', appId: 'system-properties', name: 'System Properties', icon: '⚙️' }
  ];

  const handleIconClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedIconId(id);
    playSound('click');
  };

  const handleIconDoubleClick = (appId: AppId, props?: any) => {
    playSound('click');
    onOpenApp(appId, props);
  };

  const handleDownloadBatch = () => {
    playSound('click');
    downloadTextFile('Launch_Windows_XP.bat', generateBatchScript(config), 'application/x-bat');
  };

  const handleDownloadPython = () => {
    playSound('click');
    downloadTextFile('win_xp_launcher.py', generatePythonScript(config), 'text/x-python');
  };

  const handleDownloadZip = async () => {
    playSound('click');
    const blob = await generateSetupZipBundle(config);
    downloadBlob('Windows_XP_QEMU_Kit.zip', blob);
    playSound('tada');
  };

  return (
    <div
      id="xp-desktop"
      onClick={() => setSelectedIconId(null)}
      className="relative w-full h-full overflow-hidden select-none"
    >
      {/* Bliss Wallpaper Background Artwork */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <defs>
            {/* Sky Gradient */}
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1C66C9" />
              <stop offset="35%" stopColor="#3B8DEE" />
              <stop offset="65%" stopColor="#78B9FD" />
              <stop offset="90%" stopColor="#BFE2FE" />
              <stop offset="100%" stopColor="#E2F2FE" />
            </linearGradient>

            {/* Hill Gradient */}
            <linearGradient id="hillGrad1" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#8BC34A" />
              <stop offset="40%" stopColor="#558B2F" />
              <stop offset="100%" stopColor="#33691E" />
            </linearGradient>

            <linearGradient id="hillGrad2" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#AED581" />
              <stop offset="50%" stopColor="#689F38" />
              <stop offset="100%" stopColor="#2E7D32" />
            </linearGradient>

            <linearGradient id="hillGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C5E1A5" />
              <stop offset="60%" stopColor="#7CB342" />
              <stop offset="100%" stopColor="#33691E" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect width="1440" height="900" fill="url(#skyGrad)" />

          {/* Fluffy Bliss Clouds */}
          <g opacity="0.85" fill="#FFFFFF">
            {/* Cloud Group 1 */}
            <ellipse cx="380" cy="180" rx="140" ry="45" />
            <ellipse cx="460" cy="160" rx="100" ry="55" />
            <ellipse cx="320" cy="190" rx="80" ry="35" />
            <ellipse cx="520" cy="190" rx="90" ry="35" />

            {/* Cloud Group 2 */}
            <ellipse cx="980" cy="140" rx="180" ry="50" />
            <ellipse cx="1060" cy="120" rx="120" ry="60" />
            <ellipse cx="900" cy="150" rx="100" ry="40" />

            {/* Cloud Group 3 (distant) */}
            <ellipse cx="1300" cy="220" rx="120" ry="30" opacity="0.6" />
            <ellipse cx="140" cy="240" rx="100" ry="25" opacity="0.6" />
          </g>

          {/* Distant Hills */}
          <path
            d="M-50,650 Q280,480 620,540 T1200,490 T1500,530 L1500,950 L-50,950 Z"
            fill="url(#hillGrad1)"
          />

          {/* Mid Hill */}
          <path
            d="M-50,720 Q320,520 780,560 T1490,460 L1500,950 L-50,950 Z"
            fill="url(#hillGrad2)"
          />

          {/* Foreground Famous Rolling Green Hill */}
          <path
            d="M-50,780 Q420,540 920,620 T1500,560 L1500,950 L-50,950 Z"
            fill="url(#hillGrad3)"
          />
        </svg>
      </div>

      {/* Quick Download Header / Action Bar */}
      {showQuickDownloadBar && (
        <div className="absolute top-3 right-3 z-10 max-w-sm bg-[#001D4A]/85 backdrop-blur-md text-white p-3 rounded-xl border border-white/20 shadow-2xl space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-[12px] text-yellow-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real QEMU Downloads Ready</span>
            </div>
            <button
              onClick={() => setShowQuickDownloadBar(false)}
              className="text-white/60 hover:text-white text-[10px] cursor-pointer"
            >
              ✕
            </button>
          </div>

          <p className="text-[11px] text-blue-100 leading-snug">
            Generated from your Python script! Download launch files directly to your machine:
          </p>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={handleDownloadBatch}
              className="flex items-center justify-center gap-1 bg-[#0055EA] hover:bg-[#0046C4] text-white py-1.5 px-2 rounded text-[10px] font-bold border border-blue-400 cursor-pointer shadow-xs"
            >
              <Download className="w-3 h-3" />
              Launch_XP.bat
            </button>

            <button
              onClick={handleDownloadPython}
              className="flex items-center justify-center gap-1 bg-[#F39C12] hover:bg-[#D68910] text-white py-1.5 px-2 rounded text-[10px] font-bold border border-yellow-400 cursor-pointer shadow-xs"
            >
              <FileCode className="w-3 h-3" />
              win_xp_launcher.py
            </button>

            <button
              onClick={handleDownloadZip}
              className="col-span-2 flex items-center justify-center gap-1 bg-[#27AE60] hover:bg-[#219955] text-white py-1.5 px-2 rounded text-[11px] font-bold border border-green-400 cursor-pointer shadow-sm"
            >
              <Package className="w-3.5 h-3.5" />
              Download All in ZIP Kit (.zip)
            </button>
          </div>
        </div>
      )}

      {/* Desktop Shortcuts Grid */}
      <div className="relative z-10 p-4 grid grid-flow-col grid-rows-6 sm:grid-rows-6 gap-y-3 gap-x-2 w-max max-h-[calc(100vh-60px)]">
        {shortcuts.map((s) => {
          const isSelected = selectedIconId === s.id;
          return (
            <div
              key={s.id}
              id={`shortcut-${s.id}`}
              onClick={(e) => handleIconClick(e, s.id)}
              onDoubleClick={() => handleIconDoubleClick(s.appId, s.props)}
              className={`w-20 p-1.5 rounded flex flex-col items-center text-center cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[#0B61FF]/60 border border-dotted border-white text-white'
                  : 'hover:bg-white/15 text-white'
              }`}
            >
              <div className="relative">
                <span className="text-[32px] drop-shadow-md leading-none">{s.icon}</span>
                {s.badge && (
                  <span className="absolute -top-1 -right-2 bg-[#FF4500] text-white text-[8px] font-black px-1 rounded-full uppercase tracking-tighter shadow-sm">
                    {s.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] font-sans font-medium mt-1 leading-tight tracking-tight px-1 py-0.5 rounded drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.9)] ${
                  isSelected ? 'bg-[#0B61FF] text-white' : 'text-white'
                }`}
              >
                {s.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
