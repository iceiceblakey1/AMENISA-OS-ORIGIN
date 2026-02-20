/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { VFS } from './system/vfs';
import { AppRegistry } from './system/apps';
import { Power, Shield, Wifi, Battery, ChevronUp } from 'lucide-react';

const Window = ({ win, osAPI, isFocused, onFocus, onClose, onMinimize, onMaximize }: any) => {
  const controls = useDragControls();
  
  return (
    <motion.div
      drag
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        zIndex: win.zIndex,
        ...(win.isMaximized ? { left: 0, top: 0, width: '100%', height: 'calc(100% - 48px)' } : { width: win.width, height: win.height })
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={win.isMaximized ? {} : { left: win.x, top: win.y, position: 'absolute' }}
      onMouseDown={onFocus}
      className={`absolute bg-zinc-900/95 backdrop-blur-2xl border ${isFocused ? 'border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'border-white/10 shadow-2xl'} rounded-xl overflow-hidden flex flex-col ${win.isMaximized ? 'rounded-none' : ''}`}
    >
      <div 
        onPointerDown={(e) => controls.start(e)}
        onDoubleClick={onMaximize}
        className="h-10 bg-zinc-800/80 border-b border-white/5 flex items-center px-4 justify-between cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2 text-zinc-300 text-sm font-medium">
          <win.icon size={16} className="text-blue-400" />
          {win.title}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onMinimize} className="w-3.5 h-3.5 rounded-full bg-yellow-500 hover:bg-yellow-400 transition-colors" />
          <button onClick={onMaximize} className="w-3.5 h-3.5 rounded-full bg-green-500 hover:bg-green-400 transition-colors" />
          <button onClick={onClose} className="w-3.5 h-3.5 rounded-full bg-red-500 hover:bg-red-400 transition-colors" />
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <win.component {...win.props} osAPI={osAPI} />
      </div>
    </motion.div>
  );
};

