const normalizeTags = (tags) => {
  if (!tags) return [];

  const list = Array.isArray(tags)
    ? tags
    : String(tags)
        .split(',')
        .map((tag) => tag.trim());

  const cleaned = list
    .map((tag) =>
      String(tag)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-\s]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 24)
    )
    .filter(Boolean);

  return [...new Set(cleaned)].slice(0, 5);
};

const serializeBlog = (blog) => {
  return blog.toObject ? blog.toObject() : { ...blog };
};

module.exports = {
  normalizeTags,
  serializeBlog,
};
