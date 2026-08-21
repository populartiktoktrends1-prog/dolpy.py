import React, { useState } from 'react';
import { Monitor, Cpu, Shield, HardDrive, CheckCircle2 } from 'lucide-react';
import { QemuConfig, XpTheme } from '../../types';
import { playSound } from '../../utils/audio';

interface SystemPropertiesAppProps {
  config: QemuConfig;
  theme: XpTheme;
  onSetTheme: (t: XpTheme) => void;
}

export const SystemPropertiesApp: React.FC<SystemPropertiesAppProps> = ({
  config,
  theme,
  onSetTheme
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'hardware' | 'theme'>('general');

  return (
    <div id="sysprops-container" className="flex flex-col h-full bg-[#ECE9D8] text-black select-none text-[12px] font-sans">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-3 pt-2 bg-[#D4D0C8] border-b border-[#999]">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer ${
            activeTab === 'general' ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]' : 'bg-[#DCD8CF] border-transparent'
          }`}
        >
          General
        </button>
        <button
          onClick={() => setActiveTab('hardware')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer ${
            activeTab === 'hardware' ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]' : 'bg-[#DCD8CF] border-transparent'
          }`}
        >
          Hardware
        </button>
        <button
          onClick={() => setActiveTab('theme')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer ${
            activeTab === 'theme' ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]' : 'bg-[#DCD8CF] border-transparent'
          }`}
        >
          Themes
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 p-4 overflow-y-auto">
        {activeTab === 'general' && (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              {/* Windows XP Logo Badge */}
              <div className="w-16 h-16 bg-[#0055EA] rounded-xl flex items-center justify-center text-white shadow-md border-2 border-blue-400 shrink-0">
                <div className="text-center leading-tight">
                  <div className="font-bold text-[16px]">XP</div>
                  <div className="text-[8px] tracking-wider uppercase">Pro</div>
                </div>
              </div>

              <div className="space-y-1 text-[11px]">
                <h3 className="font-bold text-[13px] text-gray-900">System:</h3>
                <p className="text-gray-700">Microsoft Windows XP</p>
                <p className="text-gray-700">Professional</p>
                <p className="text-gray-700">Version 2002 | Service Pack 3</p>
                <p className="text-gray-500 font-mono text-[10px] pt-1">v86 / QEMU Virtual Machine Edition</p>
              </div>
            </div>

            <hr className="border-gray-300" />

            <div className="space-y-2 text-[11px]">
              <h3 className="font-bold text-[13px] text-gray-900">Computer:</h3>
              <div className="space-y-0.5 text-gray-700">
                <p>Processor: <strong>Intel Pentium III ({config.cpuCores} Virtual Cores)</strong></p>
                <p>Speed: <strong>1.80 GHz</strong></p>
                <p>Memory (RAM): <strong>{config.memoryMb} MB of RAM</strong></p>
                <p>Display Adapter: <strong>Standard VGA ({config.vgaAdapter.toUpperCase()})</strong></p>
                <p>Network Adapter: <strong>Realtek RTL8139 ({config.networkAdapter.toUpperCase()})</strong></p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hardware' && (
          <div className="space-y-3 text-[11px]">
            <h3 className="font-bold text-[12px]">Device Manager & QEMU Controllers:</h3>
            <div className="bg-white p-2 border border-gray-400 rounded space-y-1 font-mono text-[11px]">
              <div>📁 Computer: ACPI Multiprocessor PC</div>
              <div>📁 Disk drives: QEMU HARDDISK ({config.diskSizeGb} GB)</div>
              <div>📁 Display adapters: QEMU Standard VGA Graphics Controller</div>
              <div>📁 DVD/CD-ROM drives: QEMU DVD-ROM ({config.isoName || 'en_win_xp_pro_n.iso'})</div>
              <div>📁 Network adapters: Realtek RTL8139 Family Fast Ethernet NIC</div>
              <div>📁 Sound: Realtek AC97 Audio Device</div>
            </div>
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="space-y-3">
            <h3 className="font-bold text-[12px]">Windows XP Visual Styles:</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'luna-blue', name: 'Windows XP Style (Luna Blue)', color: 'bg-blue-600' },
                { id: 'royale-noir', name: 'Royale Noir (Media Center)', color: 'bg-slate-900' },
                { id: 'olive-green', name: 'Homestead (Olive Green)', color: 'bg-emerald-700' },
                { id: 'metallic-silver', name: 'Metallic Silver', color: 'bg-slate-400' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playSound('click');
                    onSetTheme(t.id as XpTheme);
                  }}
                  className={`p-2.5 rounded border text-left flex items-center gap-2 cursor-pointer ${
                    theme === t.id ? 'bg-blue-100 border-blue-600 ring-2 ring-blue-500' : 'bg-white border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full ${t.color} shrink-0`} />
                  <span className="text-[11px] font-semibold text-gray-800">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dialog Footer */}
      <div className="bg-[#ECE9D8] border-t border-[#999] p-2.5 flex justify-end gap-2">
        <button
          onClick={() => playSound('click')}
          className="bg-[#ECE9D8] hover:bg-[#DDD8C7] text-black font-semibold px-4 py-1 rounded border border-[#999] shadow-xs cursor-pointer text-[11px]"
        >
          OK
        </button>
      </div>
    </div>
  );
};
