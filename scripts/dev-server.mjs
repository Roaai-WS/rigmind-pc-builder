/**
 * 零依赖本地开发服务器（不安装任何包）：
 * - 静态资源来自 public/
 * - /api/* 交给真实的 ESA 函数入口 functions/index.js 处理
 * - 支持在工作区根目录放置 .dev.vars（KEY=VALUE）来本地联调实时比价源
 *
 * 用法：node scripts/dev-server.mjs  （或 npm run dev）
 */
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import worker from '../functions/index.js';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const PUBLIC_DIR = path.join(ROOT, 'public');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 8787;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

function parseDevVars(text) {
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

async function loadRuntimeEnv() {
  const env = { ...process.env };
  try {
    const text = await readFile(path.join(ROOT, '.dev.vars'), 'utf8');
    Object.assign(env, parseDevVars(text));
  } catch {
    // 没有 .dev.vars 时使用参考价快照模式
  }
  return env;
}

function sendText(res, status, text) {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  res.end(text);
}

const runtimeEnv = await loadRuntimeEnv();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname.startsWith('/api/')) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const method = (req.method || 'GET').toUpperCase();
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue;
        headers.set(key, Array.isArray(value) ? value.join(', ') : value);
      }
      const hasBody = !['GET', 'HEAD'].includes(method);
      const request = new Request(url, { method, headers, body: hasBody ? Buffer.concat(chunks) : undefined });
      const response = await worker.fetch(request, {}, runtimeEnv);
      const outHeaders = {};
      response.headers.forEach((value, key) => { outHeaders[key] = value; });
      res.writeHead(response.status, outHeaders);
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      sendText(res, 400, 'Bad Request');
      return;
    }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const filePath = path.resolve(PUBLIC_DIR, `.${pathname}`);
    const inside = filePath === PUBLIC_DIR || filePath.startsWith(PUBLIC_DIR + path.sep);
    const hasHiddenSegment = pathname.split('/').some((segment) => segment.startsWith('.') && segment.length > 1);
    if (!inside || hasHiddenSegment) {
      sendText(res, 403, 'Forbidden');
      return;
    }
    try {
      const data = await readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'content-type': MIME[ext] || 'application/octet-stream',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      });
      res.end(data);
    } catch {
      if ((req.headers.accept || '').includes('text/html')) {
        const data = await readFile(path.join(PUBLIC_DIR, 'index.html'));
        res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' });
        res.end(data);
      } else {
        sendText(res, 404, 'Not Found');
      }
    }
  } catch (error) {
    console.error('[dev-server] request failed:', error?.message || error);
    if (!res.headersSent) sendText(res, 500, 'Internal Dev Server Error');
    else res.end();
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[dev-server] 端口 ${PORT} 已被占用，请设置 PORT 环境变量后重试。`);
  } else {
    console.error('[dev-server] failed:', error?.message || error);
  }
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`[RIGMIND] 本地预览: http://${HOST}:${PORT}`);
  console.log('[RIGMIND] API 由 functions/index.js 实时处理；Ctrl+C 停止。');
});
