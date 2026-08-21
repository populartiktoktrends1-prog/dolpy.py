import { VirtualFile } from '../types';

export const INITIAL_FILES: VirtualFile[] = [
  {
    id: 'f1',
    name: 'README_QEMU_LAUNCHER.txt',
    path: 'C:\\Documents and Settings\\Administrator\\Desktop\\README_QEMU_LAUNCHER.txt',
    size: 840,
    type: 'text',
    content: `=====================================================
  WINDOWS XP PROFESSIONAL VIRTUAL STATION & QEMU SUITE
=====================================================

Welcome to your Windows XP workstation environment!

HOW TO RUN REAL WINDOWS XP IN QEMU:
1. Open the "Windows XP QEMU Launcher" tool on your Desktop.
2. Select your Windows XP installation ISO file (e.g. en_win_xp_pro_n.iso).
3. Adjust RAM (1024MB recommended), CPU cores, and Virtual Hard Disk size.
4. Click "Download 1-Click Launch Kit" or "Download Python Launcher".
5. Run the downloaded script on your host system with QEMU installed!

Enjoy the retro experience!`,
    lastModified: new Date(2004, 7, 24, 12, 0)
  },
  {
    id: 'f2',
    name: 'Quick_Launch_XP.bat',
    path: 'C:\\Documents and Settings\\Administrator\\Desktop\\Quick_Launch_XP.bat',
    size: 512,
    type: 'bat',
    content: `@echo off\nqemu-system-i386.exe -cdrom en_win_xp_pro_n.iso -hda win_xp_drive.img -m 1024M -vga std -net nic,model=rtl8139 -net user -rtc base=localtime\npause`,
    lastModified: new Date(2004, 7, 24, 12, 0)
  },
  {
    id: 'f3',
    name: 'My Notes.txt',
    path: 'C:\\Documents and Settings\\Administrator\\My Documents\\My Notes.txt',
    size: 210,
    type: 'text',
    content: `Product Key Checklist:
- Windows XP Pro SP3 installation ready
- QEMU Hardware Acceleration: WHPX (Windows) / KVM (Linux)
- Virtual Hard Disk size: 10 GB
- Network: User Mode NAT enabled`,
    lastModified: new Date(2004, 7, 24, 14, 30)
  },
  {
    id: 'f4',
    name: 'boot.ini',
    path: 'C:\\boot.ini',
    size: 212,
    type: 'text',
    content: `[boot loader]
timeout=30
default=multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS
[operating systems]
multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS="Microsoft Windows XP Professional" /noexecute=optin /fastdetect`,
    lastModified: new Date(2004, 7, 24, 10, 0)
  },
  {
    id: 'f5',
    name: 'system.ini',
    path: 'C:\\WINDOWS\\system.ini',
    size: 340,
    type: 'text',
    content: `; for 16-bit app support
[drivers]
wave=mmdrv.dll
timer=timer.drv
[mci]
[driver32]
[386enh]
woafont=dosapp.fon
EGA80WOA.FON=EGA80WOA.FON
EGA40WOA.FON=EGA40WOA.FON
CGA80WOA.FON=CGA80WOA.FON
CGA40WOA.FON=CGA40WOA.FON`,
    lastModified: new Date(2004, 7, 24, 10, 0)
  }
];
