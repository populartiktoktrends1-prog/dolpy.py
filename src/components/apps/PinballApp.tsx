import React, { useRef, useState, useEffect } from 'react';
import { Play, RotateCcw, Volume2, Sparkles, Trophy } from 'lucide-react';
import { playSound } from '../../utils/audio';

export const PinballApp: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(148200);
  const [ballsLeft, setBallsLeft] = useState(3);
  const [rank, setRank] = useState('Space Cadet');
  const [isPlaying, setIsPlaying] = useState(false);
  const [combo, setCombo] = useState(1);

  // Physics state ref
  const stateRef = useRef({
    ball: { x: 340, y: 440, vx: 0, vy: 0, radius: 8, inPlay: false },
    leftFlipper: { angle: 0.3, targetAngle: 0.3, x: 130, y: 460, length: 55 },
    rightFlipper: { angle: -0.3, targetAngle: -0.3, x: 250, y: 460, length: 55 },
    bumpers: [
      { x: 190, y: 150, radius: 24, score: 500, color: '#FF3366', lit: 0 },
      { x: 140, y: 220, radius: 20, score: 300, color: '#33CCFF', lit: 0 },
      { x: 240, y: 220, radius: 20, score: 300, color: '#33FF66', lit: 0 },
      { x: 190, y: 290, radius: 18, score: 400, color: '#FFCC00', lit: 0 }
    ],
    targets: [
      { x: 70, y: 180, w: 10, h: 40, hit: false },
      { x: 310, y: 180, w: 10, h: 40, hit: false }
    ],
    plungerStrength: 0,
    keys: { left: false, right: false, space: false }
  });

  const launchBall = () => {
    playSound('pinball_flipper');
    const s = stateRef.current;
    s.ball.x = 350;
    s.ball.y = 420;
    s.ball.vx = -1 - Math.random() * 2;
    s.ball.vy = -16;
    s.ball.inPlay = true;
    setIsPlaying(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'z' || e.key === 'Z') {
        s.keys.left = true;
        s.leftFlipper.targetAngle = -0.55;
        playSound('pinball_flipper');
      }
      if (e.key === 'ArrowRight' || e.key === '/' || e.key === '?') {
        s.keys.right = true;
        s.rightFlipper.targetAngle = 0.55;
        playSound('pinball_flipper');
      }
      if (e.key === ' ' && !s.ball.inPlay) {
        launchBall();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'z' || e.key === 'Z') {
        s.keys.left = false;
        s.leftFlipper.targetAngle = 0.3;
      }
      if (e.key === 'ArrowRight' || e.key === '/' || e.key === '?') {
        s.keys.right = false;
        s.rightFlipper.targetAngle = -0.3;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main game loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      const s = stateRef.current;
      const b = s.ball;

      // Update flippers
      s.leftFlipper.angle += (s.leftFlipper.targetAngle - s.leftFlipper.angle) * 0.4;
      s.rightFlipper.angle += (s.rightFlipper.targetAngle - s.rightFlipper.angle) * 0.4;

      if (b.inPlay) {
        // Physics update
        b.vy += 0.28; // Gravity
        b.vx *= 0.995;
        b.vy *= 0.995;

        b.x += b.vx;
        b.y += b.vy;

        // Outer boundaries
        if (b.x < 50 + b.radius) {
          b.x = 50 + b.radius;
          b.vx = Math.abs(b.vx) * 0.8;
          playSound('pinball_hit');
        }
        if (b.x > 330 - b.radius && b.y > 100) {
          b.x = 330 - b.radius;
          b.vx = -Math.abs(b.vx) * 0.8;
          playSound('pinball_hit');
        }
        if (b.y < 40 + b.radius) {
          b.y = 40 + b.radius;
          b.vy = Math.abs(b.vy) * 0.8;
          playSound('pinball_hit');
        }

        // Bumper collisions
        s.bumpers.forEach(bm => {
          const dx = b.x - bm.x;
          const dy = b.y - bm.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < b.radius + bm.radius) {
            const angle = Math.atan2(dy, dx);
            b.vx = Math.cos(angle) * 9;
            b.vy = Math.sin(angle) * 9;
            bm.lit = 15;
            playSound('pinball_hit');
            setScore(sc => {
              const newSc = sc + bm.score * combo;
              if (newSc > 20000) setRank('Ensign');
              if (newSc > 50000) setRank('Lieutenant');
              if (newSc > 100000) setRank('Commander');
              return newSc;
            });
          }
          if (bm.lit > 0) bm.lit--;
        });

        // Flipper hit test
        const lf = s.leftFlipper;
        const lEnd = { x: lf.x + Math.cos(lf.angle) * lf.length, y: lf.y + Math.sin(lf.angle) * lf.length };
        if (b.x > lf.x && b.x < lEnd.x && Math.abs(b.y - (lf.y + (b.x - lf.x) * Math.tan(lf.angle))) < 18) {
          b.vy = -10 - (s.keys.left ? 5 : 0);
          b.vx = 4;
          playSound('pinball_flipper');
        }

        const rf = s.rightFlipper;
        const rEnd = { x: rf.x - Math.cos(rf.angle) * rf.length, y: rf.y - Math.sin(rf.angle) * rf.length };
        if (b.x < rf.x && b.x > rEnd.x && Math.abs(b.y - (rf.y + (rf.x - b.x) * Math.tan(rf.angle))) < 18) {
          b.vy = -10 - (s.keys.right ? 5 : 0);
          b.vx = -4;
          playSound('pinball_flipper');
        }

        // Drain bottom
        if (b.y > 520) {
          b.inPlay = false;
          setIsPlaying(false);
          playSound('error');
          setBallsLeft(bl => {
            if (bl <= 1) {
              // Game over
              return 3;
            }
            return bl - 1;
          });
        }
      }

      // Render Table
      ctx.fillStyle = '#060B19';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Space theme background details
      ctx.strokeStyle = '#152238';
      ctx.lineWidth = 1;
      for (let i = 0; i < 15; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#4A90E2' : '#9013FE';
        ctx.fillRect((i * 47) % 360, (i * 73) % 480, 2, 2);
      }

      // Outer playfield rail
      ctx.strokeStyle = '#204080';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(40, 30, 310, 470, 24);
      ctx.stroke();

      // Launch chute rail
      ctx.strokeStyle = '#3860B0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(330, 100);
      ctx.lineTo(330, 480);
      ctx.stroke();

      // Draw bumpers
      s.bumpers.forEach(bm => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bm.x, bm.y, bm.radius, 0, Math.PI * 2);
        ctx.fillStyle = bm.lit > 0 ? '#FFFFFF' : bm.color;
        ctx.shadowColor = bm.color;
        ctx.shadowBlur = bm.lit > 0 ? 25 : 8;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner ring
        ctx.beginPath();
        ctx.arc(bm.x, bm.y, bm.radius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1526';
        ctx.fill();
        ctx.restore();
      });

      // Left Flipper
      ctx.save();
      ctx.translate(s.leftFlipper.x, s.leftFlipper.y);
      ctx.rotate(s.leftFlipper.angle);
      ctx.fillStyle = '#FFCC00';
      ctx.beginPath();
      ctx.roundRect(0, -6, s.leftFlipper.length, 12, 6);
      ctx.fill();
      ctx.restore();

      // Right Flipper
      ctx.save();
      ctx.translate(s.rightFlipper.x, s.rightFlipper.y);
      ctx.rotate(-s.rightFlipper.angle);
      ctx.fillStyle = '#FFCC00';
      ctx.beginPath();
      ctx.roundRect(-s.rightFlipper.length, -6, s.rightFlipper.length, 12, 6);
      ctx.fill();
      ctx.restore();

      // Ball
      if (b.inPlay || true) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(b.x - 2, b.y - 2, 1, b.x, b.y, b.radius);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.7, '#D0D0D0');
        grad.addColorStop(1, '#606060');
        ctx.fillStyle = grad;
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [combo]);

  return (
    <div id="pinball-container" className="flex flex-col h-full bg-[#050B14] text-white select-none font-sans overflow-hidden">
      {/* Top Arcade Header */}
      <div className="bg-[#0F1C36] p-2 border-b border-[#204080] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span className="font-bold text-[13px] text-cyan-300">3D Pinball: Space Cadet</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Rank: <strong className="text-yellow-400">{rank}</strong></span>
          <span>Balls: <strong className="text-emerald-400">{ballsLeft}</strong></span>
        </div>
      </div>

      {/* Main Playfield & Scoreboard */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-2 gap-3 overflow-auto">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={380}
            height={520}
            className="border-2 border-[#204080] rounded-lg shadow-2xl bg-black"
          />

          {!isPlaying && (
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 rounded-lg backdrop-blur-xs">
              <button
                onClick={launchBall}
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold px-6 py-2.5 rounded-full shadow-lg text-[13px] border border-cyan-300 flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Launch Ball (Space)
              </button>
              <p className="text-[11px] text-gray-300">
                Left Flipper: [Z] or [Left Arrow] | Right Flipper: [/] or [Right Arrow]
              </p>
            </div>
          )}
        </div>

        {/* Arcade Score Display */}
        <div className="w-full md:w-56 space-y-3">
          <div className="bg-[#0C152B] p-3 rounded-lg border border-[#204080] space-y-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Score</span>
            <div className="bg-black text-[#00FF66] font-mono text-[22px] font-black p-2 rounded border border-gray-800 text-right tracking-widest shadow-inner">
              {score.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0C152B] p-3 rounded-lg border border-[#204080] space-y-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">High Score</span>
            <div className="bg-black text-[#FFCC00] font-mono text-[18px] font-black p-2 rounded border border-gray-800 text-right tracking-widest shadow-inner">
              {Math.max(score, highScore).toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0C152B] p-3 rounded-lg border border-[#204080] text-[11px] space-y-1.5 text-gray-300">
            <div className="font-bold text-white flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              Cadet Missions:
            </div>
            <p>• Hit glowing bumpers for 300-500 pts.</p>
            <p>• Chain hits to promote Cadet rank!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
