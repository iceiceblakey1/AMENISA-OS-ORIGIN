import React, { useState, useEffect, useRef } from 'react';
import { VFS } from './vfs';
import { Terminal, Code, Image as ImageIcon, Gamepad2, Folder, Video, Shield, Play, Pause, Square } from 'lucide-react';

export const SnakeApp = () => {
  const [snake, setSnake] = useState([{x: 10, y: 10}]);
  const [food, setFood] = useState({x: 15, y: 15});
  const [dir, setDir] = useState({x: 1, y: 0});
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.key) {
        case 'ArrowUp': if (dir.y === 0) setDir({x: 0, y: -1}); break;
        case 'ArrowDown': if (dir.y === 0) setDir({x: 0, y: 1}); break;
        case 'ArrowLeft': if (dir.x === 0) setDir({x: -1, y: 0}); break;
        case 'ArrowRight': if (dir.x === 0) setDir({x: 1, y: 0}); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dir]);

  useEffect(() => {
    if (gameOver) return;
    const moveSnake = () => {
      setSnake(prev => {
        const head = { x: prev[0].x + dir.x, y: prev[0].y + dir.y };
        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) {
          setGameOver(true);
          return prev;
        }
        if (prev.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          return prev;
        }
        const newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 10);
          setFood({ x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) });
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    };
    const interval = setInterval(moveSnake, 150);
    return () => clearInterval(interval);
  }, [dir, food, gameOver]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-zinc-950 text-white relative">
      <div className="mb-4 font-mono text-xl">Score: {score}</div>
      <div className="relative w-[300px] h-[300px] bg-zinc-900 border-2 border-zinc-700">
        {snake.map((segment, i) => (
          <div key={i} className="absolute bg-green-500" style={{ left: `${segment.x * 5}%`, top: `${segment.y * 5}%`, width: '5%', height: '5%' }} />
        ))}
        <div className="absolute bg-red-500 rounded-full" style={{ left: `${food.x * 5}%`, top: `${food.y * 5}%`, width: '5%', height: '5%' }} />
      </div>
      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold text-red-500 mb-4">GAME OVER</div>
          <button 
            onClick={() => { setSnake([{x: 10, y: 10}]); setDir({x: 1, y: 0}); setScore(0); setGameOver(false); }}
            className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded font-bold"
          >
            RESTART
          </button>
        </div>
      )}
    </div>
  );
};

export const FileManagerApp = ({ osAPI }: any) => {
  const [files, setFiles] = useState(VFS.list());

  const refresh = () => setFiles(VFS.list());

  const openFile = (file: string) => {
    osAPI.openApp('editor', { initialFile: file });
  };

  const deleteFile = (e: React.MouseEvent, file: string) => {
    e.stopPropagation();
    VFS.remove(file);
    refresh();
  };

  return (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-200">
      <div className="p-2 bg-zinc-800 border-b border-zinc-700 flex justify-between items-center">
        <span className="font-medium text-sm">C:\\Amnesia\\Files</span>
        <button onClick={refresh} className="text-xs bg-zinc-700 px-2 py-1 rounded hover:bg-zinc-600">Refresh</button>
      </div>
      <div className="flex-1 p-4 grid grid-cols-4 gap-4 content-start overflow-auto">
        {files.length === 0 && <div className="col-span-4 text-center text-zinc-500 mt-10">No files found.</div>}
        {files.map(file => (
          <div 
            key={file} 
            onClick={() => openFile(file)}
            className="flex flex-col items-center gap-2 p-3 rounded hover:bg-zinc-800 cursor-pointer group relative"
          >
            <Folder size={48} className="text-blue-400" />
            <span className="text-xs text-center truncate w-full">{file}</span>
            <button 
              onClick={(e) => deleteFile(e, file)}
              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const VideoEditorApp = () => {
  return (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-300 text-xs">
      <div className="flex-1 flex">
        <div className="w-1/4 border-r border-zinc-800 p-2 overflow-auto">
          <div className="font-bold mb-2 text-zinc-400 uppercase tracking-wider">Project Media</div>
          <div className="bg-zinc-800 p-2 rounded flex items-center gap-2 cursor-pointer hover:bg-zinc-700">
            <Video size={14} className="text-blue-400" /> sample_video.mp4
          </div>
        </div>
        <div className="w-3/4 p-2 flex flex-col items-center justify-center bg-black relative">
          <video 
            controls 
            className="max-h-full max-w-full rounded shadow-2xl" 
            src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" 
            poster="https://picsum.photos/seed/bunny/800/450"
          />
        </div>
      </div>
      <div className="h-1/3 border-t border-zinc-800 p-2 flex flex-col bg-zinc-950">
        <div className="flex gap-2 mb-2 items-center">
          <button className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-green-400"><Play size={14} /></button>
          <button className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-yellow-400"><Pause size={14} /></button>
          <button className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-red-400"><Square size={14} /></button>
          <div className="w-px h-4 bg-zinc-700 mx-2"></div>
          <button className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded">Split</button>
          <button className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded">Delete</button>
          <button className="px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded text-white ml-auto">Export</button>
        </div>
        <div className="flex-1 bg-zinc-900 rounded relative overflow-hidden border border-zinc-800">
          <div className="absolute top-0 bottom-0 left-1/4 w-0.5 bg-red-500 z-10 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
          <div className="h-8 bg-blue-900/50 mt-2 mx-2 rounded border border-blue-700/50 flex items-center px-2 text-[10px] text-blue-200 truncate">V1: sample_video.mp4</div>
          <div className="h-8 bg-green-900/50 mt-2 mx-2 rounded border border-green-700/50 w-1/2 flex items-center px-2 text-[10px] text-green-200 truncate">A1: Audio Track</div>
        </div>
      </div>
    </div>
  );
};

export const VPNApp = ({ osAPI }: any) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-zinc-950 text-zinc-200 p-6">
      <Shield size={64} className={osAPI.vpnActive ? "text-green-500 mb-4" : "text-zinc-600 mb-4"} />
      <h2 className="text-xl font-bold mb-2">Secure Tunnel</h2>
      <p className="text-center text-sm text-zinc-400 mb-8 max-w-xs">
        {osAPI.vpnActive 
          ? "Your connection within Amnesia OS is currently routed through a secure virtual tunnel."
          : "Your connection is exposed. Enable the secure tunnel to encrypt internal traffic."}
      </p>
      <button 
        onClick={() => osAPI.setVpnActive(!osAPI.vpnActive)}
        className={`px-8 py-3 rounded-full font-bold tracking-wider transition-all ${osAPI.vpnActive ? 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'}`}
      >
        {osAPI.vpnActive ? 'DISCONNECT' : 'CONNECT'}
      </button>
      <div className="mt-auto text-[10px] text-zinc-600 text-center max-w-xs">
        Note: This simulates a secure tunnel within the Web OS environment. It does not encrypt your host device's external traffic.
      </div>
    </div>
  );
};
