import React, { useState } from 'react';
import { Download, Save, FileText, Copy, Scissors } from 'lucide-react';
import { downloadTextFile } from '../../utils/downloads';
import { playSound } from '../../utils/audio';

interface NotepadAppProps {
  initialContent?: string;
  fileName?: string;
}

export const NotepadApp: React.FC<NotepadAppProps> = ({
  initialContent = `Windows XP Professional QEMU Virtual Machine Configuration
============================================================

1. System Specs:
   - Operating System: Microsoft Windows XP Professional SP3 (32-bit)
   - CPU Architecture: i386 / Pentium III
   - Memory (RAM): 1024 MB
   - Hard Disk: 10 GB Raw Image (win_xp_drive.img)
   - Sound: Realtek AC97 / Sound Blaster 16
   - Network: RTL8139 (User NAT 10.0.2.15)

2. Notes:
   - To release mouse pointer from QEMU: Press [Ctrl] + [Alt] + [G]
   - To toggle fullscreen: Press [Ctrl] + [Alt] + [F]
`,
  fileName = 'Untitled.txt'
}) => {
  const [content, setContent] = useState(initialContent);
  const [docName, setDocName] = useState(fileName);
  const [wordWrap, setWordWrap] = useState(true);

  const handleSaveDownload = () => {
    playSound('click');
    downloadTextFile(docName, content, 'text/plain');
  };

  const handleNew = () => {
    playSound('click');
    if (confirm('Create new document?')) {
      setContent('');
      setDocName('Untitled.txt');
    }
  };

  return (
    <div id="notepad-container" className="flex flex-col h-full bg-white text-black font-mono text-[13px]">
      {/* Menu Bar */}
      <div className="flex items-center gap-1 px-2 py-0.5 bg-[#ECE9D8] border-b border-[#D4D0C8] text-[11px] font-sans select-none">
        <button onClick={handleNew} className="hover:bg-[#316AC5] hover:text-white px-2 py-0.5 rounded cursor-pointer">
          New
        </button>
        <button onClick={handleSaveDownload} className="hover:bg-[#316AC5] hover:text-white px-2 py-0.5 rounded cursor-pointer font-bold text-blue-900">
          Save & Download
        </button>
        <button onClick={() => setWordWrap(!wordWrap)} className="hover:bg-[#316AC5] hover:text-white px-2 py-0.5 rounded cursor-pointer">
          Wrap: {wordWrap ? 'On' : 'Off'}
        </button>
      </div>

      {/* Editor Area */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className={`flex-1 p-3 focus:outline-none resize-none bg-white text-[#111] font-mono text-[12px] leading-relaxed ${
          wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto'
        }`}
        placeholder="Type text here..."
      />

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-0.5 bg-[#ECE9D8] border-t border-[#D4D0C8] text-[11px] font-sans text-gray-600 select-none">
        <span>File: <strong>{docName}</strong></span>
        <span>Lines: {content.split('\n').length} | Chars: {content.length}</span>
      </div>
    </div>
  );
};
