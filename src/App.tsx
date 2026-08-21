import React, { useState, useEffect } from 'react';
import { AppId, WindowState, QemuConfig, XpTheme } from './types';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { StartMenu } from './components/StartMenu';
import { WindowFrame } from './components/WindowFrame';

// Apps
import { QemuLauncherApp } from './components/apps/QemuLauncherApp';
import { DownloadCenterApp } from './components/apps/DownloadCenterApp';
import { InternetExplorerApp } from './components/apps/InternetExplorerApp';
import { CommandPromptApp } from './components/apps/CommandPromptApp';
import { NotepadApp } from './components/apps/NotepadApp';
import { PaintApp } from './components/apps/PaintApp';
import { MinesweeperApp } from './components/apps/MinesweeperApp';
import { PinballApp } from './components/apps/PinballApp';
import { MediaPlayerApp } from './components/apps/MediaPlayerApp';
import { MyComputerApp } from './components/apps/MyComputerApp';
import { SystemPropertiesApp } from './components/apps/SystemPropertiesApp';
import { IsoInspectorModal } from './components/apps/IsoInspectorModal';
import { playSound } from './utils/audio';

const DEFAULT_CONFIG: QemuConfig = {
  isoPath: 'en_win_xp_pro_n.iso',
  isoName: 'en_win_xp_pro_n.iso',
  isoSize: 615 * 1024 * 1024,
  memoryMb: 1024,
  cpuCores: 2,
  cpuModel: 'pentium3',
  vgaAdapter: 'std',
  networkAdapter: 'rtl8139',
  networkMode: 'user',
  soundCard: 'ac97',
  diskPath: 'win_xp_drive.img',
  diskSizeGb: 10,
  bootDevice: 'd',
  acceleration: 'auto',
  qemuExePath: 'C:\\Program Files\\qemu\\qemu-system-i386.exe',
  enableKvm: true,
  enableRtcLocal: true,
  enableUsbTablet: true,
  fullscreen: false
};

const APP_META: Record<AppId, { title: string; icon: string; defaultW: number; defaultH: number }> = {
  'qemu-launcher': { title: 'Windows XP QEMU Emulator Launcher', icon: '🖥️', defaultW: 680, defaultH: 540 },
  'download-hub': { title: 'Download Station & Software Hub', icon: '📥', defaultW: 720, defaultH: 520 },
  'ie6': { title: 'Microsoft Internet Explorer 6.0', icon: '🌐', defaultW: 760, defaultH: 520 },
  'cmd': { title: 'Command Prompt (cmd.exe)', icon: '📟', defaultW: 600, defaultH: 380 },
  'notepad': { title: 'Notepad', icon: '📝', defaultW: 520, defaultH: 380 },
  'paint': { title: 'Paint', icon: '🎨', defaultW: 640, defaultH: 480 },
  'minesweeper': { title: 'Minesweeper', icon: '💣', defaultW: 320, defaultH: 360 },
  'pinball': { title: '3D Pinball: Space Cadet', icon: '🚀', defaultW: 680, defaultH: 580 },
  'media-player': { title: 'Windows Media Player', icon: '🎵', defaultW: 520, defaultH: 420 },
  'my-computer': { title: 'My Computer', icon: '💻', defaultW: 660, defaultH: 440 },
  'system-properties': { title: 'System Properties', icon: '⚙️', defaultW: 460, defaultH: 420 },
  'control-panel': { title: 'Control Panel', icon: '🎛️', defaultW: 640, defaultH: 440 },
  'iso-inspector': { title: 'ISO Image Inspector', icon: '💿', defaultW: 520, defaultH: 400 }
};

