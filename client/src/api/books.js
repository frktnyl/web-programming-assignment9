const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(
  /\/$/,
  ""
);

async function request(path, options = {}) {
  const { body, signal, method = "GET" } = options;

  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const message =
      data && typeof data.error === "string"
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export function fetchBooks(params = {}, signal) {
  const searchParams = new URLSearchParams();

  if (params.q && params.q.trim() !== "") {
    searchParams.set("q", params.q.trim());
  }
  if (params.genre && params.genre !== "all") {
    searchParams.set("genre", params.genre);
  }
  if (params.read && params.read !== "all") {
    searchParams.set("read", params.read);
  }
  if (params.sort) {
    searchParams.set("sort", params.sort);
  }
  if (params.order) {
    searchParams.set("order", params.order);
  }
  if (params.limit) {
    searchParams.set("limit", String(params.limit));
  }
  if (params.page) {
    searchParams.set("page", String(params.page));
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/api/books?${queryString}` : "/api/books";
  return request(path, { signal });
}

export function fetchBookById(id, signal) {
  return request(`/api/books/${id}`, { signal });
}

export function createBook(bookData) {
  return request("/api/books", {
    method: "POST",
    body: bookData,
  });
}

export function replaceBook(id, bookData) {
  return request(`/api/books/${id}`, {
    method: "PUT",
    body: bookData,
  });
}

export function patchBook(id, partialData) {
  return request(`/api/books/${id}`, {
    method: "PATCH",
    body: partialData,
  });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, {
    method: "DELETE",
  });
}

export function fetchStats(signal) {
  return request("/api/stats", { signal });
}