import JSZip from 'jszip';
import { QemuConfig } from '../types';

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  downloadBlob(filename, blob);
}

export function generateBatchScript(config: QemuConfig): string {
  const diskArg = config.diskPath ? `-hda "${config.diskPath}"` : '-hda "win_xp_drive.img"';
  const isoArg = config.isoPath ? `-cdrom "${config.isoPath}"` : '-cdrom "en_win_xp_pro_n.iso"';
  const netArg = config.networkAdapter !== 'none'
    ? `-net nic,model=${config.networkAdapter} -net user`
    : '';
  const soundArg = config.soundCard !== 'none'
    ? `-audiodev dsound,id=snd0 -device ${config.soundCard === 'ac97' ? 'AC97' : 'sb16'},audiodev=snd0`
    : '';
  const accelArg = config.acceleration === 'whpx' ? '-accel whpx' : config.acceleration === 'haxm' ? '-accel haxm' : '';

  return `@echo off
title Windows XP QEMU Emulator Launcher
color 1F
echo ========================================================
echo        WINDOWS XP PROFESSIONAL QEMU LAUNCHER
echo ========================================================
echo.

:: 1. Auto-detect QEMU installation path
set "QEMU_EXE="
if exist "C:\\Program Files\\qemu\\qemu-system-i386.exe" set "QEMU_EXE=C:\\Program Files\\qemu\\qemu-system-i386.exe"
if exist "C:\\Program Files (x86)\\qemu\\qemu-system-i386.exe" set "QEMU_EXE=C:\\Program Files (x86)\\qemu\\qemu-system-i386.exe"
if exist "C:\\qemu\\qemu-system-i386.exe" set "QEMU_EXE=C:\\qemu\\qemu-system-i386.exe"
if exist "qemu-system-i386.exe" set "QEMU_EXE=qemu-system-i386.exe"
if exist "%LOCALAPPDATA%\\Programs\\qemu\\qemu-system-i386.exe" set "QEMU_EXE=%LOCALAPPDATA%\\Programs\\qemu\\qemu-system-i386.exe"

if "%QEMU_EXE%"=="" (
    echo [ERROR] QEMU executable was not found in standard directories!
    echo Please install QEMU for Windows from: https://www.qemu.org/download/#windows
    echo Or Stefan Weil's official builds: https://qemu.weilnetz.de/w64/
    echo.
    set /p "QEMU_EXE=Enter full path to qemu-system-i386.exe: "
)

:: 2. Auto-create virtual hard disk if missing
if not exist "win_xp_drive.img" (
    echo [INFO] Creating ${config.diskSizeGb}GB Virtual Hard Disk (win_xp_drive.img)...
    if exist "C:\\Program Files\\qemu\\qemu-img.exe" (
        "C:\\Program Files\\qemu\\qemu-img.exe" create -f raw win_xp_drive.img ${config.diskSizeGb}G
    ) else (
        fsutil file createnew win_xp_drive.img ${config.diskSizeGb * 1024 * 1024 * 1024}
    )
    echo [INFO] Virtual disk created successfully!
)

:: 3. Launching QEMU
echo.
echo [OK] Launching Windows XP VM with ${config.memoryMb}MB RAM, ${config.cpuCores} CPU cores...
echo Command: "%QEMU_EXE%" ${isoArg} ${diskArg} -boot ${config.bootDevice} -m ${config.memoryMb}M -smp ${config.cpuCores} -vga ${config.vgaAdapter} ${soundArg} ${netArg} ${accelArg} -rtc base=localtime ${config.enableUsbTablet ? '-usb -device usb-tablet' : ''}

start "" "%QEMU_EXE%" ^
    ${isoArg} ^
    ${diskArg} ^
    -boot ${config.bootDevice} ^
    -m ${config.memoryMb}M ^
    -smp ${config.cpuCores} ^
    -vga ${config.vgaAdapter} ^
    ${soundArg} ^
    ${netArg} ^
    ${accelArg} ^
    -rtc base=localtime ^
    ${config.enableUsbTablet ? '-usb -device usb-tablet' : ''}

echo.
echo Virtual Machine started! You can minimize or close this window.
pause
`;
}

