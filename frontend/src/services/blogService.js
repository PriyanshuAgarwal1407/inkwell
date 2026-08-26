import api from './api';

export const getAllBlogs = async (params = {}) => {
  const response = await api.get('/blogs', { params });
  return response.data;
};

export const getBlogById = async (id) => {
  const response = await api.get(`/blogs/${id}`);
  return response.data;
};

export const createBlog = async (blogData) => {
  const response = await api.post('/blogs', blogData);
  return response.data;
};

export const updateBlog = async (id, blogData) => {
  const response = await api.put(`/blogs/${id}`, blogData);
  return response.data;
};

export const deleteBlog = async (id) => {
  const response = await api.delete(`/blogs/${id}`);
  return response.data;
};

export const getMyBlogs = async (params = {}) => {
  const response = await api.get('/blogs/my-blogs', { params });
  return response.data;
};

export const getAuthorProfile = async (id) => {
  const response = await api.get(`/blogs/author/${id}`);
  return response.data;
};
