import { exec } from 'node:child_process';
import path from 'node:path';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { createApp, getLocalIpAddress } from './server/createApp.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = createApp();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const localIp = getLocalIpAddress();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`SafeShop AI server is running!`);
    console.log(`> Local:   http://localhost:${PORT}`);
    console.log(`> Network: http://${localIp}:${PORT} (Open on other laptops/phones)`);
    console.log(`======================================================\n`);

    // Automatically open the website in the user's default browser!
    try {
      const url = `http://localhost:${PORT}`;
      const openCmd =
        process.platform === 'win32'
          ? `start "" "${url}"`
          : process.platform === 'darwin'
          ? `open "${url}"`
          : `xdg-open "${url}"`;
      exec(openCmd);
    } catch {
      // Fallback quietly if headless
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start SafeShop AI server:', err);
  process.exit(1);
});
