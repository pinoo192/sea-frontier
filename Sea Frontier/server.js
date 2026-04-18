const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = require('mime');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);

  // Определяем путь к файлу
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);

  // Защита от выхода за пределы корня
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  const contentType = mime.getType(filePath) || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 — Страница не найдена</h1>');
      } else {
        res.writeHead(500);
        res.end(`Ошибка сервера: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`✅ Сервер запущен на http://${HOST}:${PORT}`);
  console.log(`🌍 Доступно для всех`);
  console.log(`📁 Корень: ${__dirname}`);
});