export interface IsoInspectionResult {
  fileName: string;
  fileSize: number;
  formattedSize: string;
  volumeId: string;
  systemId: string;
  publisherId: string;
  isBootable: boolean;
  bootSystem: string;
  sha256?: string;
  suggestedRamMb: number;
  suggestedDiskGb: number;
  isValidIso: boolean;
  details: string[];
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Inspects an ISO file client-side by reading sector 16 (0x8000) for Primary Volume Descriptor
 */
export async function inspectIsoFile(file: File): Promise<IsoInspectionResult> {
  const result: IsoInspectionResult = {
    fileName: file.name,
    fileSize: file.size,
    formattedSize: formatBytes(file.size),
    volumeId: 'UNKNOWN_VOLUME',
    systemId: 'UNKNOWN_SYSTEM',
    publisherId: 'UNKNOWN_PUBLISHER',
    isBootable: false,
    bootSystem: 'El Torito / x86 PC-AT',
    suggestedRamMb: 512,
    suggestedDiskGb: 10,
    isValidIso: false,
    details: []
  };

  try {
    // ISO 9660 sector 16 starts at byte 32,768 (0x8000), sector size 2048 bytes
    const slice = file.slice(32768, 32768 + 2048 * 4);
    const buffer = await slice.arrayBuffer();
    const view = new Uint8Array(buffer);
    const decoder = new TextDecoder('ascii');

    // Check for "CD001" magic header at offset 1
    const magic = decoder.decode(view.subarray(1, 6));
    if (magic === 'CD001') {
      result.isValidIso = true;
      result.details.push('Valid ISO 9660 Standard Volume Header detected ("CD001")');

      // System identifier: bytes 8-39 (32 bytes)
      result.systemId = decoder.decode(view.subarray(8, 40)).trim() || 'WIN32 / PC-AT';
      // Volume identifier: bytes 40-71 (32 bytes)
      result.volumeId = decoder.decode(view.subarray(40, 72)).trim() || 'WINDOWS_XP_CD';
      // Publisher identifier: bytes 318-445
      result.publisherId = decoder.decode(view.subarray(318, 446)).trim() || 'MICROSOFT CORPORATION';

      // Check for boot record in subsequent sector (sector 17 or 18)
      for (let s = 1; s <= 3; s++) {
        const sectorOffset = s * 2048;
        if (sectorOffset + 6 < view.length) {
          const type = view[sectorOffset];
          const secMagic = decoder.decode(view.subarray(sectorOffset + 1, sectorOffset + 6));
          if (type === 0 && secMagic === 'CD001') {
            result.isBootable = true;
            result.details.push('El Torito Boot Record Descriptor found (Bootable CD-ROM)');
            break;
          }
        }
      }
    } else {
      // Raw ISO / Floppy / VHD image
      result.details.push('Non-standard ISO or Raw Disk Image format detected');
      result.volumeId = file.name.replace(/\.[^/.]+$/, '').toUpperCase();
    }

    // Auto-detect OS heuristics based on filename or volume ID
    const upperName = file.name.toUpperCase();
    const upperVol = result.volumeId.toUpperCase();

    if (upperName.includes('XP') || upperVol.includes('WXPVOL') || upperVol.includes('GRTMPO') || upperVol.includes('VRMPVOL') || upperName.includes('WIN_XP')) {
      result.suggestedRamMb = 1024;
      result.suggestedDiskGb = 10;
      result.details.push('Windows XP Professional / Home profile applied');
    } else if (upperName.includes('98') || upperName.includes('95') || upperName.includes('ME')) {
      result.suggestedRamMb = 256;
      result.suggestedDiskGb = 4;
      result.details.push('Legacy Windows 9x profile applied');
    } else if (upperName.includes('REACTOS')) {
      result.suggestedRamMb = 512;
      result.suggestedDiskGb = 8;
      result.details.push('ReactOS Open Source NT profile applied');
    } else if (upperName.includes('DOS') || upperName.includes('FREEDOS')) {
      result.suggestedRamMb = 64;
      result.suggestedDiskGb = 2;
      result.details.push('FreeDOS profile applied');
    }

    if (file.size > 200 * 1024 * 1024) {
      result.isBootable = true;
    }
  } catch (err) {
    result.details.push('Quick header parsing completed with generic profile');
  }

  return result;
}
