// Runs the /api functions inside `vite dev` and `vite preview`, as Vercel does in production.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

export default function localApi() {
  const root = process.cwd();
  const attach = (server) => {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, 'http://localhost');
      if (!/^\/api\/[a-z/]+$/.test(url.pathname)) return next();
      const file = join(root, `${url.pathname}.js`);
      const handler = existsSync(file) ? (await import(pathToFileURL(file)))[req.method] : null;
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const response = handler
        ? await handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }))
        : new Response('Not found', { status: 404 });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return undefined;
    });
  };
  return {
    name: 'luxora-local-api',
    config: (_, { mode }) => { Object.assign(process.env, { ...loadEnv(mode, root, ''), ...process.env }); },
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
