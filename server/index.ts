import path from 'node:path';
import { createApp } from './app';

const port = Number(process.env.PORT) || 8080;
const app = createApp({
  distDir: path.resolve(process.env.DIST_DIR || 'dist'),
  noindex: process.env.NOINDEX === '1',
});

const server = app.listen(port, () => console.log(`asrax site listening on ${port}`));

// Access log on stdout, as nginx wrote one.
server.on('request', (req, res) => {
  res.on('finish', () => console.log(`${req.method} ${req.url} ${res.statusCode}`));
});

// Keep idle connections as long as nginx did, so the proxy in front never reuses a closed one.
server.keepAliveTimeout = 75_000;
server.headersTimeout = 76_000;

// As the container's first process, Node ignores SIGTERM unless it is handled.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
