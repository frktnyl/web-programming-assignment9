import express from "express";
import cors from "cors";
import {
  getAllBooks,
  getBookById,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
} from "./booksStore.js";
import {
  parsePositiveInt,
  validateCompleteBook,
  extractPatchFields,
  validateQueryParams,
} from "./validate.js";

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);

app.use(express.json());

// Malformed JSON handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }
  return next(err);
});

function hasDuplicateBook(books, title, author, excludeId = null) {
  const normTitle = title.trim().toLowerCase();
  const normAuthor = author.trim().toLowerCase();
  return books.some(
    (b) =>
      b.id !== excludeId &&
      b.title.trim().toLowerCase() === normTitle &&
      b.author.trim().toLowerCase() === normAuthor
  );
}

// GET /api/stats
app.get("/api/stats", async (req, res) => {
  const books = await getAllBooks();
  const total = books.length;
  const read = books.filter((b) => b.read).length;
  const unread = total - read;

  const ratedBooks = books.filter((b) => b.rating !== null);
  const averageRating =
    ratedBooks.length > 0
      ? Number(
          (
            ratedBooks.reduce((sum, b) => sum + b.rating, 0) / ratedBooks.length
          ).toFixed(2)
        )
      : null;

  const byGenre = {};
  for (const book of books) {
    byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
  }

  return res.status(200).json({
    total,
    read,
    unread,
    averageRating,
    byGenre,
  });
});

// GET /api/books
app.get("/api/books", async (req, res) => {
  const { error, value: filters } = validateQueryParams(req.query);
  if (error) {
    return res.status(400).json({ error });
  }

  let results = await getAllBooks();

  if (filters.genre !== null) {
    results = results.filter((b) => b.genre === filters.genre);
  }

  if (filters.read !== null) {
    results = results.filter((b) => b.read === filters.read);
  }

  if (filters.q !== null && filters.q.length > 0) {
    results = results.filter(
      (b) =>
        b.title.toLowerCase().includes(filters.q) ||
        b.author.toLowerCase().includes(filters.q)
    );
  }

  const sorted = [...results];
  const direction = filters.order === "desc" ? -1 : 1;

  if (filters.sort === null) {
    sorted.sort((a, b) => (a.id - b.id) * direction);
  } else if (filters.sort === "title" || filters.sort === "author") {
    sorted.sort(
      (a, b) =>
        a[filters.sort].localeCompare(b[filters.sort], undefined, {
          sensitivity: "base",
        }) * direction
    );
  } else if (filters.sort === "year") {
    sorted.sort((a, b) => (a.year - b.year) * direction);
  } else if (filters.sort === "rating") {
    sorted.sort((a, b) => {
      if (a.rating === null && b.rating === null) return 0;
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      return (a.rating - b.rating) * direction;
    });
  }

  const startIndex = (filters.page - 1) * filters.limit;
  const paginated = sorted.slice(startIndex, startIndex + filters.limit);

  return res.status(200).json(paginated);
});

// GET /api/books/:id
app.get("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book id must be a positive integer" });
  }

  const book = await getBookById(id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  return res.status(200).json(book);
});

// POST /api/books
app.post("/api/books", async (req, res) => {
  const { error, value } = validateCompleteBook(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const existingBooks = await getAllBooks();
  if (hasDuplicateBook(existingBooks, value.title, value.author)) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const created = await createBook(value);
  return res
    .status(201)
    .location(`/api/books/${created.id}`)
    .json(created);
});

// PUT /api/books/:id
app.put("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book id must be a positive integer" });
  }

  const existing = await getBookById(id);
  if (!existing) {
    return res.status(404).json({ error: "Book not found" });
  }

  const { error, value } = validateCompleteBook(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const allBooks = await getAllBooks();
  if (hasDuplicateBook(allBooks, value.title, value.author, id)) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const updated = await replaceBook(id, value);
  return res.status(200).json(updated);
});

// PATCH /api/books/:id
app.patch("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book id must be a positive integer" });
  }

  const existing = await getBookById(id);
  if (!existing) {
    return res.status(404).json({ error: "Book not found" });
  }

  const { error: patchError, patch } = extractPatchFields(req.body);
  if (patchError) {
    return res.status(400).json({ error: patchError });
  }

  const mergedCandidate = {
    ...existing,
    ...patch,
  };

  const { error: validationError, value: validatedBook } =
    validateCompleteBook(mergedCandidate);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const allBooks = await getAllBooks();
  if (
    hasDuplicateBook(allBooks, validatedBook.title, validatedBook.author, id)
  ) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const updated = await updateBook(id, validatedBook);
  return res.status(200).json(updated);
});

// DELETE /api/books/:id
app.delete("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book id must be a positive integer" });
  }

  const deleted = await deleteBook(id);
  if (!deleted) {
    return res.status(404).json({ error: "Book not found" });
  }

  return res.status(204).send();
});

// Deliberate async error route to verify Express 5 async error handling
app.get("/api/crash", async (req, res) => {
  throw new Error("Simulated async failure");
});

// 404 fallback for unmatched /api routes
app.use("/api", (req, res) => {
  return res.status(404).json({ error: "Not found" });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});