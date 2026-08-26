export const formatDate = (value, options = {}) => {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
};

export const formatLongDate = (value) =>
  formatDate(value, { month: 'long', day: 'numeric', year: 'numeric' });

export const getReadingTime = (content = '') => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const getExcerpt = (content = '', maxLength = 140) => {
  const clean = content.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trim()}…`;
};

export const isBlogOwner = (blog, user) => {
  if (!user || !blog?.author) return false;
  const authorId = blog.author._id ? blog.author._id.toString() : blog.author.toString();
  return authorId === user._id.toString();
};

export const wasUpdated = (blog) => {
  if (!blog?.updatedAt || !blog?.createdAt) return false;
  return new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() > 1000;
};
