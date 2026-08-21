import React, { useState } from 'react';
import { Download, Package, FileCode, Terminal, HardDrive, ExternalLink, Check, Copy, Shield, Disc, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { QemuConfig } from '../../types';
import { downloadTextFile, generateBatchScript, generateBashScript, generatePythonScript, generateSetupZipBundle, downloadBlob, generateBlankDiskImage } from '../../utils/downloads';
import { playSound } from '../../utils/audio';

interface DownloadCenterAppProps {
  config: QemuConfig;
}

export const DownloadCenterApp: React.FC<DownloadCenterAppProps> = ({ config }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [diskSizeMb, setDiskSizeMb] = useState<number>(512);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    playSound('click');
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownloadZip = async () => {
    playSound('click');
    const blob = await generateSetupZipBundle(config);
    downloadBlob('Windows_XP_QEMU_Kit.zip', blob);
    playSound('tada');
  };

  return (
    <div id="download-center-app" className="flex flex-col h-full bg-[#ECE9D8] text-[#0C1E38] select-none text-[12px] font-sans overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#2B579A] via-[#1E7145] to-[#2B579A] text-white p-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center p-1 border border-white/40 shadow-inner">
            <Download className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-[14px] leading-tight drop-shadow">
              Windows XP Emulation & Download Station
            </h2>
            <p className="text-[11px] text-emerald-100">
              Download launch scripts, Python GUI, virtual disk images, and tools
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Featured 1-Click ZIP Download */}
        <div className="bg-gradient-to-br from-[#EBF5FB] to-[#D4E6F1] border-2 border-[#2980B9] p-4 rounded-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-1.5 bg-[#2980B9] text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
              ⭐ Recommended
            </div>
            <h3 className="font-bold text-[14px] text-[#1B4F72]">
              All-In-One Windows XP QEMU Suite (.ZIP)
            </h3>
            <p className="text-[11px] text-[#2C3E50] leading-relaxed">
              Includes Python GUI launcher (`win_xp_launcher.py`), Windows `.BAT`, Linux `.SH`, PowerShell script, hardware config file, and setup instructions.
            </p>
          </div>
          <button
            onClick={handleDownloadZip}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#27AE60] hover:bg-[#219955] text-white font-bold py-2.5 px-5 rounded-md shadow-md hover:shadow-lg transition-all cursor-pointer text-[12px] shrink-0 border border-[#1E8449]"
          >
            <Package className="w-4 h-4" />
            Download Complete Kit (.ZIP)
          </button>
        </div>

        {/* Individual Download Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Python Launcher */}
          <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-xs flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[13px] flex items-center gap-1.5 text-blue-900">
                  <FileCode className="w-4 h-4 text-yellow-600" />
                  win_xp_launcher.py
                </span>
                <span className="text-[10px] bg-yellow-100 text-yellow-800 font-semibold px-1.5 py-0.5 rounded">
                  Python GUI
                </span>
              </div>
              <p className="text-[11px] text-gray-600">
                Ready-to-run Python script with Tkinter window, ISO selector, disk creator, and QEMU process launcher.
              </p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                downloadTextFile('win_xp_launcher.py', generatePythonScript(config), 'text/x-python');
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-[#F39C12] hover:bg-[#D68910] text-white font-bold py-2 rounded text-[11px] border border-[#B9770E] cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download win_xp_launcher.py
            </button>
          </div>

          {/* Windows Batch File */}
          <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-xs flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[13px] flex items-center gap-1.5 text-blue-900">
                  <Terminal className="w-4 h-4 text-blue-600" />
                  Launch_Windows_XP.bat
                </span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-semibold px-1.5 py-0.5 rounded">
                  Windows CMD
                </span>
              </div>
              <p className="text-[11px] text-gray-600">
                Double-click batch file for Windows. Detects QEMU in Program Files, auto-creates virtual disk, and starts VM.
              </p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                downloadTextFile('Launch_Windows_XP.bat', generateBatchScript(config), 'application/x-bat');
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-[#2980B9] hover:bg-[#2471A3] text-white font-bold py-2 rounded text-[11px] border border-[#1B4F72] cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Launch_Windows_XP.bat
            </button>
          </div>

          {/* Linux / Mac Bash */}
          <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-xs flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[13px] flex items-center gap-1.5 text-blue-900">
                  <Terminal className="w-4 h-4 text-purple-600" />
                  Launch_Windows_XP.sh
                </span>
                <span className="text-[10px] bg-purple-100 text-purple-800 font-semibold px-1.5 py-0.5 rounded">
                  Linux / macOS
                </span>
              </div>
              <p className="text-[11px] text-gray-600">
                Bash script with hardware KVM acceleration support for Linux and macOS virtualization.
              </p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                downloadTextFile('Launch_Windows_XP.sh', generateBashScript(config), 'application/x-sh');
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-[#8E44AD] hover:bg-[#7D3C98] text-white font-bold py-2 rounded text-[11px] border border-[#5B2C6F] cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Launch_Windows_XP.sh
            </button>
          </div>

          {/* Raw Virtual Disk Image */}
          <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-xs flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[13px] flex items-center gap-1.5 text-blue-900">
                  <HardDrive className="w-4 h-4 text-emerald-600" />
                  win_xp_drive.img
                </span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-1.5 py-0.5 rounded">
                  Raw Disk Image
                </span>
              </div>
              <p className="text-[11px] text-gray-600">
                Generate and download a clean virtual hard disk with standard Master Boot Record partition structure.
              </p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                downloadBlob('win_xp_drive.img', generateBlankDiskImage(diskSizeMb));
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-[#27AE60] hover:bg-[#219955] text-white font-bold py-2 rounded text-[11px] border border-[#1E8449] cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Blank win_xp_drive.img
            </button>
          </div>
        </div>

        {/* Official Software Repositories & Utilities */}
        <div className="bg-white p-4 rounded border border-[#7F9DB9] shadow-xs space-y-3">
          <h3 className="font-bold text-[13px] text-blue-900 flex items-center gap-1.5 border-b pb-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            Official QEMU Software & OS Resources
          </h3>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded border border-gray-200">
              <div className="space-y-0.5">
                <div className="font-bold text-[12px] flex items-center gap-1.5 text-gray-900">
                  QEMU Official for Windows (x64 / x86)
                </div>
                <div className="text-[11px] text-gray-600">
                  Official Windows binaries and installer maintained by Stefan Weil / QEMU Project.
                </div>
              </div>
              <a
                href="https://qemu.weilnetz.de/w64/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-[11px] font-semibold cursor-pointer shrink-0"
              >
                <span>Download Page</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded border border-gray-200">
              <div className="space-y-0.5">
                <div className="font-bold text-[12px] flex items-center gap-1.5 text-gray-900">
                  ReactOS (Open Source Windows XP Alternative)
                </div>
                <div className="text-[11px] text-gray-600">
                  Free, open-source operating system architected to be 100% binary compatible with Windows XP/2003.
                </div>
              </div>
              <a
                href="https://reactos.org/download/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded text-[11px] font-semibold cursor-pointer shrink-0"
              >
                <span>ReactOS ISOs</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded border border-gray-200">
              <div className="space-y-0.5">
                <div className="font-bold text-[12px] flex items-center gap-1.5 text-gray-900">
                  FreeDOS (Bootable x86 DOS ISO & Floppy)
                </div>
                <div className="text-[11px] text-gray-600">
                  Full DOS environment for flashing BIOS, running retro games and diagnostic utilities.
                </div>
              </div>
              <a
                href="https://freedos.org/download/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded text-[11px] font-semibold cursor-pointer shrink-0"
              >
                <span>FreeDOS ISO</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Step by Step Guide */}
        <div className="bg-[#FFFFE1] p-3.5 rounded border border-[#E6DB55] text-[#554E00] space-y-2 text-[11px]">
          <h4 className="font-bold text-[12px] text-black flex items-center gap-1.5">
            📖 3-Step Setup Instructions:
          </h4>
          <ol className="list-decimal list-inside space-y-1 text-gray-800">
            <li><strong>Install QEMU</strong> on your PC from the official link above (e.g. <code>C:\Program Files\qemu</code>).</li>
            <li><strong>Download the Launch Kit</strong> and place it in the same directory as your <code>en_win_xp_pro_n.iso</code>.</li>
            <li><strong>Double click</strong> <code>Launch_Windows_XP.bat</code> or run <code>python win_xp_launcher.py</code>!</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