export default function App() {
  const [windows, setWindows] = useState<any[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [vpnActive, setVpnActive] = useState(false);
  const [burnPhase, setBurnPhase] = useState<'none' | 'initiating' | 'burning'>('none');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    VFS.init();
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const osAPI = {
    vpnActive,
    setVpnActive,
    openApp: (appId: string, props = {}) => {
      const appDef = AppRegistry[appId];
      if (!appDef) return;
      
      const id = `${appId}_${Date.now()}`;
      setWindows(prev => [...prev, {
        id,
        appId,
        title: appDef.title,
        icon: appDef.icon,
        component: appDef.component,
        x: Math.random() * 100 + 50,
        y: Math.random() * 100 + 50,
        width: appDef.defaultWidth,
        height: appDef.defaultHeight,
        zIndex: prev.length + 1,
        isMinimized: false,
        isMaximized: false,
        props
      }]);
      setFocusedId(id);
      setIsStartOpen(false);
    },
    burnItDown: () => {
      setBurnPhase('initiating');
    }
  };

  const focusWindow = (id: string) => {
    setFocusedId(id);
    setWindows(prev => {
      const maxZ = Math.max(...prev.map(w => w.zIndex), 0);
      return prev.map(w => w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w);
    });
  };

  const closeWindow = (id: string) => setWindows(prev => prev.filter(w => w.id !== id));
  const minimizeWindow = (id: string) => setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
  const maximizeWindow = (id: string) => setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));

  const confirmBurn = () => {
    setBurnPhase('burning');
    VFS.burn();
    setTimeout(() => {
      window.location.reload();
    }, 4000);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[url('https://picsum.photos/seed/cyberpunk/1920/1080?blur=4')] bg-cover bg-center text-zinc-200 font-sans relative">
      {/* Desktop Icons */}
      <div className="absolute inset-0 p-4 flex flex-col flex-wrap gap-4 content-start z-0">
        {Object.values(AppRegistry).map(app => (
          <div 
            key={app.id} 
            onClick={() => osAPI.openApp(app.id)}
            className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/10 cursor-pointer w-24 transition-colors"
          >
            <div className="bg-black/40 p-3 rounded-2xl backdrop-blur-md border border-white/10 shadow-lg">
              <app.icon size={32} className="text-white drop-shadow-lg" />
            </div>
            <span className="text-xs text-center drop-shadow-md text-white font-medium tracking-wide">{app.title}</span>
          </div>
        ))}
      </div>

      {/* Windows */}
      <AnimatePresence>
        {windows.map(win => !win.isMinimized && (
          <Window 
            key={win.id} 
            win={win} 
            osAPI={osAPI}
            isFocused={focusedId === win.id}
            onFocus={() => focusWindow(win.id)}
            onClose={() => closeWindow(win.id)}
            onMinimize={() => minimizeWindow(win.id)}
            onMaximize={() => maximizeWindow(win.id)}
          />
        ))}
      </AnimatePresence>

      {/* Taskbar */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-zinc-950/90 backdrop-blur-2xl border-t border-white/10 flex items-center px-2 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
        <button 
          onClick={() => setIsStartOpen(!isStartOpen)}
          className={`p-2 rounded-lg transition-colors ${isStartOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}
        >
          <Power size={20} className="text-blue-400" />
        </button>
        
        <div className="flex-1 flex items-center gap-1 px-4 overflow-x-auto">
          {windows.map(win => (
            <button
              key={win.id}
              onClick={() => win.isMinimized ? focusWindow(win.id) : (focusedId === win.id ? minimizeWindow(win.id) : focusWindow(win.id))}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md max-w-[150px] transition-colors ${focusedId === win.id && !win.isMinimized ? 'bg-white/20 border-b-2 border-blue-400' : 'hover:bg-white/10'}`}
            >
              <win.icon size={14} className="shrink-0" />
              <span className="text-xs truncate">{win.title}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 px-4 text-zinc-400">
          <ChevronUp size={16} className="hover:text-white cursor-pointer" />
          <Shield size={16} className={`cursor-pointer ${vpnActive ? 'text-green-500' : 'hover:text-white'}`} onClick={() => osAPI.openApp('vpn')} />
          <Wifi size={16} />
          <Battery size={16} />
          <div className="text-xs text-right leading-tight">
            <div>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            <div>{time.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      {/* Start Menu */}
      <AnimatePresence>
        {isStartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-14 left-2 w-80 bg-zinc-900/95 backdrop-blur-3xl border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col"
          >
            <div className="p-4 border-b border-white/5 bg-zinc-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">A</div>
                <div>
                  <div className="font-bold text-sm">Admin</div>
                  <div className="text-xs text-zinc-400">Amnesia OS</div>
                </div>
              </div>
            </div>
            <div className="p-2 flex-1 grid grid-cols-3 gap-2">
              {Object.values(AppRegistry).map(app => (
                <button 
                  key={app.id}
                  onClick={() => osAPI.openApp(app.id)}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <app.icon size={24} className="text-blue-400" />
                  <span className="text-[10px] text-center">{app.title}</span>
                </button>
              ))}
            </div>
            <div className="p-2 border-t border-white/5 bg-zinc-950/50">
              <button 
                onClick={osAPI.burnItDown}
                className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-red-900/30 hover:bg-red-600 text-red-400 hover:text-white transition-colors font-bold text-sm"
              >
                <Power size={16} />
                BURN IT DOWN
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Burn Overlay */}
      {burnPhase === 'initiating' && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-zinc-900 border border-red-500/50 p-8 rounded-2xl max-w-md text-center shadow-[0_0_50px_rgba(239,68,68,0.2)]">
            <Power size={64} className="text-red-500 mx-auto mb-6 animate-pulse" />
            <h2 className="text-2xl font-bold text-white mb-4">INITIATE BURN PROTOCOL?</h2>
            <p className="text-zinc-400 mb-8">This action is irreversible. All local data, files, and session history will be permanently destroyed. The environment will be sanitized.</p>
            <div className="flex gap-4 justify-center">
              <button onClick={() => setBurnPhase('none')} className="px-6 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition-colors">CANCEL</button>
              <button onClick={confirmBurn} className="px-6 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all">BURN IT DOWN</button>
            </div>
          </div>
        </div>
      )}

      {burnPhase === 'burning' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[10000] bg-red-950 flex items-center justify-center overflow-hidden pointer-events-none"
        >
          <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/noise/1920/1080')] opacity-20 mix-blend-overlay animate-pulse"></div>
          <div className="absolute inset-0 bg-black/50"></div>
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.02, 1], rotate: [0, -0.5, 0.5, 0] }}
            transition={{ repeat: Infinity, duration: 0.05 }}
            className="text-red-500 font-mono text-5xl md:text-7xl font-black text-center tracking-tighter z-10 mix-blend-screen"
          >
            <div className="animate-bounce mb-8">⚠️</div>
            SYSTEM PURGE<br/>IN PROGRESS
            <div className="text-xl mt-8 font-normal tracking-widest opacity-80">SANITIZING ENVIRONMENT...</div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

