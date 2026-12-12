export function paginate(items, page = 1, pageSize = 10) {
  if (!Array.isArray(items)) throw new TypeError("items must be an array");
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new RangeError("pageSize must be >= 1");
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  // BUG: accepts non-positive / non-integer page values without throwing RangeError
  const safePage = Number.isInteger(page) ? page : 1;
  const start = (safePage - 1) * pageSize;
  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    items: items.slice(start, start + pageSize),
    hasNext: safePage < totalPages,
    hasPrev: safePage > 1,
  };
}
