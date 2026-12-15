import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const mime = {
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const base = new URL(process.argv.includes('--dist') ? './dist/' : './', import.meta.url)
const port = Number(process.env.PORT || 4173)
createServer(async (req, res) => {
  try {
    let path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    if (!/^(?:assets\/)?[\w.-]+$/.test(path) || !mime[extname(path)] || path === 'server.js') throw Error()
    let buf = await readFile(new URL('./' + path, base))
    res.writeHead(200, { 'Content-Type': mime[extname(path)], 'Cache-Control': 'no-cache' })
    res.end(buf)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, process.env.HOST || '127.0.0.1', () => console.log('Underpond http://localhost:' + port))
