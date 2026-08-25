const API = 'http://localhost:5000/api';

async function sendRequest(endpoint, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function runTests() {
  console.log('--- Starting API Tests ---');

  const time = Date.now();
  const userA = { name: 'User A', email: `usera_${time}@gmail.com`, password: 'password123' };
  const userB = { name: 'User B', email: `userb_${time}@gmail.com`, password: 'password123' };

  let tokenA = '';
  let tokenB = '';
  let blogId = '';
  let failed = 0;

  const report = (label, ok, detail = '') => {
    if (ok) {
      console.log(`${label}: OK`);
    } else {
      failed += 1;
      console.error(`${label}: FAILED${detail ? ` (${detail})` : ''}`);
    }
  };

  // 1. Health check
  const health = await sendRequest('/health');
  report('Health check', health.status === 200);

  // 2. Register User A
  const regA = await sendRequest('/auth/register', 'POST', userA);
  if (regA.status === 201 && regA.data.token) {
    tokenA = regA.data.token;
    report('User A registered', true);
  } else {
    report('User A registered', false, regA.status);
    process.exit(1);
  }

  // 3. Register User B
  const regB = await sendRequest('/auth/register', 'POST', userB);
  if (regB.status === 201 && regB.data.token) {
    tokenB = regB.data.token;
    report('User B registered', true);
  } else {
    report('User B registered', false, regB.status);
  }

  // 4. Login User A
  const loginA = await sendRequest('/auth/login', 'POST', {
    email: userA.email,
    password: userA.password,
  });
  report('User A login', loginA.status === 200);

  // 5. Public read without token (Anyone can read)
  const publicRead = await sendRequest('/blogs');
  report('Public read blogs (no token)', publicRead.status === 200);

  // 6. Create without token must be blocked
  const noTokenCreate = await sendRequest('/blogs', 'POST', {
    title: 'Should Fail',
    content: 'Unauthorized create attempt',
  });
  report('Create blocked without token', noTokenCreate.status === 401);

  // 7. User A creates a blog
  const newBlog = await sendRequest(
    '/blogs',
    'POST',
    {
      title: 'My First College Blog',
      content: 'This is my college assignment blog created with React and Node.js.',
    },
    tokenA
  );

  if (newBlog.status === 201 && newBlog.data.blog) {
    blogId = newBlog.data.blog._id;
    report('Create blog', true);
  } else {
    report('Create blog', false, newBlog.status);
    process.exit(1);
  }

  // 8. User B reads the blog (authenticated)
  const readBlog = await sendRequest(`/blogs/${blogId}`, 'GET', null, tokenB);
  report('User B read User A blog', readBlog.status === 200);

  // 9. Guest reads the single blog (public)
  const guestRead = await sendRequest(`/blogs/${blogId}`);
  report('Guest read single blog', guestRead.status === 200);

  // 10. User B tries to EDIT User A blog (Must be 403 Forbidden)
  const unauthorizedEdit = await sendRequest(
    `/blogs/${blogId}`,
    'PUT',
    {
      title: 'Hacked title',
      content: 'Hacked content',
    },
    tokenB
  );
  report('User B cannot edit User A blog (403)', unauthorizedEdit.status === 403);

  // 11. User B tries to DELETE User A blog (Must be 403 Forbidden)
  const unauthorizedDelete = await sendRequest(`/blogs/${blogId}`, 'DELETE', null, tokenB);
  report('User B cannot delete User A blog (403)', unauthorizedDelete.status === 403);

  // 12. User A updates own blog
  const ownerEdit = await sendRequest(
    `/blogs/${blogId}`,
    'PUT',
    {
      title: 'My First College Blog (Edited)',
      content:
        'Updated content for the college assignment blog. This text is long enough to pass validation.',
    },
    tokenA
  );
  report('Owner can edit blog', ownerEdit.status === 200, ownerEdit.status);

  // 13. User A checks My Blogs
  const myBlogs = await sendRequest('/blogs/my-blogs', 'GET', null, tokenA);
  report('My blogs list', myBlogs.status === 200);

  // 14. User A deletes own blog
  const ownerDelete = await sendRequest(`/blogs/${blogId}`, 'DELETE', null, tokenA);
  report('Owner can delete blog', ownerDelete.status === 200);

  // 15. Check deleted blog returns 404
  const checkDeleted = await sendRequest(`/blogs/${blogId}`);
  report('Deleted blog returns 404', checkDeleted.status === 404);

  if (failed > 0) {
    console.error(`--- ${failed} test(s) failed ---`);
    process.exit(1);
  }

  console.log('--- All tests finished successfully! ---');
}

runTests();
