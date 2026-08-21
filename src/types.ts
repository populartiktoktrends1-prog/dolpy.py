export type AppId =
  | 'qemu-launcher'
  | 'download-hub'
  | 'ie6'
  | 'cmd'
  | 'notepad'
  | 'paint'
  | 'minesweeper'
  | 'pinball'
  | 'media-player'
  | 'my-computer'
  | 'system-properties'
  | 'control-panel'
  | 'iso-inspector';

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  props?: Record<string, any>;
}

export interface QemuConfig {
  isoPath: string;
  isoName: string;
  isoSize: number;
  memoryMb: number;
  cpuCores: number;
  cpuModel: string;
  vgaAdapter: 'std' | 'cirrus' | 'vmware' | 'qxl';
  networkAdapter: 'rtl8139' | 'e1000' | 'virtio-net-pci' | 'none';
  networkMode: 'user' | 'tap' | 'bridge';
  soundCard: 'ac97' | 'sb16' | 'hda' | 'none';
  diskPath: string;
  diskSizeGb: number;
  bootDevice: 'd' | 'c' | 'a';
  acceleration: 'whpx' | 'haxm' | 'kvm' | 'tcg' | 'auto';
  qemuExePath: string;
  enableKvm: boolean;
  enableRtcLocal: boolean;
  enableUsbTablet: boolean;
  fullscreen: boolean;
}

export interface VirtualFile {
  id: string;
  name: string;
  path: string;
  size: number;
  type: 'text' | 'image' | 'binary' | 'dir' | 'iso' | 'bat';
  content?: string;
  binaryData?: Uint8Array;
  lastModified: Date;
}

export type XpTheme = 'luna-blue' | 'royale-noir' | 'olive-green' | 'metallic-silver';
