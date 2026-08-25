require('dotenv').config({ path: __dirname + '/.env' });
const connectDB = require('./config/db');
const User = require('./models/User');
const Blog = require('./models/Blog');

const longPosts = {
  mern: `The MERN stack remains one of the most practical ways to ship a complete product with a single language across the whole system.

MongoDB stores flexible documents that map cleanly to JSON. Express and Node give you a focused HTTP layer for authentication, validation, and business rules. React turns those API responses into a responsive interface with client-side routing.

For an internship blog project, that combination is especially useful. You can demonstrate registration, JWT login, protected routes, and ownership checks without switching languages between frontend and backend.

A clean project structure usually separates models, controllers, routes, and middleware on the server, then pages, components, context, and services on the client. That separation makes authorization rules easier to reason about and easier for evaluators to review.

When you keep the API RESTful and the UI honest about loading and error states, the application feels production-minded even at college project scale.`,

  jwt: `Authentication answers a simple question: who is making this request?

With JWT, the server signs a token after a successful login. The browser stores that token and sends it in the Authorization header for later requests. Middleware verifies the signature, loads the user, and attaches that user to the request object.

Password hashing matters just as much. Storing plain-text passwords is unacceptable. Libraries like bcrypt create salted hashes so a database leak does not immediately expose user credentials.

Authorization is the next layer. Being logged in does not mean you can edit every blog. The backend must compare the authenticated user ID with the blog author ID before allowing update or delete operations. Hiding buttons in React is useful UX, but it is not security.

A solid internship project shows both layers clearly: 401 when no valid token exists, and 403 when a valid user tries to modify someone else's content.`,

  mongo: `MongoDB Atlas removes the heaviest early operational work: installing and babysitting a local database for every demo.

You get managed hosting, network access controls, and a document model that fits blog posts and user accounts well. Mongoose then gives schema validation, references, and timestamps so createdAt and updatedAt appear automatically.

For blogs, the author field should be an ObjectId reference to User. That relationship is what makes ownership checks possible. Populate the author name for public reading, but never trust a client-provided author ID when creating a post. Always set author from the authenticated token.

Atlas is also convenient for deployment platforms like Render. One connection string, one JWT secret, and the same API can serve both local development and a live demo URL.`,

  tailwind: `A good blog interface should feel calm enough to read and clear enough to navigate.

Tailwind helps by giving you a consistent spacing and typography system without inventing a new CSS architecture for every screen. The risk is sameness: generic cards, purple gradients, and crowded dashboards.

For Inkwell, the goal is a writing product, not an admin console. Brand and hierarchy come first. Article pages use a serif body font for long reading. Lists show author, date, and excerpt. Owner actions appear only when the logged-in user actually owns the post.

Responsive behavior matters for evaluation too. Navigation should collapse cleanly on mobile, forms should remain usable on small screens, and reading width should stay comfortable on desktop.`,

  rest: `REST is a conversation with manners.

GET retrieves resources. POST creates them. PUT updates them. DELETE removes them. Status codes complete the sentence: 200 for success, 201 for creation, 400 for bad input, 401 for missing authentication, 403 for forbidden ownership, and 404 when the resource does not exist.

In a blog API those codes become part of the assignment proof. A guest can read. A logged-in user can create. Only the author can update or delete. Automated tests and Postman collections make that behavior easy to demonstrate during evaluation.

When frontend and backend agree on this contract, the application feels coherent. Users understand what happened, and reviewers can verify security without guessing.`,
};

async function upsertUser({ name, email, password, bio }) {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ name, email, password, bio });
    console.log(`Created user: ${name} <${email}>`);
  } else {
    user.name = name;
    user.bio = bio || '';
    await user.save();
    console.log(`Updated user: ${name} <${email}>`);
  }
  return user;
}

async function replaceAuthorBlogs(authorId, posts) {
  await Blog.deleteMany({ author: authorId });
  const docs = posts.map((post) => ({ ...post, author: authorId }));
  const created = await Blog.insertMany(docs);
  console.log(`Seeded ${created.length} blogs for author ${authorId}`);
  return created;
}

