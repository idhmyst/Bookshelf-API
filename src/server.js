import http from 'http';
import { addBook, getAllBooks, getBookById, updateBook, deleteBook } from './handler.js';

const server = http.createServer((req, res) => {
  const { method, url } = req;

  const booksPath = /^\/books$/;
  const bookByIdPath = /^\/books\/([^/]+)$/;

  if (booksPath.test(url)) {
    if (method === 'POST') return addBook(req, res);
    if (method === 'GET') return getAllBooks(req, res);
  }

  const match = url.match(bookByIdPath);
  if (match) {
    const id = match[1];
    if (method === 'GET') return getBookById(req, res, id);
    if (method === 'PUT') return updateBook(req, res, id);
    if (method === 'DELETE') return deleteBook(req, res, id);
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ status: 'fail', message: 'Route tidak ditemukan' }));
});

const PORT = 9000;
server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
