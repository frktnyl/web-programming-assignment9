export const ALLOWED_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

export const ALLOWED_SORT_FIELDS = ["title", "author", "year", "rating"];
export const ALLOWED_ORDERS = ["asc", "desc"];

export function parsePositiveInt(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^[1-9]\d*$/.test(value)) {
    const num = Number(value);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  return null;
}

export function validateCompleteBook(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const { title, author, year, genre, read, rating } = body;

  if (typeof title !== "string" || title.trim().length < 1 || title.trim().length > 100) {
    return { error: "title must be a string between 1 and 100 characters" };
  }

  if (typeof author !== "string" || author.trim().length < 1 || author.trim().length > 100) {
    return { error: "author must be a string between 1 and 100 characters" };
  }

  const currentYear = new Date().getFullYear();
  if (typeof year !== "number" || !Number.isInteger(year) || year < 1000 || year > currentYear) {
    return { error: `year must be an integer between 1000 and ${currentYear}` };
  }

  if (typeof genre !== "string" || !ALLOWED_GENRES.includes(genre)) {
    return { error: `genre must be one of: ${ALLOWED_GENRES.join(", ")}` };
  }

  const normalizedRead = read === undefined ? false : read;
  if (typeof normalizedRead !== "boolean") {
    return { error: "read must be a boolean" };
  }

  const normalizedRating = rating === undefined ? null : rating;
  if (
    normalizedRating !== null &&
    (typeof normalizedRating !== "number" ||
      !Number.isInteger(normalizedRating) ||
      normalizedRating < 1 ||
      normalizedRating > 5)
  ) {
    return { error: "rating must be an integer between 1 and 5, or null" };
  }

  if (!normalizedRead && normalizedRating !== null) {
    return { error: "rating is only allowed when read is true" };
  }

  return {
    value: {
      title: title.trim(),
      author: author.trim(),
      year,
      genre,
      read: normalizedRead,
      rating: normalizedRating,
    },
  };
}

export function extractPatchFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const allowedKeys = ["title", "author", "year", "genre", "read", "rating"];
  const patch = {};

  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      patch[key] = body[key];
    }
  }

  return { patch };
}

export function validateQueryParams(query) {
  const allowedParams = ["genre", "read", "q", "sort", "order", "limit", "page"];

  for (const key of Object.keys(query)) {
    if (!allowedParams.includes(key)) {
      return { error: `Unknown query parameter: ${key}` };
    }
    if (Array.isArray(query[key])) {
      return { error: `Repeated query parameter is not allowed: ${key}` };
    }
  }

  const result = {
    genre: null,
    read: null,
    q: null,
    sort: null,
    order: "asc",
    limit: 50,
    page: 1,
  };

  if (query.genre !== undefined) {
    if (!ALLOWED_GENRES.includes(query.genre)) {
      return { error: `Invalid genre. Must be one of: ${ALLOWED_GENRES.join(", ")}` };
    }
    result.genre = query.genre;
  }

  if (query.read !== undefined) {
    if (query.read !== "true" && query.read !== "false") {
      return { error: "read must be 'true' or 'false'" };
    }
    result.read = query.read === "true";
  }

  if (query.q !== undefined) {
    if (typeof query.q !== "string") {
      return { error: "q must be a string" };
    }
    result.q = query.q.trim().toLowerCase();
  }

  if (query.sort !== undefined) {
    if (!ALLOWED_SORT_FIELDS.includes(query.sort)) {
      return { error: `Invalid sort field. Must be one of: ${ALLOWED_SORT_FIELDS.join(", ")}` };
    }
    result.sort = query.sort;
  }

  if (query.order !== undefined) {
    if (!ALLOWED_ORDERS.includes(query.order)) {
      return { error: "order must be 'asc' or 'desc'" };
    }
    result.order = query.order;
  }

  if (query.limit !== undefined) {
    const limitNum = parsePositiveInt(query.limit);
    if (!limitNum || limitNum < 1 || limitNum > 50) {
      return { error: "limit must be an integer between 1 and 50" };
    }
    result.limit = limitNum;
  }

  if (query.page !== undefined) {
    const pageNum = parsePositiveInt(query.page);
    if (!pageNum || pageNum < 1) {
      return { error: "page must be a positive integer" };
    }
    result.page = pageNum;
  }

  return { value: result };
}