export default function App() {
  const [qemuConfig, setQemuConfig] = useState<QemuConfig>(DEFAULT_CONFIG);
  const [theme, setTheme] = useState<XpTheme>('luna-blue');
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [topZIndex, setTopZIndex] = useState(10);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [showIsoModal, setShowIsoModal] = useState(false);

  // Open initial apps on first load
  useEffect(() => {
    openApp('qemu-launcher');
  }, []);

  const openApp = (appId: AppId, props?: any) => {
    // If window already open, focus it
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      focusWindow(existing.id);
      if (existing.isMinimized) {
        setWindows((prev) =>
          prev.map((w) => (w.id === existing.id ? { ...w, isMinimized: false } : w))
        );
      }
      return;
    }

    const meta = APP_META[appId];
    const offset = (windows.length % 6) * 25 + 30;
    const newZ = topZIndex + 1;
    setTopZIndex(newZ);

    const newWindow: WindowState = {
      id: `${appId}-${Date.now()}`,
      appId,
      title: meta.title,
      icon: meta.icon,
      x: Math.min(offset, window.innerWidth - meta.defaultW - 40),
      y: Math.min(offset, window.innerHeight - meta.defaultH - 60),
      width: Math.min(meta.defaultW, window.innerWidth - 20),
      height: Math.min(meta.defaultH, window.innerHeight - 60),
      isMinimized: false,
      isMaximized: false,
      zIndex: newZ,
      props
    };

    setWindows((prev) => [...prev, newWindow]);
    setActiveWindowId(newWindow.id);
  };

  const focusWindow = (id: string) => {
    setActiveWindowId(id);
    const newZ = topZIndex + 1;
    setTopZIndex(newZ);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: newZ, isMinimized: false } : w))
    );
  };

  const closeWindow = (id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    if (activeWindowId === id) {
      const remaining = windows.filter((w) => w.id !== id);
      setActiveWindowId(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
    }
  };

  const minimizeWindow = (id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
    if (activeWindowId === id) {
      const remaining = windows.filter((w) => w.id !== id && !w.isMinimized);
      setActiveWindowId(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
    }
  };

  const toggleMaximizeWindow = (id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMaximized: !w.isMaximized } : w))
    );
  };

  const moveWindow = (id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  };

  const resizeWindow = (id: string, width: number, height: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, width, height } : w))
    );
  };

  const handleUpdateConfig = (updates: Partial<QemuConfig>) => {
    setQemuConfig((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div
      id="app-root"
      className="relative w-screen h-screen overflow-hidden bg-black font-sans select-none"
      onClick={() => {
        if (startMenuOpen) setStartMenuOpen(false);
      }}
    >
      {/* Desktop Canvas */}
      <Desktop
        config={qemuConfig}
        onOpenApp={openApp}
        onInspectIso={() => setShowIsoModal(true)}
      />

      {/* Render All Open Windows */}
      {windows.map((win) => {
        const isActive = win.id === activeWindowId;
        return (
          <WindowFrame
            key={win.id}
            win={win}
            isActive={isActive}
            theme={theme}
            onFocus={() => focusWindow(win.id)}
            onClose={() => closeWindow(win.id)}
            onMinimize={() => minimizeWindow(win.id)}
            onMaximize={() => toggleMaximizeWindow(win.id)}
            onMove={(x, y) => moveWindow(win.id, x, y)}
            onResize={(w, h) => resizeWindow(win.id, w, h)}
          >
            {win.appId === 'qemu-launcher' && (
              <QemuLauncherApp
                config={qemuConfig}
                onUpdateConfig={handleUpdateConfig}
                onInspectIso={() => setShowIsoModal(true)}
                onOpenApp={openApp}
              />
            )}
            {win.appId === 'download-hub' && (
              <DownloadCenterApp config={qemuConfig} />
            )}
            {win.appId === 'ie6' && (
              <InternetExplorerApp config={qemuConfig} onOpenApp={openApp} />
            )}
            {win.appId === 'cmd' && (
              <CommandPromptApp config={qemuConfig} onOpenApp={openApp} />
            )}
            {win.appId === 'notepad' && (
              <NotepadApp
                initialContent={win.props?.initialContent}
                fileName={win.props?.fileName}
              />
            )}
            {win.appId === 'paint' && <PaintApp />}
            {win.appId === 'minesweeper' && <MinesweeperApp />}
            {win.appId === 'pinball' && <PinballApp />}
            {win.appId === 'media-player' && <MediaPlayerApp />}
            {win.appId === 'my-computer' && (
              <MyComputerApp config={qemuConfig} onOpenApp={openApp} />
            )}
            {win.appId === 'system-properties' && (
              <SystemPropertiesApp
                config={qemuConfig}
                theme={theme}
                onSetTheme={setTheme}
              />
            )}
          </WindowFrame>
        );
      })}

      {/* Start Menu */}
      <StartMenu
        isOpen={startMenuOpen}
        theme={theme}
        onClose={() => setStartMenuOpen(false)}
        onOpenApp={openApp}
      />

      {/* Taskbar */}
      <Taskbar
        windows={windows}
        activeWindowId={activeWindowId}
        theme={theme}
        startMenuOpen={startMenuOpen}
        onToggleStartMenu={() => setStartMenuOpen(!startMenuOpen)}
        onSelectWindow={(id) => {
          const win = windows.find((w) => w.id === id);
          if (win) {
            if (win.isMinimized || activeWindowId !== id) {
              focusWindow(id);
            } else {
              minimizeWindow(id);
            }
          }
        }}
        onOpenApp={openApp}
      />

      {/* ISO Inspector Modal */}
      {showIsoModal && (
        <IsoInspectorModal
          onClose={() => setShowIsoModal(false)}
          onApplyConfig={(updates) => {
            handleUpdateConfig(updates);
            openApp('qemu-launcher');
          }}
        />
      )}
    </div>
  );
}
