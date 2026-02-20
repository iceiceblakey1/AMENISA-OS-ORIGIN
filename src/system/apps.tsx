import { Terminal, Code, Image as ImageIcon, Gamepad2, Folder, Video, Shield } from 'lucide-react';
import { TerminalApp, EditorApp, PaintApp } from './apps1';
import { SnakeApp, FileManagerApp, VideoEditorApp, VPNApp } from './apps2';

export const AppRegistry: Record<string, any> = {
  terminal: { id: 'terminal', title: 'Terminal', icon: Terminal, component: TerminalApp, defaultWidth: 600, defaultHeight: 400 },
  editor: { id: 'editor', title: 'Code Editor', icon: Code, component: EditorApp, defaultWidth: 700, defaultHeight: 500 },
  paint: { id: 'paint', title: 'Paint', icon: ImageIcon, component: PaintApp, defaultWidth: 800, defaultHeight: 600 },
  snake: { id: 'snake', title: 'Snake', icon: Gamepad2, component: SnakeApp, defaultWidth: 400, defaultHeight: 450 },
  files: { id: 'files', title: 'File Manager', icon: Folder, component: FileManagerApp, defaultWidth: 600, defaultHeight: 400 },
  video: { id: 'video', title: 'Video Editor', icon: Video, component: VideoEditorApp, defaultWidth: 900, defaultHeight: 600 },
  vpn: { id: 'vpn', title: 'Network Security', icon: Shield, component: VPNApp, defaultWidth: 400, defaultHeight: 300 },
};
