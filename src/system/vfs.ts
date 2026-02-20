export const VFS = {
  init: () => {
    if (!localStorage.getItem('vfs_readme.txt')) {
      localStorage.setItem('vfs_readme.txt', 'Welcome to Amnesia OS.\n\nThis is an ephemeral environment.\n\nFeatures:\n- Terminal (with mock Python REPL)\n- Code Editor\n- Paint\n- File Manager\n- Secure Tunnel (Simulated VPN)\n\nWARNING: Using the "Burn It Down" protocol will permanently erase all data and sanitize the session.');
    }
  },
  read: (filename: string) => localStorage.getItem(`vfs_${filename}`) || '',
  write: (filename: string, content: string) => localStorage.setItem(`vfs_${filename}`, content),
  list: () => Object.keys(localStorage).filter(k => k.startsWith('vfs_')).map(k => k.replace('vfs_', '')),
  remove: (filename: string) => localStorage.removeItem(`vfs_${filename}`),
  burn: () => {
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('vfs_')) localStorage.removeItem(k);
    });
    sessionStorage.clear();
  }
};
