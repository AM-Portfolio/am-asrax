/** How the listening server behaves around the app: idle timeouts and the access log. */
import type { IncomingMessage, Server } from 'node:http';

function accessLine(req: IncomingMessage, status: number): string {
  // Cloudflare puts the visitor's address here; anything that is not an address is left out.
  const address = String(req.headers['cf-connecting-ip'] ?? '');
  const ip = /^[0-9a-f:.]{1,45}$/i.test(address) ? address : '-';
  // JSON quoting keeps a header from forging further fields.
  const agent = JSON.stringify(req.headers['user-agent'] ?? '');
  const referrer = JSON.stringify(req.headers.referer ?? '');
  return `${req.method} ${req.url} ${status} ip=${ip} ua=${agent} ref=${referrer}`;
}

export function configureServer(server: Server, log: (line: string) => void = console.log): void {
  // Longer than the proxy in front keeps idle connections, so it never reuses a closed one.
  server.keepAliveTimeout = 95_000;
  server.headersTimeout = 96_000;

  server.on('request', (req, res) => {
    // Kube probes come straight to the pod; visitors always carry Cloudflare's header.
    if (req.headers['user-agent']?.startsWith('kube-probe/') && !req.headers['cf-connecting-ip']) return;
    res.on('finish', () => log(accessLine(req, res.statusCode)));
  });
}