export function generateBashScript(config: QemuConfig): string {
  return `#!/usr/bin/env bash
# Windows XP QEMU Launcher for Linux / macOS
set -e

echo "========================================================"
echo "       WINDOWS XP PROFESSIONAL QEMU LAUNCHER"
echo "========================================================"

# Auto-detect qemu-system-i386 or qemu-system-x86_64
if command -v qemu-system-i386 &> /dev/null; then
    QEMU_CMD="qemu-system-i386"
elif command -v qemu-system-x86_64 &> /dev/null; then
    QEMU_CMD="qemu-system-x86_64"
else
    echo "[ERROR] qemu-system-i386 not found. Please install via: sudo apt install qemu-system-x86 (Ubuntu/Debian) or brew install qemu (macOS)"
    exit 1
fi

# Create virtual disk if not exists
if [ ! -f "win_xp_drive.img" ]; then
    echo "[INFO] Creating ${config.diskSizeGb}GB Virtual Hard Disk..."
    if command -v qemu-img &> /dev/null; then
        qemu-img create -f raw win_xp_drive.img ${config.diskSizeGb}G
    else
        dd if=/dev/zero of=win_xp_drive.img bs=1M count=${config.diskSizeGb * 1024} status=progress
    fi
fi

# Enable KVM if on Linux
ACCEL_FLAG=""
if [ "$(uname)" = "Linux" ] && [ -w /dev/kvm ]; then
    ACCEL_FLAG="-enable-kvm -cpu host"
    echo "[INFO] Hardware virtualization KVM is enabled!"
else
    ACCEL_FLAG="-cpu pentium3"
fi

echo "[OK] Launching Windows XP VM with ${config.memoryMb}MB RAM..."

$QEMU_CMD \\
    -cdrom "${config.isoPath || 'en_win_xp_pro_n.iso'}" \\
    -hda "win_xp_drive.img" \\
    -boot ${config.bootDevice} \\
    -m ${config.memoryMb}M \\
    -smp ${config.cpuCores} \\
    -vga ${config.vgaAdapter} \\
    -audiodev id=snd0,driver=pa -device AC97,audiodev=snd0 \\
    -net nic,model=${config.networkAdapter !== 'none' ? config.networkAdapter : 'rtl8139'} -net user \\
    -rtc base=localtime \\
    $ACCEL_FLAG \\
    ${config.enableUsbTablet ? '-usb -device usb-tablet' : ''} &
`;
}

