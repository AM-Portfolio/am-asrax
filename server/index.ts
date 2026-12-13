import path from 'node:path';
import { createApp } from './app';
import { configureServer } from './serve';

const port = Number(process.env.PORT) || 8080;
const app = createApp({
  distDir: path.resolve(process.env.DIST_DIR || 'dist'),
  noindex: process.env.NOINDEX === '1',
});

const server = app.listen(port, () => console.log(`asrax site listening on ${port}`));
configureServer(server);

// As the container's first process, Node ignores SIGTERM unless it is handled.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
