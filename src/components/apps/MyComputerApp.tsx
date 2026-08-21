import React, { useState } from 'react';
import { HardDrive, Disc, Folder, FileText, Download, ArrowLeft, ArrowUp, Upload, CheckCircle } from 'lucide-react';
import { VirtualFile, QemuConfig } from '../../types';
import { INITIAL_FILES } from '../../utils/virtualFS';
import { downloadTextFile, downloadBlob } from '../../utils/downloads';
import { playSound } from '../../utils/audio';

interface MyComputerAppProps {
  config: QemuConfig;
  onOpenApp?: (appId: any, props?: any) => void;
}

export const MyComputerApp: React.FC<MyComputerAppProps> = ({ config, onOpenApp }) => {
  const [currentPath, setCurrentPath] = useState<string>('My Computer');
  const [files, setFiles] = useState<VirtualFile[]>(INITIAL_FILES);
  const [selectedFile, setSelectedFile] = useState<VirtualFile | null>(null);

  const handleOpenDrive = (driveName: string) => {
    playSound('click');
    setCurrentPath(driveName);
  };

  const handleBack = () => {
    playSound('click');
    setCurrentPath('My Computer');
  };

  const handleDownloadFile = (f: VirtualFile) => {
    playSound('click');
    if (f.content) {
      downloadTextFile(f.name, f.content, f.type === 'bat' ? 'application/x-bat' : 'text/plain');
    }
  };

  return (
    <div id="my-computer-container" className="flex flex-col h-full bg-[#ECE9D8] text-black select-none text-[12px] font-sans overflow-hidden">
      {/* Explorer Toolbar */}
      <div className="flex items-center gap-2 p-1.5 bg-gradient-to-b from-[#ECE9D8] to-[#D8D4C8] border-b border-[#999]">
        <button
          onClick={handleBack}
          disabled={currentPath === 'My Computer'}
          className="flex items-center gap-1 px-2 py-1 rounded bg-[#ECE9D8] hover:bg-[#F5F3EC] disabled:opacity-40 border border-[#999] shadow-xs cursor-pointer text-[11px]"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-blue-600" />
          <span>Back</span>
        </button>

        <div className="flex-1 flex items-center bg-white border border-[#7F9DB9] rounded px-2 py-0.5 text-[11px]">
          <span className="text-gray-500 mr-1.5 font-semibold">Address:</span>
          <span className="font-mono text-gray-800">{currentPath}</span>
        </div>
      </div>

      {/* Explorer Body: Sidebar & Main List */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side Tasks Panel */}
        <div className="w-48 bg-gradient-to-b from-[#6B8BD7] to-[#7B9FE9] text-white p-2.5 space-y-3 overflow-y-auto hidden sm:block border-r border-[#4E6FB6]">
          <div className="bg-white/15 p-2 rounded-t-md border-b border-white/20">
            <h4 className="font-bold text-[12px] text-white drop-shadow">System Tasks</h4>
            <ul className="text-[11px] mt-1 space-y-1 text-blue-50">
              <li onClick={() => onOpenApp?.('system-properties')} className="hover:underline cursor-pointer">
                • View system info
              </li>
              <li onClick={() => onOpenApp?.('qemu-launcher')} className="hover:underline cursor-pointer">
                • Launch QEMU VM
              </li>
              <li onClick={() => onOpenApp?.('download-hub')} className="hover:underline cursor-pointer">
                • Download scripts
              </li>
            </ul>
          </div>

          <div className="bg-white/15 p-2 rounded-t-md border-b border-white/20">
            <h4 className="font-bold text-[12px] text-white drop-shadow">Other Places</h4>
            <ul className="text-[11px] mt-1 space-y-1 text-blue-50">
              <li onClick={() => setCurrentPath('My Computer')} className="hover:underline cursor-pointer">
                • My Computer
              </li>
              <li onClick={() => setCurrentPath('C:\\Documents and Settings\\Administrator')} className="hover:underline cursor-pointer">
                • My Documents
              </li>
            </ul>
          </div>
        </div>

        {/* File / Drive Grid */}
        <div className="flex-1 bg-white p-4 overflow-y-auto">
          {currentPath === 'My Computer' ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-[12px] text-[#003399] border-b border-[#003399]/30 pb-1 mb-2">
                  Hard Disk Drives
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div
                    onClick={() => handleOpenDrive('C:\\')}
                    className="p-2 border border-transparent hover:border-[#316AC5] hover:bg-[#C1D2EE]/30 rounded flex items-center gap-2.5 cursor-pointer"
                  >
                    <HardDrive className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-[12px]">Local Disk (C:)</div>
                      <div className="text-[10px] text-gray-500">{config.diskSizeGb} GB Virtual Drive</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[12px] text-[#003399] border-b border-[#003399]/30 pb-1 mb-2">
                  Devices with Removable Storage
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div
                    onClick={() => handleOpenDrive('D:\\ (CD-ROM)')}
                    className="p-2 border border-transparent hover:border-[#316AC5] hover:bg-[#C1D2EE]/30 rounded flex items-center gap-2.5 cursor-pointer"
                  >
                    <Disc className="w-8 h-8 text-blue-600 shrink-0" />
                    <div>
                      <div className="font-bold text-[12px]">CD Drive (D:)</div>
                      <div className="text-[10px] text-gray-500">{config.isoName || 'Windows XP CD'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    onClick={() => setSelectedFile(file)}
                    onDoubleClick={() => {
                      if (file.type === 'text' || file.type === 'bat') {
                        onOpenApp?.('notepad', { initialContent: file.content, fileName: file.name });
                      }
                    }}
                    className={`p-2 rounded border flex items-center justify-between gap-2 cursor-pointer ${
                      selectedFile?.id === file.id
                        ? 'bg-[#316AC5] text-white border-[#003B9E]'
                        : 'hover:bg-blue-50 border-gray-200 text-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-5 h-5 shrink-0" />
                      <div className="truncate">
                        <div className="font-semibold text-[11px] truncate">{file.name}</div>
                        <div className={`text-[10px] ${selectedFile?.id === file.id ? 'text-blue-100' : 'text-gray-500'}`}>
                          {file.size} bytes
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadFile(file);
                      }}
                      className="p-1 rounded hover:bg-black/20"
                      title="Download file to host PC"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {selectedFile && (
                <div className="mt-4 p-3 bg-gray-50 border border-gray-300 rounded text-[11px] space-y-1">
                  <div className="font-bold text-gray-900">Selected: {selectedFile.name}</div>
                  <div className="text-gray-600">Location: {selectedFile.path}</div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleDownloadFile(selectedFile)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1 rounded cursor-pointer"
                    >
                      Download to Host PC
                    </button>
                    <button
                      onClick={() => onOpenApp?.('notepad', { initialContent: selectedFile.content, fileName: selectedFile.name })}
                      className="bg-gray-200 hover:bg-gray-300 text-black px-3 py-1 rounded cursor-pointer"
                    >
                      Open in Notepad
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
