import { nanoid } from 'nanoid';
import books from './books.js';

const json = (res, statusCode, payload) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
};

export const addBook = (req, res) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    const { name, year, author, summary, publisher, pageCount, readPage, reading } = JSON.parse(body);

    if (!name) {
      return json(res, 400, {
        status: 'fail',
        message: 'Gagal menambahkan buku. Mohon isi nama buku',
      });
    }

    if (readPage > pageCount) {
      return json(res, 400, {
        status: 'fail',
        message: 'Gagal menambahkan buku. readPage tidak boleh lebih besar dari pageCount',
      });
    }

    const id = nanoid(16);
    const finished = pageCount === readPage;
    const insertedAt = new Date().toISOString();
    const updatedAt = insertedAt;

    books.push({ id, name, year, author, summary, publisher, pageCount, readPage, finished, reading, insertedAt, updatedAt });

    return json(res, 201, {
      status: 'success',
      message: 'Buku berhasil ditambahkan',
      data: { bookId: id },
    });
  });
};

export const getAllBooks = (req, res) => {
  const url = new URL(req.url, `http://localhost`);
  const readingParam = url.searchParams.get('reading');
  const finishedParam = url.searchParams.get('finished');
  const nameParam = url.searchParams.get('name');

  let result = books;

  if (readingParam !== null) {
    result = result.filter((b) => b.reading === (readingParam === '1'));
  }

  if (finishedParam !== null) {
    result = result.filter((b) => b.finished === (finishedParam === '1'));
  }

  if (nameParam !== null) {
    result = result.filter((b) => b.name.toLowerCase().includes(nameParam.toLowerCase()));
  }

  return json(res, 200, {
    status: 'success',
    data: {
      books: result.map(({ id, name, publisher }) => ({ id, name, publisher })),
    },
  });
};

export const getBookById = (req, res, id) => {
  const book = books.find((b) => b.id === id);

  if (!book) {
    return json(res, 404, {
      status: 'fail',
      message: 'Buku tidak ditemukan',
    });
  }

  return json(res, 200, {
    status: 'success',
    data: { book },
  });
};

export const updateBook = (req, res, id) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    const { name, year, author, summary, publisher, pageCount, readPage, reading } = JSON.parse(body);

    if (!name) {
      return json(res, 400, {
        status: 'fail',
        message: 'Gagal memperbarui buku. Mohon isi nama buku',
      });
    }

    if (readPage > pageCount) {
      return json(res, 400, {
        status: 'fail',
        message: 'Gagal memperbarui buku. readPage tidak boleh lebih besar dari pageCount',
      });
    }

    const index = books.findIndex((b) => b.id === id);

    if (index === -1) {
      return json(res, 404, {
        status: 'fail',
        message: 'Gagal memperbarui buku. Id tidak ditemukan',
      });
    }

    books[index] = {
      ...books[index],
      name, year, author, summary, publisher, pageCount, readPage, reading,
      finished: pageCount === readPage,
      updatedAt: new Date().toISOString(),
    };

    return json(res, 200, {
      status: 'success',
      message: 'Buku berhasil diperbarui',
    });
  });
};

export const deleteBook = (req, res, id) => {
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return json(res, 404, {
      status: 'fail',
      message: 'Buku gagal dihapus. Id tidak ditemukan',
    });
  }

  books.splice(index, 1);

  return json(res, 200, {
    status: 'success',
    message: 'Buku berhasil dihapus',
  });
};
