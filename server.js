// ============================================================
// SCSJ4383 Software Construction - Assignment 2
// Application: Book Manager
// Framework: Express.js (Node.js)
// RESTful Web Services: GET /api/books & POST /api/books
// ============================================================

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ── Framework Middleware Setup ────────────────────────────────
app.use(cors());                                    // Allow cross-origin requests
app.use(express.json());                            // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));    // Parse URL-encoded bodies
app.use(express.static(path.join(__dirname, 'public'))); // Serve frontend files

// ── In-Memory Data Store (no database needed) ────────────────
let books = [
  { id: 1, title: 'Clean Code',                author: 'Robert C. Martin', genre: 'Programming', year: 2008 },
  { id: 2, title: 'The Pragmatic Programmer',  author: 'Andrew Hunt',      genre: 'Programming', year: 1999 },
  { id: 3, title: 'Design Patterns',           author: 'Gang of Four',     genre: 'Programming', year: 1994 },
];
let nextId = 4;

// ============================================================
// FUNCTIONALITY 1 — GET ALL BOOKS  ★ RESTful Web Service #1 ★
// HTTP Method : GET
// Endpoint    : /api/books
// Description : Returns all books as a JSON array
// ============================================================
app.get('/api/books', (req, res) => {
  res.status(200).json({
    success : true,
    count   : books.length,
    data    : books,
  });
});

// ============================================================
// FUNCTIONALITY 2 — GET SINGLE BOOK BY ID
// HTTP Method : GET
// Endpoint    : /api/books/:id
// Description : Returns one book matched by its numeric ID
// ============================================================
app.get('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }
  res.status(200).json({ success: true, data: book });
});

// ============================================================
// FUNCTIONALITY 3 — ADD A NEW BOOK  ★ RESTful Web Service #2 ★
// HTTP Method : POST
// Endpoint    : /api/books
// Body (JSON) : { "title", "author", "genre", "year" }
// Description : Creates a new book and returns it with its ID
// ============================================================
app.post('/api/books', (req, res) => {
  const { title, author, genre, year } = req.body;

  if (!title || !author || !genre || !year) {
    return res.status(400).json({
      success : false,
      message : 'All fields (title, author, genre, year) are required.',
    });
  }

  const newBook = { id: nextId++, title, author, genre, year: parseInt(year) };
  books.push(newBook);

  res.status(201).json({
    success : true,
    message : 'Book added successfully.',
    data    : newBook,
  });
});

// ============================================================
// FUNCTIONALITY 4 — UPDATE A BOOK
// HTTP Method : PUT
// Endpoint    : /api/books/:id
// Body (JSON) : Any subset of { title, author, genre, year }
// Description : Updates the specified book's details
// ============================================================
app.put('/api/books/:id', (req, res) => {
  const index = books.findIndex(b => b.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }

  const { title, author, genre, year } = req.body;
  books[index] = {
    ...books[index],
    title  : title  || books[index].title,
    author : author || books[index].author,
    genre  : genre  || books[index].genre,
    year   : year   ? parseInt(year) : books[index].year,
  };

  res.status(200).json({
    success : true,
    message : 'Book updated successfully.',
    data    : books[index],
  });
});

// ============================================================
// FUNCTIONALITY 5 — DELETE A BOOK
// HTTP Method : DELETE
// Endpoint    : /api/books/:id
// Description : Removes the book with the given ID
// ============================================================
app.delete('/api/books/:id', (req, res) => {
  const index = books.findIndex(b => b.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }

  const deleted = books.splice(index, 1)[0];
  res.status(200).json({
    success : true,
    message : `Book "${deleted.title}" deleted successfully.`,
    data    : deleted,
  });
});

// ── Serve frontend SPA ────────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅  Book Manager is running at http://localhost:${PORT}`);
  console.log(`📚  REST API base URL : http://localhost:${PORT}/api/books\n`);
});
