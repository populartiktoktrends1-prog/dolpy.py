import React, { useState } from 'react';
import { Disc, CheckCircle, AlertTriangle, FileCode, Check, Upload, ArrowRight, X } from 'lucide-react';
import { inspectIsoFile, IsoInspectionResult } from '../../utils/isoValidator';
import { QemuConfig } from '../../types';
import { playSound } from '../../utils/audio';

interface IsoInspectorModalProps {
  onClose: () => void;
  onApplyConfig: (updates: Partial<QemuConfig>) => void;
}

export const IsoInspectorModal: React.FC<IsoInspectorModalProps> = ({ onClose, onApplyConfig }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<IsoInspectionResult | null>(null);

  const processFile = async (file: File) => {
    setIsLoading(true);
    try {
      const res = await inspectIsoFile(file);
      setResult(res);
      playSound('hardware');
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleApply = () => {
    if (!result) return;
    playSound('click');
    onApplyConfig({
      isoPath: result.fileName,
      isoName: result.fileName,
      isoSize: result.fileSize,
      memoryMb: result.suggestedRamMb,
      diskSizeGb: result.suggestedDiskGb
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#ECE9D8] border-2 border-[#0055EA] rounded-t-lg shadow-2xl w-full max-w-lg overflow-hidden text-[12px] font-sans text-black">
        {/* Titlebar */}
        <div className="bg-gradient-to-r from-[#0055EA] to-[#3B8EED] text-white px-3 py-1.5 flex items-center justify-between font-bold">
          <div className="flex items-center gap-2">
            <Disc className="w-4 h-4" />
            <span>ISO Image Inspector & Boot Validator</span>
          </div>
          <button
            onClick={onClose}
            className="w-5 h-5 bg-[#E81123] hover:bg-[#F1707A] text-white rounded flex items-center justify-center cursor-pointer text-[11px]"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed p-6 rounded-lg text-center transition-colors ${
              isDragging ? 'border-blue-600 bg-blue-50' : 'border-gray-400 bg-white hover:bg-gray-50'
            }`}
          >
            <Disc className="w-10 h-10 text-blue-600 mx-auto mb-2" />
            <p className="font-bold text-[13px] text-gray-800">
              Drag & Drop your Windows XP / ReactOS ISO file here
            </p>
            <p className="text-[11px] text-gray-500 mt-1">
              Supports .ISO, .IMG, .VHD images
            </p>

            <label className="mt-3 inline-block bg-[#0055EA] hover:bg-[#0046C4] text-white font-bold px-4 py-1.5 rounded cursor-pointer shadow-xs">
              <span>Select File from PC</span>
              <input
                type="file"
                accept=".iso,.img,.bin,.vhd"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processFile(f);
                }}
              />
            </label>
          </div>

          {isLoading && (
            <div className="p-4 text-center text-blue-700 font-semibold">
              Inspecting ISO 9660 Volume Descriptor sectors...
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="bg-white p-3.5 rounded border border-[#7F9DB9] space-y-2.5">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="font-bold text-[13px] text-blue-900 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  {result.fileName}
                </div>
                <span className="text-[11px] text-gray-600 font-medium">{result.formattedSize}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-gray-500 block">Volume ID:</span>
                  <span className="font-mono font-bold text-gray-800">{result.volumeId}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">System Type:</span>
                  <span className="font-mono font-bold text-gray-800">{result.systemId}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Boot Status:</span>
                  <span className={`font-bold ${result.isBootable ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {result.isBootable ? '✓ Bootable (El Torito)' : 'Standard ISO'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Recommended RAM:</span>
                  <span className="font-bold text-blue-700">{result.suggestedRamMb} MB</span>
                </div>
              </div>

              <div className="pt-2 border-t text-[11px] text-gray-600 space-y-1">
                {result.details.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleApply}
                  className="w-full bg-gradient-to-b from-[#2E7D32] to-[#1B5E20] hover:from-[#388E3C] hover:to-[#2E7D32] text-white font-bold py-2 rounded text-[12px] cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Apply & Auto-Configure QEMU Launcher
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
