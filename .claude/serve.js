// Yerel önizleme sunucusu: node .claude/serve.js  ->  http://localhost:8765
// (.claude klasörü GitHub Pages'te yayınlanmaz)
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT) || 8765;
const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf'
};

http.createServer((req, res) => {
    let p;
    try {
        p = decodeURIComponent(req.url.split('?')[0]);
    } catch (e) {
        res.writeHead(400);
        return res.end('Bad Request');
    }
    if (p.endsWith('/')) p += 'index.html';
    const file = path.resolve(root, '.' + p);
    if (file !== root && !file.startsWith(root + path.sep)) {
        res.writeHead(403);
        return res.end();
    }
    fs.readFile(file, (err, data) => {
        if (err) {
            // Like GitHub Pages: serve the site's 404.html for missing paths
            return fs.readFile(path.join(root, '404.html'), (e404, page) => {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
                res.end(e404 ? '404' : page);
            });
        }
        res.writeHead(200, {
            'Content-Type': types[path.extname(file)] || 'application/octet-stream',
            'Cache-Control': 'no-store'
        });
        res.end(data);
    });
}).listen(port, () => console.log(`http://localhost:${port}`));
