import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Volume2, Music, Disc, ListMusic, SkipForward, SkipBack } from 'lucide-react';
import { titleMusicPlayer, playSound } from '../../utils/audio';

const PLAYLIST = [
  { id: '1', title: 'Windows XP Title Theme (Title.wma)', artist: 'Microsoft Sound Team (Bill Brown / Stan LePard)', duration: '5:24', type: 'synth' },
  { id: '2', title: 'Like Humans Do (Radio Edit)', artist: 'David Byrne', duration: '3:33', type: 'synth' },
  { id: '3', title: 'Highway Blues (XP Sample Track)', artist: 'Marc Seales', duration: '4:18', type: 'synth' }
];

export const MediaPlayerApp: React.FC = () => {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [spectrum, setSpectrum] = useState<number[]>([30, 45, 60, 40, 25, 55, 70, 35]);
  const [visualizerMode, setVisualizerMode] = useState<'bars' | 'waves' | 'scope'>('bars');

  useEffect(() => {
    return () => {
      titleMusicPlayer.stop();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      titleMusicPlayer.stop();
      setIsPlaying(false);
    } else {
      playSound('click');
      titleMusicPlayer.start((data) => {
        setSpectrum(data);
      });
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    titleMusicPlayer.stop();
    setIsPlaying(false);
    setSpectrum([10, 10, 10, 10, 10, 10, 10, 10]);
  };

  return (
    <div id="wmp-container" className="flex flex-col h-full bg-[#111A24] text-white select-none font-sans overflow-hidden">
      {/* WMP Top Header */}
      <div className="bg-gradient-to-r from-[#193254] via-[#2A4D7A] to-[#193254] p-2 flex items-center justify-between border-b border-[#3E659A]">
        <div className="flex items-center gap-2">
          <Disc className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: isPlaying ? '3s' : '0s' }} />
          <span className="font-bold text-[13px] text-cyan-100">Windows Media Player</span>
        </div>
        <div className="flex gap-1.5 text-[11px]">
          <button
            onClick={() => setVisualizerMode('bars')}
            className={`px-2 py-0.5 rounded cursor-pointer ${visualizerMode === 'bars' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Bars
          </button>
          <button
            onClick={() => setVisualizerMode('waves')}
            className={`px-2 py-0.5 rounded cursor-pointer ${visualizerMode === 'waves' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Scope
          </button>
        </div>
      </div>

      {/* Visualizer Stage */}
      <div className="flex-1 bg-gradient-to-b from-[#080E17] to-[#04080D] relative flex flex-col items-center justify-center p-4">
        {/* Spectrum Canvas Simulation */}
        <div className="w-full max-w-md h-36 flex items-end justify-center gap-2 px-4 border border-cyan-900/40 rounded-lg bg-black/40 shadow-inner">
          {spectrum.map((height, i) => (
            <div
              key={i}
              className="flex-1 bg-gradient-to-t from-blue-600 via-cyan-400 to-green-300 rounded-t transition-all duration-150"
              style={{
                height: isPlaying ? `${Math.max(8, height)}%` : '6%',
                boxShadow: isPlaying ? '0 0 10px rgba(0, 255, 200, 0.4)' : 'none'
              }}
            />
          ))}
        </div>

        {/* Current Track Label */}
        <div className="text-center mt-3 space-y-0.5">
          <div className="font-bold text-[13px] text-cyan-300 drop-shadow">
            {PLAYLIST[currentTrack].title}
          </div>
          <div className="text-[11px] text-gray-400">
            {PLAYLIST[currentTrack].artist}
          </div>
        </div>
      </div>

      {/* Controls & Transport Bar */}
      <div className="bg-gradient-to-t from-[#152336] to-[#203653] p-3 border-t border-[#3E659A] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTrack(t => (t > 0 ? t - 1 : PLAYLIST.length - 1))}
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={handleTogglePlay}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black flex items-center justify-center shadow-lg border border-cyan-200 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black ml-0.5" />}
          </button>

          <button
            onClick={handleStop}
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer text-gray-300 hover:text-white"
          >
            <Square className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentTrack(t => (t < PLAYLIST.length - 1 ? t + 1 : 0))}
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-gray-300">
          <Volume2 className="w-4 h-4 text-cyan-400" />
          <input type="range" min="0" max="100" defaultValue="80" className="w-20 accent-cyan-400 cursor-pointer" />
        </div>
      </div>
    </div>
  );
};