export function generatePythonScript(config: QemuConfig): string {
  return `"""
============================================================
 Real Windows XP Environment & QEMU Launcher Suite
 Enhanced GUI with Auto-detection, Disk Creation, & Config
============================================================
"""
import os
import sys
import subprocess
import tkinter as tk
from tkinter import filedialog, messagebox, ttk

class EnhancedWinXPEmulator:
    def __init__(self, root):
        self.root = root
        self.root.title("Real Windows XP QEMU Launcher & Control Station")
        self.root.geometry("640x520")
        self.root.minsize(580, 480)
        self.root.configure(bg="#0c2340")

        self.iso_path = tk.StringVar(value="${config.isoPath || 'en_win_xp_pro_n.iso'}")
        self.disk_path = tk.StringVar(value="${config.diskPath || 'win_xp_drive.img'}")
        self.ram_mb = tk.IntVar(value=${config.memoryMb})
        self.cpu_cores = tk.IntVar(value=${config.cpuCores})
        self.vga_model = tk.StringVar(value="${config.vgaAdapter}")
        self.net_model = tk.StringVar(value="${config.networkAdapter}")
        self.sound_hw = tk.StringVar(value="${config.soundCard}")
        self.boot_dev = tk.StringVar(value="${config.bootDevice}")

        self.setup_ui()

    def setup_ui(self):
        # Header banner
        header = tk.Frame(self.root, bg="#0055ea", height=60)
        header.pack(fill="x", side="top")
        
        lbl_title = tk.Label(
            header,
            text="🪟 Windows XP Professional QEMU Station",
            fg="white",
            bg="#0055ea",
            font=("Segoe UI", 14, "bold")
        )
        lbl_title.pack(pady=12)

        main_frame = tk.Frame(self.root, bg="#f0f0f0", padx=16, pady=16)
        main_frame.pack(fill="both", expand=True, padx=12, pady=12)

        # 1. ISO Path Selection
        lbl_iso = tk.Label(main_frame, text="Windows XP Installation ISO File:", font=("Segoe UI", 9, "bold"), bg="#f0f0f0")
        lbl_iso.grid(row=0, column=0, sticky="w", pady=(0, 2))

        iso_box = tk.Frame(main_frame, bg="#f0f0f0")
        iso_box.grid(row=1, column=0, columnspan=2, sticky="ew", pady=(0, 10))
        txt_iso = tk.Entry(iso_box, textvariable=self.iso_path, font=("Segoe UI", 9), width=45)
        txt_iso.pack(side="left", fill="x", expand=True, padx=(0, 6))
        btn_browse_iso = tk.Button(iso_box, text="Browse ISO...", bg="#e1e1e1", command=self.browse_iso)
        btn_browse_iso.pack(side="right")

        # 2. Virtual Disk Selection & Creation
        lbl_disk = tk.Label(main_frame, text="Virtual Hard Disk (.img / .qcow2):", font=("Segoe UI", 9, "bold"), bg="#f0f0f0")
        lbl_disk.grid(row=2, column=0, sticky="w", pady=(0, 2))

        disk_box = tk.Frame(main_frame, bg="#f0f0f0")
        disk_box.grid(row=3, column=0, columnspan=2, sticky="ew", pady=(0, 12))
        txt_disk = tk.Entry(disk_box, textvariable=self.disk_path, font=("Segoe UI", 9), width=35)
        txt_disk.pack(side="left", fill="x", expand=True, padx=(0, 6))
        btn_browse_disk = tk.Button(disk_box, text="Select...", bg="#e1e1e1", command=self.browse_disk)
        btn_browse_disk.pack(side="left", padx=(0, 6))
        btn_create_disk = tk.Button(disk_box, text="Create ${config.diskSizeGb}GB Disk", bg="#28a745", fg="white", font=("Segoe UI", 8, "bold"), command=self.create_disk)
        btn_create_disk.pack(side="right")

        # 3. Hardware Specs
        hw_frame = tk.LabelFrame(main_frame, text="Virtual Hardware Configuration", font=("Segoe UI", 9, "bold"), bg="#f0f0f0", padx=10, pady=10)
        hw_frame.grid(row=4, column=0, columnspan=2, sticky="ew", pady=(0, 15))

        # RAM
        tk.Label(hw_frame, text="RAM (MB):", bg="#f0f0f0").grid(row=0, column=0, sticky="w", pady=4)
        ram_spin = ttk.Spinbox(hw_frame, from_=256, to=4096, increment=256, textvariable=self.ram_mb, width=8)
        ram_spin.grid(row=0, column=1, sticky="w", padx=6, pady=4)

        # CPU Cores
        tk.Label(hw_frame, text="CPU Cores:", bg="#f0f0f0").grid(row=0, column=2, sticky="w", padx=(12, 0), pady=4)
        cpu_spin = ttk.Spinbox(hw_frame, from_=1, to=8, textvariable=self.cpu_cores, width=6)
        cpu_spin.grid(row=0, column=3, sticky="w", padx=6, pady=4)

        # VGA
        tk.Label(hw_frame, text="VGA Video:", bg="#f0f0f0").grid(row=1, column=0, sticky="w", pady=4)
        vga_combo = ttk.Combobox(hw_frame, textvariable=self.vga_model, values=["std", "cirrus", "vmware", "qxl"], width=8, state="readonly")
        vga_combo.grid(row=1, column=1, sticky="w", padx=6, pady=4)

        # Network
        tk.Label(hw_frame, text="Network NIC:", bg="#f0f0f0").grid(row=1, column=2, sticky="w", padx=(12, 0), pady=4)
        net_combo = ttk.Combobox(hw_frame, textvariable=self.net_model, values=["rtl8139", "e1000", "virtio-net-pci", "none"], width=12, state="readonly")
        net_combo.grid(row=1, column=3, sticky="w", padx=6, pady=4)

        # Boot device
        tk.Label(hw_frame, text="Boot Device:", bg="#f0f0f0").grid(row=2, column=0, sticky="w", pady=4)
        boot_combo = ttk.Combobox(hw_frame, textvariable=self.boot_dev, values=["d", "c", "a"], width=8, state="readonly")
        boot_combo.grid(row=2, column=1, sticky="w", padx=6, pady=4)
        tk.Label(hw_frame, text="(d=CD-ROM, c=HardDisk)", font=("Segoe UI", 8, "italic"), bg="#f0f0f0", fg="#666").grid(row=2, column=2, columnspan=2, sticky="w", padx=6)

        # Launch Button & Command preview
        btn_start = tk.Button(
            self.root,
            text="▶ SPUSTIŤ PLNY WINDOWS XP (LAUNCH QEMU)",
            bg="#28a745",
            fg="white",
            font=("Segoe UI", 12, "bold"),
            padx=20,
            pady=10,
            relief="raised",
            cursor="hand2",
            command=self.start_xp
        )
        btn_start.pack(fill="x", padx=16, pady=(0, 14))

    def find_qemu_exe(self):
        candidates = [
            r"C:\\Program Files\\qemu\\qemu-system-i386.exe",
            r"C:\\Program Files (x86)\\qemu\\qemu-system-i386.exe",
            r"C:\\qemu\\qemu-system-i386.exe",
            r"C:\\Program Files\\qemu\\qemu-system-x86_64.exe",
            "qemu-system-i386",
            "qemu-system-x86_64"
        ]
        for c in candidates:
            if os.path.exists(c):
                return c
        return None

    def browse_iso(self):
        filename = filedialog.askopenfilename(
            title="Select Windows XP ISO Image",
            filetypes=[("ISO Disk Images", "*.iso"), ("All Files", "*.*")]
        )
        if filename:
            self.iso_path.set(filename)

    def browse_disk(self):
        filename = filedialog.askopenfilename(
            title="Select Virtual Hard Disk Image",
            filetypes=[("Virtual Disks (*.img, *.qcow2, *.vhd)", "*.img;*.qcow2;*.vhd"), ("All Files", "*.*")]
        )
        if filename:
            self.disk_path.set(filename)

    def create_disk(self):
        disk_file = self.disk_path.get() or "win_xp_drive.img"
        try:
            with open(disk_file, "wb") as f:
                f.seek(${config.diskSizeGb} * 1024 * 1024 * 1024 - 1)
                f.write(b"\\0")
            messagebox.showinfo("Disk Created", f"Virtual hard disk created successfully:\\n{disk_file}\\nSize: ${config.diskSizeGb} GB (Sparse)")
            self.disk_path.set(disk_file)
        except Exception as e:
            messagebox.showerror("Error", f"Failed to create virtual disk:\\n{str(e)}")

    def start_xp(self):
        iso = self.iso_path.get()
        if not iso or not os.path.exists(iso):
            resp = messagebox.askyesno("ISO Not Found", f"ISO file not found at:\\n{iso}\\n\\nDo you want to proceed without mounting the CD-ROM?")
            if not resp:
                return

        disk = self.disk_path.get()
        if not disk or not os.path.exists(disk):
            if messagebox.askyesno("Create Disk?", f"Virtual disk '{disk}' does not exist yet.\\nDo you want to create it now?"):
                self.create_disk()

        qemu_exe = self.find_qemu_exe()
        if not qemu_exe:
            messagebox.showerror(
                "QEMU Not Found",
                "Nenašiel sa QEMU emulátor v C:\\\\Program Files\\\\qemu!\\n\\n"
                "Please install QEMU from: https://www.qemu.org/download/#windows"
            )
            return

        cmd = [
            qemu_exe,
            "-m", f"{self.ram_mb.get()}M",
            "-smp", str(self.cpu_cores.get()),
            "-vga", self.vga_model.get(),
            "-rtc", "base=localtime",
            "-boot", self.boot_dev.get()
        ]

        if iso and os.path.exists(iso):
            cmd.extend(["-cdrom", iso])

        if disk and os.path.exists(disk):
            cmd.extend(["-hda", disk])

        if self.net_model.get() != "none":
            cmd.extend(["-net", f"nic,model={self.net_model.get()}", "-net", "user"])

        if self.sound_hw.get() != "none":
            sound_dev = "AC97" if self.sound_hw.get() == "ac97" else "sb16"
            cmd.extend(["-audiodev", "dsound,id=snd0", "-device", f"{sound_dev},audiodev=snd0"])

        try:
            subprocess.Popen(cmd)
            messagebox.showinfo("Virtual Machine Started", "Windows XP QEMU session launched successfully!")
        except Exception as e:
            messagebox.showerror("Launch Error", f"Failed to start QEMU:\\n{str(e)}")

if __name__ == "__main__":
    root = tk.Tk()
    app = EnhancedWinXPEmulator(root)
    root.mainloop()
`;
}

