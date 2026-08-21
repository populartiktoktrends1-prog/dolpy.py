import React, { useState, useRef, useEffect } from 'react';
import { QemuConfig } from '../../types';
import { downloadTextFile, generateBatchScript, generatePythonScript, generateBashScript, generateBlankDiskImage, downloadBlob } from '../../utils/downloads';
import { playSound } from '../../utils/audio';

interface CommandPromptAppProps {
  config: QemuConfig;
  onOpenApp?: (appId: any) => void;
}

export const CommandPromptApp: React.FC<CommandPromptAppProps> = ({ config, onOpenApp }) => {
  const [history, setHistory] = useState<string[]>([
    'Microsoft Windows XP [Version 5.1.2600]',
    '(C) Copyright 1985-2001 Microsoft Corp.',
    '',
    'Type "help" for a list of available commands or "download" to export files.',
    ''
  ]);
  const [input, setInput] = useState('');
  const [currentDir, setCurrentDir] = useState('C:\\Documents and Settings\\Administrator');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) {
      setHistory(prev => [...prev, `${currentDir}>`, '']);
      return;
    }

    setCmdHistory(prev => [...prev, trimmed]);
    setHistoryIdx(-1);

    const parts = trimmed.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    const newLines: string[] = [`${currentDir}>${trimmed}`];

    switch (command) {
      case 'cls':
      case 'clear':
        setHistory([]);
        return;

      case 'ver':
      case 'winver':
        newLines.push('Microsoft Windows XP Professional [Version 5.1.2600 SP3]');
        break;

      case 'help':
        newLines.push('Available Windows XP / QEMU Commands:');
        newLines.push('  DIR          - Displays a list of files and subdirectories in a directory.');
        newLines.push('  CD [dir]     - Changes current directory.');
        newLines.push('  CLS          - Clears the screen.');
        newLines.push('  VER          - Displays the Windows version.');
        newLines.push('  IPCONFIG     - Displays Windows IP configuration.');
        newLines.push('  PING [host]  - Pings a network host.');
        newLines.push('  TYPE [file]  - Displays the contents of a text file.');
        newLines.push('  QEMU-IMG     - Creates or converts virtual disk images.');
        newLines.push('  DOWNLOAD     - Download real launch scripts (.bat, .py, .sh, disk img).');
        newLines.push('  START [app]  - Launches an application (ie6, paint, pinball, minesweeper).');
        newLines.push('  HELP         - Provides Help information for Windows commands.');
        break;

      case 'dir':
        newLines.push(' Volume in drive C has no label.');
        newLines.push(' Volume Serial Number is 4C2A-89E1');
        newLines.push('');
        newLines.push(` Directory of ${currentDir}`);
        newLines.push('');
        newLines.push('08/21/2004  12:00 PM    <DIR>          .');
        newLines.push('08/21/2004  12:00 PM    <DIR>          ..');
        newLines.push('08/21/2004  12:00 PM               840 README_QEMU_LAUNCHER.txt');
        newLines.push('08/21/2004  12:00 PM               512 Quick_Launch_XP.bat');
        newLines.push('08/21/2004  02:30 PM               210 My Notes.txt');
        newLines.push('08/21/2004  10:00 AM    <DIR>          My Documents');
        newLines.push('               3 File(s)          1,562 bytes');
        newLines.push('               3 Dir(s)   8,421,984,256 bytes free');
        break;

      case 'ipconfig':
        newLines.push('Windows IP Configuration');
        newLines.push('');
        newLines.push('Ethernet adapter Local Area Connection:');
        newLines.push('');
        newLines.push('   Connection-specific DNS Suffix  . : localdomain');
        newLines.push('   IP Address. . . . . . . . . . . . : 10.0.2.15');
        newLines.push('   Subnet Mask . . . . . . . . . . . : 255.255.255.0');
        newLines.push('   Default Gateway . . . . . . . . . : 10.0.2.2');
        break;

      case 'ping':
        const target = args || '10.0.2.2';
        newLines.push(`Pinging ${target} with 32 bytes of data:`);
        newLines.push(`Reply from ${target}: bytes=32 time=2ms TTL=128`);
        newLines.push(`Reply from ${target}: bytes=32 time=1ms TTL=128`);
        newLines.push(`Reply from ${target}: bytes=32 time=3ms TTL=128`);
        newLines.push(`Reply from ${target}: bytes=32 time=1ms TTL=128`);
        newLines.push(`Ping statistics for ${target}:`);
        newLines.push(`    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)`);
        break;

      case 'download':
        if (args.includes('bat')) {
          downloadTextFile('Launch_Windows_XP.bat', generateBatchScript(config), 'application/x-bat');
          newLines.push('[SUCCESS] Downloaded Launch_Windows_XP.bat to your host device.');
        } else if (args.includes('py') || args.includes('python')) {
          downloadTextFile('win_xp_launcher.py', generatePythonScript(config), 'text/x-python');
          newLines.push('[SUCCESS] Downloaded win_xp_launcher.py to your host device.');
        } else if (args.includes('sh')) {
          downloadTextFile('Launch_Windows_XP.sh', generateBashScript(config), 'application/x-sh');
          newLines.push('[SUCCESS] Downloaded Launch_Windows_XP.sh to your host device.');
        } else if (args.includes('img') || args.includes('disk')) {
          downloadBlob('win_xp_drive.img', generateBlankDiskImage(512));
          newLines.push('[SUCCESS] Generated and downloaded win_xp_drive.img (Raw virtual disk).');
        } else {
          newLines.push('Usage: download [bat | py | sh | img]');
          newLines.push('  download bat  - Downloads Launch_Windows_XP.bat');
          newLines.push('  download py   - Downloads win_xp_launcher.py');
          newLines.push('  download sh   - Downloads Launch_Windows_XP.sh');
          newLines.push('  download img  - Generates & downloads win_xp_drive.img');
        }
        break;

      case 'type':
        if (args.toLowerCase().includes('readme')) {
          newLines.push('=====================================================');
          newLines.push('  WINDOWS XP PROFESSIONAL VIRTUAL STATION & QEMU SUITE');
          newLines.push('=====================================================');
          newLines.push('To run real Windows XP in QEMU:');
          newLines.push('1. Mount en_win_xp_pro_n.iso');
          newLines.push('2. Set RAM to 1024MB');
          newLines.push('3. Launch via Launch_Windows_XP.bat');
        } else {
          newLines.push(`The system cannot find the file specified: ${args}`);
        }
        break;

      case 'start':
        const targetApp = args.toLowerCase().trim();
        if (targetApp === 'ie6' || targetApp === 'iexplore') onOpenApp?.('ie6');
        else if (targetApp === 'paint' || targetApp === 'mspaint') onOpenApp?.('paint');
        else if (targetApp === 'pinball') onOpenApp?.('pinball');
        else if (targetApp === 'minesweeper' || targetApp === 'winmine') onOpenApp?.('minesweeper');
        else if (targetApp === 'notepad') onOpenApp?.('notepad');
        else if (targetApp === 'launcher') onOpenApp?.('qemu-launcher');
        else newLines.push(`Application '${args}' started.`);
        break;

      case 'echo':
        newLines.push(args);
        break;

      case 'qemu-img':
        newLines.push(`Formatting 'win_xp_drive.img', fmt=raw size=${config.diskSizeGb * 1024 * 1024 * 1024}`);
        newLines.push('[OK] Virtual disk image created successfully.');
        break;

      default:
        newLines.push(`'${command}' is not recognized as an internal or external command,`);
        newLines.push('operable program or batch file. Type "help" for a list of commands.');
        break;
    }

    newLines.push('');
    setHistory(prev => [...prev, ...newLines]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      if (cmdHistory.length > 0) {
        const nextIdx = historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      if (historyIdx !== -1) {
        const nextIdx = historyIdx + 1;
        if (nextIdx < cmdHistory.length) {
          setHistoryIdx(nextIdx);
          setInput(cmdHistory[nextIdx]);
        } else {
          setHistoryIdx(-1);
          setInput('');
        }
      }
    }
  };

  return (
    <div
      id="cmd-window"
      className="h-full bg-black text-[#CCCCCC] font-mono text-[12px] p-3 overflow-y-auto cursor-text select-text"
      onClick={() => inputRef.current?.focus()}
    >
      {history.map((line, i) => (
        <div key={i} className="leading-tight whitespace-pre-wrap">{line}</div>
      ))}

      <div className="flex items-center gap-1 leading-tight">
        <span>{currentDir}&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          className="flex-1 bg-transparent text-white focus:outline-none font-mono text-[12px]"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
        />
      </div>
      <div ref={bottomRef} />
    </div>
  );
};
