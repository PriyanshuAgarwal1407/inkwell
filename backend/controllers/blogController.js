// Blog Controller - Inkwell
// Developed by: Priyanshu Agarwal (28240156)

const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const { normalizeTags, serializeBlog } = require('../utils/blogHelpers');

const getAllBlogs = async (req, res, next) => {
  try {
    const { tag, q, sort = 'newest' } = req.query;
    const filter = { status: 'published' };

    if (tag) {
      filter.tags = String(tag).toLowerCase().trim();
    }

    if (q && String(q).trim()) {
      const term = String(q).trim();
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { content: { $regex: term, $options: 'i' } },
        { tags: { $regex: term, $options: 'i' } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const blogs = await Blog.find(filter)
      .populate('author', 'name bio')
      .sort(sortOption);

    const result = blogs.map((blog) => serializeBlog(blog));

    const tags = [
      ...new Set(
        blogs.flatMap((blog) => (Array.isArray(blog.tags) ? blog.tags : []))
      ),
    ].sort();

    res.status(200).json({
      success: true,
      count: result.length,
      tags,
      blogs: result,
    });
  } catch (error) {
    next(error);
  }
};

const getBlogById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const blog = await Blog.findById(id).populate('author', 'name bio createdAt');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const isOwner =
      req.user && blog.author && blog.author._id.toString() === req.user._id.toString();

    if (blog.status === 'draft' && !isOwner) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const related = await Blog.find({
      _id: { $ne: blog._id },
      status: 'published',
      $or: [
        { tags: { $in: blog.tags || [] } },
        { author: blog.author._id },
      ],
    })
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(3);

    res.status(200).json({
      success: true,
      blog: serializeBlog(blog),
      related: related.map((item) => serializeBlog(item)),
    });
  } catch (error) {
    next(error);
  }
};

const createBlog = async (req, res, next) => {
  try {
    const { title, content, tags, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both title and content',
      });
    }

    if (title.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Title must be at least 5 characters',
      });
    }

    if (content.trim().length < 40) {
      return res.status(400).json({
        success: false,
        message: 'Content must be at least 40 characters',
      });
    }

    const blogStatus = status === 'draft' ? 'draft' : 'published';

    const blog = await Blog.create({
      title: title.trim(),
      content: content.trim(),
      author: req.user._id,
      tags: normalizeTags(tags),
      status: blogStatus,
    });

    const populatedBlog = await Blog.findById(blog._id).populate('author', 'name bio');

    res.status(201).json({
      success: true,
      message: blogStatus === 'draft' ? 'Draft saved successfully' : 'Blog published successfully',
      blog: serializeBlog(populatedBlog),
    });
  } catch (error) {
    next(error);
  }
};

const updateBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, tags, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own blog',
      });
    }

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both title and content',
      });
    }

    if (title.trim().length < 5 || content.trim().length < 40) {
      return res.status(400).json({
        success: false,
        message: 'Title must be at least 5 characters and content at least 40 characters',
      });
    }

    blog.title = title.trim();
    blog.content = content.trim();
    if (tags !== undefined) {
      blog.tags = normalizeTags(tags);
    }
    if (status === 'draft' || status === 'published') {
      blog.status = status;
    }

    const updatedBlog = await blog.save();
    const populatedBlog = await Blog.findById(updatedBlog._id).populate('author', 'name bio');

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      blog: serializeBlog(populatedBlog),
    });
  } catch (error) {
    next(error);
  }
};

const deleteBlog = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own blog',
      });
    }

    await Blog.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getMyBlogs = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { author: req.user._id };
    if (status === 'draft' || status === 'published') {
      filter.status = status;
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'name bio')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs: blogs.map((blog) => serializeBlog(blog)),
    });
  } catch (error) {
    next(error);
  }
};

const getAuthorProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const User = require('../models/User');

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: 'Author not found',
      });
    }

    const author = await User.findById(id).select('name bio createdAt');
    if (!author) {
      return res.status(404).json({
        success: false,
        message: 'Author not found',
      });
    }

    const blogs = await Blog.find({ author: id, status: 'published' })
      .populate('author', 'name bio')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      author,
      count: blogs.length,
      blogs: blogs.map((blog) => serializeBlog(blog)),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getAuthorProfile,
};
