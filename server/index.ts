import path from 'node:path';
import express from 'express';
import { createApp } from './app';
import { contentServersFromEnv } from './content/api';
import { configureServer } from './serve';

const port = Number(process.env.PORT) || 8080;
const internalPort = Number(process.env.INTERNAL_PORT) || 8081;
const distDir = path.resolve(process.env.DIST_DIR || 'dist');
const { publicHandler, internalHandler } = contentServersFromEnv(process.env, distDir);

const app = createApp({
  distDir,
  noindex: process.env.NOINDEX === '1',
  // Blog, news and read-only content API; off unless CONTENT_ENABLED=1.
  content: publicHandler,
});

const server = app.listen(port, () => console.log(`asrax site listening on ${port}`));
configureServer(server);

const internalApp = internalHandler ? express().disable('x-powered-by').use(internalHandler) : undefined;
const internalServer = internalApp?.listen(internalPort, () => console.log(`asrax internal content API listening on ${internalPort}`));
if (internalServer) configureServer(internalServer);

// As the container's first process, Node ignores SIGTERM unless it is handled.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    internalServer?.close();
    internalServer?.closeIdleConnections();
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
