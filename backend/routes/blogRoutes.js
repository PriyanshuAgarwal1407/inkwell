const express = require('express');
const router = express.Router();
const {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getAuthorProfile,
} = require('../controllers/blogController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// Public + optional auth (for viewing own drafts)
router.get('/', getAllBlogs);
router.get('/my-blogs', protect, getMyBlogs);
router.get('/author/:id', getAuthorProfile);
router.get('/:id', optionalAuth, getBlogById);

// Protected write operations
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;
