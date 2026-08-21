import React, { useRef, useState, useEffect } from 'react';
import { Download, RotateCcw, Paintbrush, Circle, Square, Minus, Eraser, Trash2 } from 'lucide-react';
import { playSound } from '../../utils/audio';

export const PaintApp: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<'brush' | 'pencil' | 'eraser' | 'line' | 'rect' | 'circle'>('brush');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [snapshot, setSnapshot] = useState<ImageData | null>(null);

  const colors = [
    '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff'
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCanvasPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getCanvasPos(e);
    setStartPos(pos);
    setSnapshot(ctx.getImageData(0, 0, canvas.width, canvas.height));

    if (tool === 'brush' || tool === 'pencil' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 3 : brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getCanvasPos(e);

    if (tool === 'brush' || tool === 'pencil' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 3 : brushSize;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (snapshot && startPos) {
      ctx.putImageData(snapshot, 0, 0);
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;

      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(startPos.x, startPos.y, pos.x - startPos.x, pos.y - startPos.y);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(pos.x - startPos.x, 2) + Math.pow(pos.y - startPos.y, 2));
        ctx.beginPath();
        ctx.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setStartPos(null);
  };

  const handleClear = () => {
    playSound('click');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleDownload = () => {
    playSound('click');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'paint_drawing.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div id="paint-container" className="flex flex-col h-full bg-[#ECE9D8] select-none text-[12px] font-sans">
      {/* Menu & Toolbar */}
      <div className="flex items-center justify-between p-1 bg-[#ECE9D8] border-b border-[#999]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTool('brush')}
            className={`p-1.5 rounded border cursor-pointer ${tool === 'brush' ? 'bg-[#316AC5] text-white border-[#003B9E]' : 'bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC]'}`}
            title="Brush"
          >
            <Paintbrush className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-1.5 rounded border cursor-pointer ${tool === 'eraser' ? 'bg-[#316AC5] text-white border-[#003B9E]' : 'bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC]'}`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('line')}
            className={`p-1.5 rounded border cursor-pointer ${tool === 'line' ? 'bg-[#316AC5] text-white border-[#003B9E]' : 'bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC]'}`}
            title="Line"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('rect')}
            className={`p-1.5 rounded border cursor-pointer ${tool === 'rect' ? 'bg-[#316AC5] text-white border-[#003B9E]' : 'bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC]'}`}
            title="Rectangle"
          >
            <Square className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('circle')}
            className={`p-1.5 rounded border cursor-pointer ${tool === 'circle' ? 'bg-[#316AC5] text-white border-[#003B9E]' : 'bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC]'}`}
            title="Circle"
          >
            <Circle className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            className="p-1.5 rounded border bg-[#ECE9D8] border-[#999] hover:bg-[#F5F3EC] cursor-pointer"
            title="Clear Canvas"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>

        <button
          onClick={handleDownload}
          className="flex items-center gap-1 bg-[#0055EA] hover:bg-[#0046C4] text-white px-2.5 py-1 rounded text-[11px] font-bold border border-[#003B9E] shadow-xs cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download .PNG
        </button>
      </div>

      {/* Color Palette */}
      <div className="flex items-center gap-1 p-1 bg-[#D4D0C8] border-b border-[#999]">
        <span className="text-[10px] font-semibold text-gray-600 mr-1">Colors:</span>
        <div className="flex flex-wrap gap-1">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-5 h-5 rounded-xs border cursor-pointer ${color === c ? 'ring-2 ring-blue-600 scale-110' : 'border-gray-500'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 overflow-auto bg-[#808080] p-3 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="bg-white border-2 border-black shadow-lg cursor-crosshair"
        />
      </div>
    </div>
  );
};
