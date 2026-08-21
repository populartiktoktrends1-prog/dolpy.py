import React, { useState } from 'react';
import { Play, Download, HardDrive, Disc, Cpu, Monitor, Wifi, Volume2, Folder, CheckCircle, FileCode, Package, RefreshCw, Terminal, ExternalLink, Settings2, Info } from 'lucide-react';
import { QemuConfig } from '../../types';
import { downloadTextFile, generateBatchScript, generateBashScript, generatePythonScript, generateSetupZipBundle, downloadBlob, generateBlankDiskImage } from '../../utils/downloads';
import { playSound } from '../../utils/audio';

interface QemuLauncherAppProps {
  config: QemuConfig;
  onUpdateConfig: (newConfig: Partial<QemuConfig>) => void;
  onInspectIso: () => void;
  onOpenApp?: (appId: any, props?: any) => void;
}

export const QemuLauncherApp: React.FC<QemuLauncherAppProps> = ({
  config,
  onUpdateConfig,
  onInspectIso,
  onOpenApp
}) => {
  const [activeTab, setActiveTab] = useState<'main' | 'hardware' | 'command' | 'downloads'>('main');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [diskNotice, setDiskNotice] = useState('');
  const [isZipping, setIsZipping] = useState(false);

  // Generate live command
  const generatedCommand = `qemu-system-i386.exe ^
  -cdrom "${config.isoPath || 'en_win_xp_pro_n.iso'}" ^
  -hda "${config.diskPath || 'win_xp_drive.img'}" ^
  -boot ${config.bootDevice} ^
  -m ${config.memoryMb}M ^
  -smp ${config.cpuCores} ^
  -vga ${config.vgaAdapter} ^
  ${config.soundCard !== 'none' ? `-audiodev dsound,id=snd0 -device ${config.soundCard === 'ac97' ? 'AC97' : 'sb16'},audiodev=snd0 ^` : ''}
  ${config.networkAdapter !== 'none' ? `-net nic,model=${config.networkAdapter} -net user ^` : ''}
  ${config.acceleration !== 'tcg' ? `-accel ${config.acceleration} ^` : ''}
  -rtc base=localtime ${config.enableUsbTablet ? '^ \n  -usb -device usb-tablet' : ''}`;

  const handleStartSimulatedXp = () => {
    playSound('startup');
    setIsSimulating(true);
    setSimLogs([
      `[QEMU 8.2.0] Initializing x86 CPU core (pentium3 / host)...`,
      `[Memory] Allocating ${config.memoryMb} MB physical RAM...`,
      `[Storage] Mounting primary CD-ROM: ${config.isoName || config.isoPath}...`,
      `[Storage] Attaching primary Master Drive: ${config.diskPath || 'win_xp_drive.img'} (${config.diskSizeGb} GB)...`,
      `[Display] Setting up ${config.vgaAdapter.toUpperCase()} display adapter (1024x768 32-bit)...`,
      `[Network] Initializing ${config.networkAdapter.toUpperCase()} with User NAT (10.0.2.15)...`,
      `[Audio] Initialized ${config.soundCard.toUpperCase()} audio controller...`,
      `[BIOS] SeaBIOS (version rel-1.16.3-0-ga6ef603) booting from CD-ROM (${config.bootDevice.toUpperCase()})...`,
      `[Windows Setup] Press any key to boot from CD.....`,
      `[NT Kernel] Windows Setup is inspecting your computer's hardware configuration...`,
      `[NT Kernel] Loading Windows Executive and HAL...`,
      `[Status] Windows XP Environment successfully running!`
    ]);
  };

  const handleDownloadBatch = () => {
    playSound('click');
    const content = generateBatchScript(config);
    downloadTextFile('Launch_Windows_XP.bat', content, 'application/x-bat');
  };

  const handleDownloadPython = () => {
    playSound('click');
    const content = generatePythonScript(config);
    downloadTextFile('win_xp_launcher.py', content, 'text/x-python');
  };

  const handleDownloadBash = () => {
    playSound('click');
    const content = generateBashScript(config);
    downloadTextFile('Launch_Windows_XP.sh', content, 'application/x-sh');
  };

  const handleDownloadZip = async () => {
    playSound('click');
    setIsZipping(true);
    try {
      const blob = await generateSetupZipBundle(config);
      downloadBlob('Windows_XP_QEMU_Kit.zip', blob);
      playSound('tada');
    } catch (e) {
      console.error(e);
    } finally {
      setIsZipping(false);
    }
  };

  const handleCreateAndDownloadDisk = () => {
    playSound('click');
    const blob = generateBlankDiskImage(512);
    downloadBlob('win_xp_drive.img', blob);
    setDiskNotice(`Created virtual disk image 'win_xp_drive.img' (MBR Partition Table ready).`);
    setTimeout(() => setDiskNotice(''), 4000);
  };

  const handleIsoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdateConfig({
        isoPath: file.name,
        isoName: file.name,
        isoSize: file.size
      });
      playSound('hardware');
    }
  };

  return (
    <div id="qemu-launcher-container" className="flex flex-col h-full bg-[#ECE9D8] text-[#0C1E38] select-none text-[12px] font-sans">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0055EA] via-[#3882F6] to-[#0055EA] text-white p-3 flex items-center justify-between border-b border-[#003B9E] shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center p-1 border border-white/40 shadow-inner">
            <Monitor className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-[14px] leading-tight tracking-wide drop-shadow">
              Windows XP QEMU Emulator Launcher
            </h1>
            <p className="text-[11px] text-blue-100 opacity-90">
              Launch Real Windows XP on QEMU / Export 1-Click Launchers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenApp?.('download-hub')}
            className="flex items-center gap-1.5 bg-[#FFBF00] hover:bg-[#FFD700] text-black font-semibold px-2.5 py-1 rounded text-[11px] border border-[#B8860B] shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Hub
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 px-3 pt-2 bg-[#D4D0C8] border-b border-[#999]">
        <button
          onClick={() => setActiveTab('main')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer transition-colors ${
            activeTab === 'main'
              ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]'
              : 'bg-[#DCD8CF] border-transparent hover:bg-[#E4E0D7] text-gray-700'
          }`}
        >
          🪟 Launcher & ISO
        </button>
        <button
          onClick={() => setActiveTab('hardware')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer transition-colors ${
            activeTab === 'hardware'
              ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]'
              : 'bg-[#DCD8CF] border-transparent hover:bg-[#E4E0D7] text-gray-700'
          }`}
        >
          ⚙️ Virtual Hardware
        </button>
        <button
          onClick={() => setActiveTab('command')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer transition-colors ${
            activeTab === 'command'
              ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]'
              : 'bg-[#DCD8CF] border-transparent hover:bg-[#E4E0D7] text-gray-700'
          }`}
        >
          📟 QEMU Command
        </button>
        <button
          onClick={() => setActiveTab('downloads')}
          className={`px-3 py-1.5 rounded-t font-semibold text-[11px] border-t border-x cursor-pointer transition-colors ${
            activeTab === 'downloads'
              ? 'bg-[#ECE9D8] border-[#999] border-b-transparent text-blue-900 -mb-[1px]'
              : 'bg-[#DCD8CF] border-transparent hover:bg-[#E4E0D7] text-gray-700'
          }`}
        >
          📥 Real Downloads & Scripts
        </button>
      </div>

      {/* Main Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'main' && (
          <div className="space-y-4">
            {/* ISO Selector Box */}
            <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Disc className="w-4 h-4 text-blue-600" />
                  <label className="font-bold text-[12px] text-gray-800">
                    Windows XP Installation ISO Image:
                  </label>
                </div>
                <button
                  onClick={onInspectIso}
                  className="text-[11px] text-blue-600 hover:text-blue-800 underline flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  Inspect ISO Details
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={config.isoPath}
                  onChange={(e) => onUpdateConfig({ isoPath: e.target.value, isoName: e.target.value })}
                  placeholder="en_win_xp_pro_n.iso"
                  className="flex-1 px-2.5 py-1.5 text-[12px] border border-[#7F9DB9] rounded bg-[#FAFAFA] focus:bg-white focus:outline-blue-500 font-mono"
                />
                <label className="flex items-center gap-1 bg-[#ECE9D8] hover:bg-[#DDD8C7] text-black px-3 py-1.5 rounded border border-[#7A7A7A] shadow-xs cursor-pointer font-medium text-[11px]">
                  <Folder className="w-3.5 h-3.5 text-yellow-600" />
                  Browse...
                  <input
                    type="file"
                    accept=".iso,.img,.vhd"
                    className="hidden"
                    onChange={handleIsoFileSelect}
                  />
                </label>
              </div>

              <div className="text-[11px] text-gray-500 flex items-center justify-between">
                <span>Default: <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-700">en_win_xp_pro_n.iso</code></span>
                {config.isoSize > 0 && (
                  <span className="text-emerald-700 font-medium">Selected file size: {(config.isoSize / (1024 * 1024)).toFixed(1)} MB</span>
                )}
              </div>
            </div>

            {/* Virtual Hard Disk Box */}
            <div className="bg-white p-3.5 rounded border border-[#7F9DB9] shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-emerald-600" />
                  <label className="font-bold text-[12px] text-gray-800">
                    Virtual Hard Disk Drive (C: Drive):
                  </label>
                </div>
                <span className="text-[11px] text-gray-500">Size: {config.diskSizeGb} GB</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={config.diskPath}
                  onChange={(e) => onUpdateConfig({ diskPath: e.target.value })}
                  placeholder="win_xp_drive.img"
                  className="flex-1 px-2.5 py-1.5 text-[12px] border border-[#7F9DB9] rounded bg-[#FAFAFA] focus:bg-white focus:outline-blue-500 font-mono"
                />
                <button
                  onClick={handleCreateAndDownloadDisk}
                  className="flex items-center gap-1 bg-[#4CAF50] hover:bg-[#43A047] text-white px-3 py-1.5 rounded border border-[#2E7D32] shadow-xs cursor-pointer font-medium text-[11px]"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  Download Blank Disk ({config.diskSizeGb}GB)
                </button>
              </div>

              {diskNotice && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded text-[11px] flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {diskNotice}
                </div>
              )}
            </div>

            {/* Launch Actions (Replicating user's Python Tkinter button + Web Run) */}
            <div className="p-4 bg-gradient-to-b from-[#EBF3FF] to-[#D5E6FF] border border-[#7F9DB9] rounded-lg shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <button
                  id="btn-launch-qemu-full"
                  onClick={handleStartSimulatedXp}
                  className="flex-1 flex items-center justify-center gap-2.5 bg-gradient-to-b from-[#2E7D32] via-[#388E3C] to-[#1B5E20] hover:from-[#388E3C] hover:to-[#2E7D32] text-white font-bold py-3 px-4 rounded-md shadow-md hover:shadow-lg active:scale-[0.99] border border-[#144718] cursor-pointer text-[13px]"
                >
                  <Play className="w-5 h-5 fill-white" />
                  ▶ SPUSTIŤ PLNY WINDOWS XP (TEST RUN)
                </button>

                <button
                  onClick={handleDownloadBatch}
                  className="flex items-center justify-center gap-2 bg-gradient-to-b from-[#0055EA] to-[#003B9E] hover:from-[#1E6BFF] hover:to-[#0055EA] text-white font-bold py-3 px-4 rounded-md shadow-md border border-[#002B73] cursor-pointer text-[12px]"
                >
                  <Download className="w-4 h-4" />
                  Download .BAT
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-gray-600 pt-1">
                <span>⚡ RAM: <strong>{config.memoryMb} MB</strong></span>
                <span>🖥️ Display: <strong>{config.vgaAdapter.toUpperCase()}</strong></span>
                <span>🌐 Network: <strong>{config.networkAdapter.toUpperCase()}</strong></span>
                <span>🔊 Audio: <strong>{config.soundCard.toUpperCase()}</strong></span>
              </div>
            </div>

            {/* Virtual Console / Execution Window */}
            {isSimulating && (
              <div className="bg-black text-green-400 p-3 rounded font-mono text-[11px] border border-gray-700 shadow-inner max-h-48 overflow-y-auto space-y-1">
                <div className="flex items-center justify-between pb-1 border-b border-gray-800 text-gray-400 text-[10px]">
                  <span>QEMU Emulator Console Output (v86/qemu-system-i386)</span>
                  <button onClick={() => setIsSimulating(false)} className="text-red-400 hover:text-red-300">Close</button>
                </div>
                {simLogs.map((log, i) => (
                  <div key={i} className="leading-tight">{log}</div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'hardware' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded border border-[#7F9DB9] space-y-4">
              <h3 className="font-bold text-[13px] text-blue-900 border-b pb-1 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600" />
                Virtual Machine Hardware Specifications
              </h3>

              {/* RAM Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold text-[12px]">
                  <span>Allocated RAM (Memory):</span>
                  <span className="text-blue-700">{config.memoryMb} MB</span>
                </div>
                <input
                  type="range"
                  min="256"
                  max="4096"
                  step="256"
                  value={config.memoryMb}
                  onChange={(e) => onUpdateConfig({ memoryMb: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-gray-500">
                  <span>256 MB (Legacy)</span>
                  <span>512 MB</span>
                  <span>1024 MB (Recommended)</span>
                  <span>2048 MB</span>
                  <span>4096 MB</span>
                </div>
              </div>

              {/* CPU Cores */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold text-[12px]">
                  <span>CPU Cores (SMP):</span>
                  <span className="text-blue-700">{config.cpuCores} Core(s)</span>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 4, 8].map((cores) => (
                    <button
                      key={cores}
                      onClick={() => onUpdateConfig({ cpuCores: cores })}
                      className={`flex-1 py-1.5 rounded border text-[11px] font-semibold cursor-pointer ${
                        config.cpuCores === cores
                          ? 'bg-blue-600 text-white border-blue-700'
                          : 'bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-800'
                      }`}
                    >
                      {cores} {cores === 1 ? 'Core' : 'Cores'}
                    </button>
                  ))}
                </div>
              </div>

              {/* VGA Display Adapter */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="font-semibold block mb-1">VGA Video Adapter:</label>
                  <select
                    value={config.vgaAdapter}
                    onChange={(e) => onUpdateConfig({ vgaAdapter: e.target.value as any })}
                    className="w-full p-1.5 border border-[#7F9DB9] rounded bg-white"
                  >
                    <option value="std">Standard VGA (-vga std) [Recommended]</option>
                    <option value="cirrus">Cirrus Logic CLGD 5446 (-vga cirrus)</option>
                    <option value="vmware">VMware SVGA-II (-vga vmware)</option>
                    <option value="qxl">QXL Paravirtualized (-vga qxl)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Network Card (NIC):</label>
                  <select
                    value={config.networkAdapter}
                    onChange={(e) => onUpdateConfig({ networkAdapter: e.target.value as any })}
                    className="w-full p-1.5 border border-[#7F9DB9] rounded bg-white"
                  >
                    <option value="rtl8139">Realtek RTL8139 (Native XP Driver) [Best]</option>
                    <option value="e1000">Intel Gigabit PRO/1000 (-net e1000)</option>
                    <option value="virtio-net-pci">VirtIO Network PCI (High Performance)</option>
                    <option value="none">Disabled (No Network)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Audio / Sound Hardware:</label>
                  <select
                    value={config.soundCard}
                    onChange={(e) => onUpdateConfig({ soundCard: e.target.value as any })}
                    className="w-full p-1.5 border border-[#7F9DB9] rounded bg-white"
                  >
                    <option value="ac97">Realtek AC97 Audio (Windows XP Native)</option>
                    <option value="sb16">Sound Blaster 16 (sb16)</option>
                    <option value="hda">Intel High Definition Audio (HDA)</option>
                    <option value="none">Disabled (Mute)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Boot Priority:</label>
                  <select
                    value={config.bootDevice}
                    onChange={(e) => onUpdateConfig({ bootDevice: e.target.value as any })}
                    className="w-full p-1.5 border border-[#7F9DB9] rounded bg-white"
                  >
                    <option value="d">Boot from CD-ROM First (Installation)</option>
                    <option value="c">Boot from Hard Disk C: First</option>
                    <option value="a">Boot from Floppy Disk A:</option>
                  </select>
                </div>
              </div>

              {/* Additional Options */}
              <div className="pt-2 border-t space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.enableUsbTablet}
                    onChange={(e) => onUpdateConfig({ enableUsbTablet: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Enable Absolute USB Tablet Pointer (seamless mouse without capture lock)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.enableRtcLocal}
                    onChange={(e) => onUpdateConfig({ enableRtcLocal: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Synchronize Host RTC Clock (`-rtc base=localtime`)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'command' && (
          <div className="space-y-3">
            <div className="bg-white p-3 rounded border border-[#7F9DB9] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[12px] flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-blue-600" />
                  Exact Generated QEMU CLI Command:
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedCommand);
                    playSound('click');
                  }}
                  className="text-[11px] bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded border border-blue-300 cursor-pointer"
                >
                  Copy Command
                </button>
              </div>

              <pre className="bg-[#1e1e1e] text-[#00ffcc] p-3 rounded text-[11px] font-mono overflow-x-auto whitespace-pre">
                {generatedCommand}
              </pre>
            </div>

            <div className="bg-blue-50 p-3 rounded border border-blue-200 text-[11px] text-blue-900 space-y-1">
              <p className="font-bold">💡 How to execute on your local Windows PC:</p>
              <p>1. Ensure QEMU is installed (usually at <code>C:\Program Files\qemu</code>).</p>
              <p>2. Open Windows Terminal / PowerShell or Command Prompt.</p>
              <p>3. Paste and run the command above in the directory containing your ISO file.</p>
            </div>
          </div>
        )}

        {activeTab === 'downloads' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Python Launcher */}
              <div className="bg-white p-3.5 rounded border border-[#7F9DB9] flex flex-col justify-between space-y-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-yellow-600" />
                    <h4 className="font-bold text-[12px]">Python Tkinter Launcher</h4>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    Standalone Python application (`win_xp_launcher.py`) with Tkinter GUI, auto QEMU detection, and ISO browser.
                  </p>
                </div>
                <button
                  onClick={handleDownloadPython}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#FFBF00] hover:bg-[#FFD700] text-black font-bold py-2 rounded text-[11px] border border-[#B8860B] cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download win_xp_launcher.py
                </button>
              </div>

              {/* Windows Batch */}
              <div className="bg-white p-3.5 rounded border border-[#7F9DB9] flex flex-col justify-between space-y-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-blue-600" />
                    <h4 className="font-bold text-[12px]">Windows 1-Click Batch File</h4>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    Double-click batch file (`Launch_Windows_XP.bat`) that creates virtual disk and boots QEMU automatically.
                  </p>
                </div>
                <button
                  onClick={handleDownloadBatch}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#0055EA] hover:bg-[#0046C4] text-white font-bold py-2 rounded text-[11px] border border-[#003B9E] cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Launch_Windows_XP.bat
                </button>
              </div>

              {/* Linux / Mac Bash */}
              <div className="bg-white p-3.5 rounded border border-[#7F9DB9] flex flex-col justify-between space-y-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-purple-600" />
                    <h4 className="font-bold text-[12px]">Linux & macOS Shell Script</h4>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    Bash script (`Launch_Windows_XP.sh`) with auto KVM hardware virtualization accelerator detection.
                  </p>
                </div>
                <button
                  onClick={handleDownloadBash}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#673AB7] hover:bg-[#5E35B1] text-white font-bold py-2 rounded text-[11px] border border-[#4527A0] cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Launch_Windows_XP.sh
                </button>
              </div>

              {/* Complete ZIP Pack */}
              <div className="bg-white p-3.5 rounded border border-[#7F9DB9] flex flex-col justify-between space-y-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-600" />
                    <h4 className="font-bold text-[12px]">Complete QEMU Setup ZIP Pack</h4>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    All launchers (Batch, Python, PowerShell, Bash), JSON configuration, and comprehensive installation README guide.
                  </p>
                </div>
                <button
                  onClick={handleDownloadZip}
                  disabled={isZipping}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#2E7D32] hover:bg-[#388E3C] text-white font-bold py-2 rounded text-[11px] border border-[#1B5E20] cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isZipping ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  {isZipping ? 'Generating ZIP...' : 'Download Windows_XP_QEMU_Kit.zip'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-[#ECE9D8] border-t border-[#999] px-3 py-1 text-[11px] text-gray-600 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Ready to launch or download</span>
        </div>
        <span>Target: <strong>i386 (32-bit Windows XP)</strong></span>
      </div>
    </div>
  );
};
