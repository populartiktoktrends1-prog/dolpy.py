import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, Search, Globe, Download, ExternalLink, Bookmark, Lock } from 'lucide-react';
import { playSound } from '../../utils/audio';
import { downloadTextFile, generateBatchScript, generatePythonScript } from '../../utils/downloads';
import { QemuConfig } from '../../types';

interface InternetExplorerAppProps {
  config: QemuConfig;
  onOpenApp?: (appId: any) => void;
}

export const InternetExplorerApp: React.FC<InternetExplorerAppProps> = ({ config, onOpenApp }) => {
  const [url, setUrl] = useState('http://www.msn.com/retro/xp');
  const [currentUrl, setCurrentUrl] = useState('http://www.msn.com/retro/xp');
  const [history, setHistory] = useState<string[]>(['http://www.msn.com/retro/xp']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const navigateTo = (newUrl: string) => {
    playSound('click');
    const formatted = newUrl.startsWith('http') ? newUrl : `http://${newUrl}`;
    setUrl(formatted);
    setCurrentUrl(formatted);
    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(formatted);
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      playSound('click');
      const prev = history[historyIndex - 1];
      setUrl(prev);
      setCurrentUrl(prev);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      playSound('click');
      const next = history[historyIndex + 1];
      setUrl(next);
      setCurrentUrl(next);
      setHistoryIndex(historyIndex + 1);
    }
  };

  return (
    <div id="ie6-container" className="flex flex-col h-full bg-[#ECE9D8] text-[#000] select-none text-[12px] font-sans overflow-hidden">
      {/* Menu Bar */}
      <div className="flex items-center gap-3 px-2 py-0.5 bg-[#ECE9D8] border-b border-[#D4D0C8] text-[11px]">
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">File</span>
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">Edit</span>
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">View</span>
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">Favorites</span>
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">Tools</span>
        <span className="hover:bg-[#316AC5] hover:text-white px-1.5 py-0.5 rounded cursor-pointer">Help</span>
      </div>

      {/* Toolbar & Navigation */}
      <div className="flex items-center gap-1.5 px-2 py-1 bg-gradient-to-b from-[#ECE9D8] to-[#D8D4C8] border-b border-[#999]">
        <button
          onClick={handleBack}
          disabled={historyIndex === 0}
          className="flex items-center gap-1 px-2 py-1 rounded bg-[#ECE9D8] hover:bg-[#F5F3EC] disabled:opacity-40 border border-[#999] shadow-xs cursor-pointer text-[11px]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-blue-600" />
          <span>Back</span>
        </button>

        <button
          onClick={handleForward}
          disabled={historyIndex >= history.length - 1}
          className="flex items-center gap-1 px-2 py-1 rounded bg-[#ECE9D8] hover:bg-[#F5F3EC] disabled:opacity-40 border border-[#999] shadow-xs cursor-pointer text-[11px]"
        >
          <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
        </button>

        <button
          onClick={() => navigateTo(currentUrl)}
          className="p-1 rounded bg-[#ECE9D8] hover:bg-[#F5F3EC] border border-[#999] shadow-xs cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
        </button>

        <button
          onClick={() => navigateTo('http://www.msn.com/retro/xp')}
          className="p-1 rounded bg-[#ECE9D8] hover:bg-[#F5F3EC] border border-[#999] shadow-xs cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-blue-600" />
        </button>

        <div className="h-4 w-[1px] bg-gray-400 mx-1" />

        {/* Address Bar */}
        <div className="flex-1 flex items-center bg-white border border-[#7F9DB9] rounded px-2 py-1">
          <Globe className="w-3.5 h-3.5 text-blue-500 mr-1.5 shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && navigateTo(url)}
            className="flex-1 text-[11px] focus:outline-none font-sans"
          />
        </div>

        <button
          onClick={() => navigateTo(url)}
          className="bg-[#ECE9D8] hover:bg-[#F5F3EC] text-blue-900 font-bold px-3 py-1 rounded border border-[#999] shadow-xs cursor-pointer text-[11px]"
        >
          Go
        </button>
      </div>

      {/* Quick Links Bar */}
      <div className="flex items-center gap-3 px-3 py-1 bg-[#F5F3EC] border-b border-[#D4D0C8] text-[11px] text-gray-700">
        <span className="font-semibold text-gray-500">Bookmarks:</span>
        <button onClick={() => navigateTo('http://www.msn.com/retro/xp')} className="hover:text-blue-700 hover:underline cursor-pointer">
          MSN Portal 2004
        </button>
        <button onClick={() => navigateTo('http://www.google.com/2004')} className="hover:text-blue-700 hover:underline cursor-pointer">
          Google Search
        </button>
        <button onClick={() => navigateTo('http://www.qemu.org/docs')} className="hover:text-blue-700 hover:underline cursor-pointer">
          QEMU Official Guide
        </button>
        <button onClick={() => navigateTo('http://downloads.winxp.station/files')} className="hover:text-blue-700 hover:underline cursor-pointer font-medium text-emerald-700">
          📥 Download Repository
        </button>
      </div>

      {/* Browser Viewport Area */}
      <div className="flex-1 overflow-y-auto bg-white p-4">
        {currentUrl.includes('msn') && (
          <div className="max-w-3xl mx-auto space-y-4 font-sans">
            {/* MSN 2004 Header */}
            <div className="border-b-4 border-[#003399] pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-[#003399] text-white font-black px-2 py-1 text-[18px] tracking-tight">
                  msn.
                </div>
                <span className="text-[13px] text-gray-600 font-serif italic">Welcome to the World of Windows XP</span>
              </div>
              <div className="text-[11px] text-gray-500">
                August 2004 Edition | IE 6.0
              </div>
            </div>

            {/* Hero article */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-3">
                <div className="bg-[#F0F4FA] p-3 rounded border border-[#B0C4DE]">
                  <h3 className="font-bold text-[15px] text-[#003399]">
                    🖥️ Windows XP Service Pack 3 with QEMU Virtualization
                  </h3>
                  <p className="text-[12px] text-gray-700 mt-1 leading-relaxed">
                    Now you can run the world's most beloved operating system directly via QEMU x86 emulation. Experience the iconic Luna theme, classic games, and lightning-fast virtual hardware with full network support.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => onOpenApp?.('qemu-launcher')}
                      className="bg-[#003399] hover:bg-[#002266] text-white font-bold px-3 py-1.5 rounded text-[11px] cursor-pointer"
                    >
                      Open QEMU Launcher &gt;
                    </button>
                    <button
                      onClick={() => onOpenApp?.('download-hub')}
                      className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-bold px-3 py-1.5 rounded text-[11px] cursor-pointer"
                    >
                      Download Files &gt;
                    </button>
                  </div>
                </div>

                {/* News feed */}
                <div className="space-y-2">
                  <h4 className="font-bold text-[12px] text-[#003399] border-b pb-1">Today's Headlines (2004 Archive):</h4>
                  <ul className="list-disc list-inside text-[11px] space-y-1 text-gray-800">
                    <li>Microsoft releases Windows XP Service Pack 2 with enhanced Windows Firewall.</li>
                    <li>QEMU x86 open-source processor emulator achieves major speed milestones.</li>
                    <li>Space Cadet 3D Pinball reaches record arcade high scores worldwide.</li>
                    <li>Internet Explorer 6 maintains over 80% browser market share.</li>
                  </ul>
                </div>
              </div>

              {/* Sidebar */}
              <div className="bg-[#FFFDF0] p-3 border border-[#E6DB55] rounded space-y-3">
                <h4 className="font-bold text-[12px] text-[#B8860B] border-b border-[#E6DB55] pb-1">
                  ⚡ Quick Tools & Downloads
                </h4>
                <div className="space-y-2 text-[11px]">
                  <button
                    onClick={() => {
                      playSound('click');
                      downloadTextFile('Launch_Windows_XP.bat', generateBatchScript(config), 'application/x-bat');
                    }}
                    className="w-full text-left p-1.5 bg-white hover:bg-blue-50 border rounded flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>Download Windows .BAT</span>
                  </button>

                  <button
                    onClick={() => {
                      playSound('click');
                      downloadTextFile('win_xp_launcher.py', generatePythonScript(config), 'text/x-python');
                    }}
                    className="w-full text-left p-1.5 bg-white hover:bg-yellow-50 border rounded flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-yellow-600 shrink-0" />
                    <span>Download Python Script</span>
                  </button>

                  <button
                    onClick={() => onOpenApp?.('pinball')}
                    className="w-full text-left p-1.5 bg-white hover:bg-purple-50 border rounded flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🚀 Launch 3D Pinball Game</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentUrl.includes('google') && (
          <div className="max-w-xl mx-auto text-center space-y-6 pt-8 font-sans">
            <div className="text-[38px] font-serif font-bold tracking-tight">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center max-w-md mx-auto border-2 border-[#7F9DB9] rounded px-3 py-1.5 shadow-inner">
                <input
                  type="text"
                  defaultValue="how to run windows xp on qemu"
                  className="w-full text-[13px] focus:outline-none"
                />
              </div>

              <div className="flex justify-center gap-2">
                <button
                  onClick={() => navigateTo('http://www.qemu.org/docs')}
                  className="bg-[#ECE9D8] hover:bg-[#DDD8C7] border border-[#999] px-4 py-1.5 rounded text-[11px] font-semibold cursor-pointer"
                >
                  Google Search
                </button>
                <button
                  onClick={() => navigateTo('http://downloads.winxp.station/files')}
                  className="bg-[#ECE9D8] hover:bg-[#DDD8C7] border border-[#999] px-4 py-1.5 rounded text-[11px] font-semibold cursor-pointer"
                >
                  I'm Feeling Lucky
                </button>
              </div>
            </div>
          </div>
        )}

        {currentUrl.includes('qemu.org') && (
          <div className="max-w-3xl mx-auto space-y-4 font-sans">
            <div className="bg-[#2D3E50] text-white p-3 rounded flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-[14px]">
                <span>QEMU Quick Emulator Documentation</span>
              </div>
              <span className="text-[11px] text-gray-300">Version 8.2.0</span>
            </div>

            <div className="space-y-3 text-[12px] text-gray-800 leading-relaxed">
              <h3 className="font-bold text-[14px] text-blue-900 border-b pb-1">
                Optimized Parameters for Windows XP
              </h3>
              <p>
                When booting Windows XP with QEMU, the following command line flags provide optimal hardware compatibility:
              </p>
              <pre className="bg-gray-100 p-3 rounded font-mono text-[11px] border border-gray-300">
{`qemu-system-i386.exe ^
  -cdrom "en_win_xp_pro_n.iso" ^
  -hda "win_xp_drive.img" ^
  -m 1024M -smp 2 ^
  -vga std ^
  -net nic,model=rtl8139 -net user ^
  -rtc base=localtime`}
              </pre>
            </div>
          </div>
        )}

        {currentUrl.includes('downloads') && (
          <div className="max-w-2xl mx-auto space-y-4 font-sans">
            <h2 className="font-bold text-[16px] text-blue-900 border-b-2 border-blue-600 pb-2">
              Official Windows XP & QEMU Download Repository
            </h2>
            <div className="space-y-2">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-[12px]">Windows Batch Launcher (Launch_Windows_XP.bat)</h4>
                  <p className="text-[11px] text-gray-600">Auto-detects QEMU in Program Files & launches VM.</p>
                </div>
                <button
                  onClick={() => downloadTextFile('Launch_Windows_XP.bat', generateBatchScript(config), 'application/x-bat')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-[11px] font-bold cursor-pointer"
                >
                  Download .BAT
                </button>
              </div>

              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-[12px]">Python Tkinter Launcher (win_xp_launcher.py)</h4>
                  <p className="text-[11px] text-gray-600">Portable GUI launcher in Python with ISO selector.</p>
                </div>
                <button
                  onClick={() => downloadTextFile('win_xp_launcher.py', generatePythonScript(config), 'text/x-python')}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1.5 rounded text-[11px] font-bold cursor-pointer"
                >
                  Download .PY
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* IE Status Bar */}
      <div className="bg-[#ECE9D8] border-t border-[#999] px-2 py-0.5 text-[11px] text-gray-600 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 text-blue-500" />
          <span>Internet | Protected Mode: Off</span>
        </div>
        <span className="font-mono text-[10px]">100%</span>
      </div>
    </div>
  );
};