async function seedDemoData() {
  console.log('Connecting to database...');
  await connectDB();

  const priyanshu = await upsertUser({
    name: 'Priyanshu Agarwal',
    email: 'priyanshu@gmail.com',
    password: 'password123',
    bio: 'Full-stack intern building Inkwell — a MERN blog with JWT auth and ownership rules.',
  });

  const ananya = await upsertUser({
    name: 'Ananya Sharma',
    email: 'ananya@gmail.com',
    password: 'password123',
    bio: 'Writes about evaluation tips, clean APIs, and practical internship deliverables.',
  });

  const priyanshuBlogs = await replaceAuthorBlogs(priyanshu._id, [
    {
      title: 'Getting Started with Full-Stack MERN Development',
      content: longPosts.mern,
      tags: ['mern', 'fullstack', 'internship'],
      status: 'published',
    },
    {
      title: 'Understanding JWT Authentication and Password Hashing',
      content: longPosts.jwt,
      tags: ['auth', 'jwt', 'security'],
      status: 'published',
    },
    {
      title: 'Why MongoDB Atlas Works Well for College Projects',
      content: longPosts.mongo,
      tags: ['mongodb', 'cloud'],
      status: 'published',
    },
    {
      title: 'Designing a Calm Reading Interface with Tailwind CSS',
      content: longPosts.tailwind,
      tags: ['frontend', 'tailwind', 'ui'],
      status: 'published',
    },
    {
      title: 'REST API Design and Meaningful HTTP Status Codes',
      content: longPosts.rest,
      tags: ['api', 'rest', 'backend'],
      status: 'published',
    },
    {
      title: 'Draft: Notes on Ownership Checks Before Demo Day',
      content:
        'This draft is intentionally unpublished. Use it to show that drafts stay private to the author until published. Ownership checks still apply after publishing.',
      tags: ['draft', 'security'],
      status: 'draft',
    },
  ]);

  const ananyaBlogs = await replaceAuthorBlogs(ananya._id, [
    {
      title: 'What Evaluators Look For in a MERN Internship Project',
      content: `A strong internship submission is not only a checklist of features. It is evidence that you understand how those features connect.

Evaluators usually look for a readable project structure, a working authentication flow, and backend ownership checks that cannot be bypassed from the browser. They also notice polish: loading states, clear errors, responsive layout, and documentation that explains how to run the project.

Inkwell is designed around that rubric. Users can register, log in, publish writing, and manage only their own posts. Guests can still read the public feed, which makes the permission model easy to demonstrate live.

If you are presenting the project, walk through one happy path and one rejection path. Create a blog as User A, then attempt an update as User B and show the 403 response. That single demonstration often communicates authorization better than a long slide deck.`,
      tags: ['internship', 'evaluation'],
      status: 'published',
    },
    {
      title: 'A Practical Checklist Before Submitting Your Blog App',
      content: `Before you submit, verify the full user journey end to end.

Register a fresh account. Log in and confirm the JWT is stored. Create a blog and confirm it appears on the home feed with your name as author. Open the detail page, edit the content, and confirm updatedAt changes. Delete the post and confirm it disappears.

Then verify the negative cases. Visit /create while logged out and confirm redirect to login. Try updating another user's blog and confirm the API rejects it. Check mobile layout. Re-read the README and make sure every command still works.

Small details make the project feel finished: empty states, confirmation modals, validation messages, and a seed account for quick evaluation. Those are the differences between a prototype and a proper internship deliverable.`,
      tags: ['checklist', 'submission'],
      status: 'published',
    },
  ]);

  console.log('\n--- Demo Accounts ---');
  console.log('Primary: priyanshu@gmail.com / password123');
  console.log('Second:  ananya@gmail.com / password123');
  console.log('Features seeded: tags, drafts, bios');
  console.log('---------------------\n');

  process.exit(0);
}

seedDemoData().catch((err) => {
  console.error('Error seeding demo data:', err.message);
  process.exit(1);
});
