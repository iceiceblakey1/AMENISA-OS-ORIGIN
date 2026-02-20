import React, { useState, useEffect, useRef } from 'react';
import { VFS } from './vfs';
import { Terminal, Code, Image as ImageIcon, Gamepad2, Folder, Video, Shield, Play, Pause, Square } from 'lucide-react';

export const TerminalApp = ({ osAPI }: any) => {
  const [history, setHistory] = useState<string[]>(['Amnesia OS Terminal v1.0', 'Type "help" for available commands.']);
  const [input, setInput] = useState('');
  const [isPython, setIsPython] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (cmd: string) => {
    const args = cmd.trim().split(' ');
    const base = args[0].toLowerCase();

    if (isPython) {
      if (cmd.trim() === 'exit()') {
        setIsPython(false);
        return 'Exited Python mode.';
      }
      try {
        const res = new Function('return ' + cmd)();
        return String(res);
      } catch (e: any) {
        return `Error: ${e.message}`;
      }
    }

    switch (base) {
      case 'help': return 'Commands: help, clear, ls, cat <file>, echo <text>, python, vpn';
      case 'clear': setHistory([]); return '';
      case 'ls': return VFS.list().join('  ') || 'Directory is empty.';
      case 'cat': return args[1] ? (VFS.read(args[1]) || `cat: ${args[1]}: No such file`) : 'cat: missing operand';
      case 'echo': return args.slice(1).join(' ');
      case 'python': setIsPython(true); return 'Python 3.9.2 (mock) \nType "exit()" to leave.';
      case 'vpn': return 'VPN Status: ' + (osAPI.vpnActive ? 'CONNECTED (Secure Tunnel Active)' : 'DISCONNECTED');
      case '': return '';
      default: return `Command not found: ${base}`;
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newHistory = [...history, `${isPython ? '>>>' : 'root@amnesia:~#'} ${input}`];
    const output = handleCommand(input);
    if (output) newHistory.push(...output.split('\n'));
    setHistory(newHistory);
    setInput('');
  };

  return (
    <div className="bg-black/95 text-green-500 font-mono text-sm h-full p-2 overflow-auto flex flex-col">
      <div className="flex-1">
        {history.map((line, i) => <div key={i} className="whitespace-pre-wrap">{line}</div>)}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={onSubmit} className="flex mt-2">
        <span className="mr-2">{isPython ? '>>>' : 'root@amnesia:~#'}</span>
        <input
          autoFocus
          className="flex-1 bg-transparent outline-none text-green-500"
          value={input}
          onChange={e => setInput(e.target.value)}
        />
      </form>
    </div>
  );
};

export const EditorApp = ({ osAPI, initialFile = '' }: any) => {
  const [filename, setFilename] = useState(initialFile || 'untitled.txt');
  const [content, setContent] = useState(initialFile ? VFS.read(initialFile) : '');

  const handleSave = () => {
    VFS.write(filename, content);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-zinc-300">
      <div className="flex items-center gap-2 p-2 bg-[#2d2d2d] border-b border-[#3d3d3d]">
        <input 
          value={filename} 
          onChange={e => setFilename(e.target.value)}
          className="bg-[#1e1e1e] border border-[#3d3d3d] px-2 py-1 rounded text-sm outline-none focus:border-blue-500"
        />
        <button onClick={handleSave} className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-sm text-white">Save</button>
      </div>
      <textarea 
        value={content}
        onChange={e => setContent(e.target.value)}
        className="flex-1 bg-transparent p-4 outline-none font-mono text-sm resize-none"
        spellCheck={false}
      />
    </div>
  );
};

export const PaintApp = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      <div className="flex items-center gap-4 p-2 bg-zinc-800 border-b border-zinc-700">
        <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
        <input type="range" min="1" max="50" value={brushSize} onChange={e => setBrushSize(parseInt(e.target.value))} />
        <button 
          onClick={() => {
            const canvas = canvasRef.current;
            if (canvas) {
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = '#18181b';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
              }
            }
          }}
          className="px-3 py-1 bg-zinc-700 hover:bg-zinc-600 rounded text-sm text-white ml-auto"
        >
          Clear
        </button>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <canvas
          ref={canvasRef}
          width={1200}
          height={800}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="absolute top-0 left-0 cursor-crosshair"
        />
      </div>
    </div>
  );
};
