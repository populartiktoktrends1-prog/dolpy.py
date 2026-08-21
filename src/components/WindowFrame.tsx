import React, { useRef, useState, useEffect } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';
import { WindowState, XpTheme } from '../types';
import { playSound } from '../utils/audio';

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  theme: XpTheme;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (w: number, h: number) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  theme,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
  onResize,
  children
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0, winW: 0, winH: 0 });

  const getTitlebarGradient = () => {
    if (!isActive) {
      return 'from-[#7697D9] via-[#8FA8E0] to-[#7697D9] text-[#E0E8F8]';
    }
    switch (theme) {
      case 'royale-noir':
        return 'from-[#1A1A1A] via-[#333333] to-[#1A1A1A] text-white';
      case 'olive-green':
        return 'from-[#65823D] via-[#829F52] to-[#65823D] text-white';
      case 'metallic-silver':
        return 'from-[#A0A8B8] via-[#B8C0D0] to-[#A0A8B8] text-[#1E2430]';
      case 'luna-blue':
      default:
        return 'from-[#0055EA] via-[#3882F6] to-[#0055EA] text-white';
    }
  };

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if (win.isMaximized) return;
    onFocus();
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y,
      winW: win.width,
      winH: win.height
    };
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    if (win.isMaximized) return;
    e.stopPropagation();
    onFocus();
    setIsResizing(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: win.x,
      winY: win.y,
      winW: win.width,
      winH: win.height
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.mouseX;
        const dy = e.clientY - dragStartRef.current.mouseY;
        const newX = Math.max(0, Math.min(window.innerWidth - 100, dragStartRef.current.winX + dx));
        const newY = Math.max(0, Math.min(window.innerHeight - 80, dragStartRef.current.winY + dy));
        onMove(newX, newY);
      } else if (isResizing) {
        const dw = e.clientX - dragStartRef.current.mouseX;
        const dh = e.clientY - dragStartRef.current.mouseY;
        const newW = Math.max(320, dragStartRef.current.winW + dw);
        const newH = Math.max(220, dragStartRef.current.winH + dh);
        onResize(newW, newH);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, onMove, onResize]);

  if (win.isMinimized) return null;

  return (
    <div
      id={`window-${win.id}`}
      onMouseDown={onFocus}
      style={{
        transform: win.isMaximized ? 'none' : `translate3d(${win.x}px, ${win.y}px, 0)`,
        width: win.isMaximized ? '100vw' : `${win.width}px`,
        height: win.isMaximized ? 'calc(100vh - 36px)' : `${win.height}px`,
        top: win.isMaximized ? 0 : undefined,
        left: win.isMaximized ? 0 : undefined,
        zIndex: win.zIndex
      }}
      className={`fixed flex flex-col rounded-t-[8px] overflow-hidden shadow-2xl border-3 transition-shadow ${
        isActive ? 'border-[#0055EA] shadow-blue-900/40' : 'border-[#7697D9] shadow-gray-800/30'
      } ${win.isMaximized ? 'rounded-none border-0' : ''}`}
    >
      {/* XP Titlebar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={onMaximize}
        className={`h-[30px] bg-gradient-to-r ${getTitlebarGradient()} px-2.5 flex items-center justify-between select-none cursor-default shrink-0 border-b border-black/20`}
      >
        <div className="flex items-center gap-2 overflow-hidden pointer-events-none">
          <span className="text-[14px]">{win.icon}</span>
          <span className="font-bold text-[12px] truncate drop-shadow-xs font-sans">
            {win.title}
          </span>
        </div>

        {/* Window Controls */}
        <div className="flex items-center gap-1">
          {/* Minimize */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              playSound('click');
              onMinimize();
            }}
            className="w-[22px] h-[22px] rounded-[3px] bg-[#0055EA] hover:bg-[#2A75FF] active:bg-[#003B9E] text-white flex items-center justify-center border border-white/40 shadow-inner cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5 stroke-[3]" />
          </button>

          {/* Maximize / Restore */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              playSound('click');
              onMaximize();
            }}
            className="w-[22px] h-[22px] rounded-[3px] bg-[#0055EA] hover:bg-[#2A75FF] active:bg-[#003B9E] text-white flex items-center justify-center border border-white/40 shadow-inner cursor-pointer"
            title={win.isMaximized ? 'Restore Down' : 'Maximize'}
          >
            <Square className="w-3 h-3 stroke-[2.5]" />
          </button>

          {/* Close Button (Classic XP Orange-Red) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              playSound('click');
              onClose();
            }}
            className="w-[22px] h-[22px] rounded-[3px] bg-[#E81123] hover:bg-[#F2505D] active:bg-[#BA0E1C] text-white flex items-center justify-center border border-white/50 shadow-inner cursor-pointer font-bold"
            title="Close"
          >
            <X className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Window Body Container */}
      <div className="flex-1 bg-[#ECE9D8] overflow-hidden relative flex flex-col">
        {children}
      </div>

      {/* Resize Handle on bottom-right corner */}
      {!win.isMaximized && (
        <div
          onMouseDown={handleResizeMouseDown}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5 z-10 select-none opacity-40 hover:opacity-100"
        >
          <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-gray-600" />
        </div>
      )}
    </div>
  );
};