export async function generateSetupZipBundle(config: QemuConfig): Promise<Blob> {
  const zip = new JSZip();

  // 1. Python script
  zip.file('win_xp_launcher.py', generatePythonScript(config));

  // 2. Batch script for Windows
  zip.file('Launch_Windows_XP.bat', generateBatchScript(config));

  // 3. Bash script for Linux/macOS
  zip.file('Launch_Windows_XP.sh', generateBashScript(config));

  // 4. PowerShell launcher
  const psContent = `# Windows XP QEMU PowerShell Launcher
$ErrorActionPreference = "Stop"
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   WINDOWS XP PROFESSIONAL QEMU POWER SHELL LAUNCHER    " -ForegroundColor White -BackgroundColor DarkBlue
Write-Host "========================================================" -ForegroundColor Cyan

$QemuPath = "C:\\Program Files\\qemu\\qemu-system-i386.exe"
if (-not (Test-Path $QemuPath)) {
    $QemuPath = "C:\\Program Files\\qemu\\qemu-system-x86_64.exe"
}

if (-not (Test-Path $QemuPath)) {
    Write-Warning "QEMU was not found at default location. Please install QEMU from https://www.qemu.org"
    $QemuPath = Read-Host "Enter full path to qemu-system-i386.exe"
}

$DiskImage = "win_xp_drive.img"
if (-not (Test-Path $DiskImage)) {
    Write-Host "Creating ${config.diskSizeGb}GB Virtual Hard Disk..." -ForegroundColor Yellow
    fsutil file createnew $DiskImage (${config.diskSizeGb} * 1024 * 1024 * 1024)
}

Write-Host "Starting Windows XP VM with ${config.memoryMb}MB RAM..." -ForegroundColor Green
& $QemuPath -cdrom "${config.isoPath || 'en_win_xp_pro_n.iso'}" -hda $DiskImage -boot ${config.bootDevice} -m ${config.memoryMb}M -smp ${config.cpuCores} -vga ${config.vgaAdapter} -net nic,model=${config.networkAdapter} -net user -rtc base=localtime
`;
  zip.file('Launch_Windows_XP.ps1', psContent);

  // 5. Config JSON
  zip.file('qemu_config.json', JSON.stringify(config, null, 2));

  // 6. Comprehensive README & Guide
  const readme = `========================================================================
   WINDOWS XP PROFESSIONAL QEMU VIRTUAL MACHINE STARTER KIT
========================================================================

Welcome to your complete Windows XP QEMU deployment package!

CONTENTS OF THIS PACKAGE:
------------------------------------------------------------------------
1. win_xp_launcher.py      - Enhanced Python Tkinter GUI launcher with auto-detect
2. Launch_Windows_XP.bat   - 1-Click Windows Batch script
3. Launch_Windows_XP.ps1   - 1-Click Windows PowerShell script
4. Launch_Windows_XP.sh    - 1-Click Linux / macOS Bash script with KVM support
5. qemu_config.json        - Saved configuration file with your exact hardware settings
6. README_SETUP_GUIDE.txt  - This step-by-step setup guide

QUICK START IN 3 EASY STEPS:
------------------------------------------------------------------------
STEP 1: Install QEMU on your computer
   * Windows: Download official installer from https://www.qemu.org/download/#windows
     Or direct x64 installer: https://qemu.weilnetz.de/w64/
   * Linux (Ubuntu/Debian): sudo apt update && sudo apt install qemu-system-x86
   * macOS: brew install qemu

STEP 2: Place your Windows XP ISO in this folder
   * Name your ISO "en_win_xp_pro_n.iso" (or select it in the Python GUI / edit the .bat file)
   * The script will automatically create a ${config.diskSizeGb}GB virtual hard disk (win_xp_drive.img)

STEP 3: Run the launcher!
   * Option A (Python GUI): Run "python win_xp_launcher.py"
   * Option B (Windows): Double-click "Launch_Windows_XP.bat"
   * Option C (Linux/macOS): Run "chmod +x Launch_Windows_XP.sh && ./Launch_Windows_XP.sh"

HARDWARE SPECIFICATIONS CONFIGURED:
------------------------------------------------------------------------
* Memory (RAM): ${config.memoryMb} MB
* CPU Cores: ${config.cpuCores}
* VGA Video Adapter: ${config.vgaAdapter} (Standard 1024x768 / 1280x1024 32-bit color)
* Network Adapter: ${config.networkAdapter} (User-mode NAT with DHCP & internet access)
* Audio Hardware: ${config.soundCard} (DirectSound audio)
* Boot Priority: ${config.bootDevice.toUpperCase()} (${config.bootDevice === 'd' ? 'CD-ROM First' : 'Hard Disk First'})

TIPS & KEYBOARD SHORTCUTS IN QEMU:
------------------------------------------------------------------------
* Press [Ctrl] + [Alt] + [G] to release mouse capture from QEMU back to your host desktop
* Press [Ctrl] + [Alt] + [F] to toggle Fullscreen mode
* Press [Ctrl] + [Alt] + [2] to open QEMU monitor console (and [Ctrl] + [Alt] + [1] to return to XP)

Generated by Windows XP QEMU Virtual Station Suite
`;
  zip.file('README_SETUP_GUIDE.txt', readme);

  return await zip.generateAsync({ type: 'blob' });
}

export function generateBlankDiskImage(sizeMb = 512): Blob {
  // Create a raw disk image with Master Boot Record signature (0x55, 0xAA)
  const header = new Uint8Array(512);
  // Partition table dummy entry
  header[510] = 0x55;
  header[511] = 0xAA;

  const blob = new Blob([header], { type: 'application/octet-stream' });
  return blob;
}
