# Full-Stack Blog Application (Inkwell)

**Submitted By**: Priyanshu Agarwal (Roll No: 28240156)  
**Project**: Final Internship Assignment — Full-Stack MERN Blog Application

**Live Demo**: inkwell-wdju.onrender.com

---

## 📌 Project Overview

This is a complete full-stack **MERN Blog Application** developed as a college final assignment. The application allows users to register, log in, create and manage their own blog posts, and read blog posts created by other users.

The project demonstrates:
* **Frontend development** with React.js, Tailwind CSS, and React Router.
* **Backend API development** with Node.js and Express.js.
* **Database integration** using MongoDB Atlas and Mongoose.
* **Authentication** using JSON Web Tokens (JWT) and **Password Hashing** with bcrypt.
* **Backend-enforced Authorization** ensuring users can only update or delete their own blogs.
* **Full CRUD Operations** (Create, Read, Update, Delete).

---

## 🛠️ Technology Stack

### Frontend
* **React.js** (v18) — Component-based user interface
* **Tailwind CSS** — Clean, responsive styling
* **React Router DOM** (v6) — Client-side routing and protected routes
* **Axios** — API communication with Bearer token interceptor
* **Lucide React** — UI icons

### Backend
* **Node.js & Express.js** — RESTful API backend architecture
* **MongoDB & Mongoose** — Object data modeling and cloud database integration
* **JSON Web Token (JWT)** — Stateless user authentication
* **bcryptjs** — Password hashing with 10 salt rounds

---

## 📋 Quick Teacher Evaluation Guide

You can evaluate this project using any of the 3 methods below:

### 1. Evaluation via Browser (Frontend UI)

**Option A — One-click (Windows):** double-click `start.bat`

**Option B — Manual:**
```bash
# From project root (install once)
pnpm install

# Terminal 1: Backend
pnpm dev:backend

# Terminal 2: Frontend
pnpm dev:frontend
```
Open **`http://localhost:5173`** in your browser:
* **Demo Accounts** (seeded with realistic blogs):
  * `priyanshu@gmail.com` / `password123`
  * `ananya@gmail.com` / `password123`
  *(Use both accounts to prove ownership `403` on edit/delete)*
* **Public Read**: Home and blog detail pages work without login, with search/sort/tag filters.
* **Extra Features**: tags, drafts, related posts, author pages, profile bio edit.
* **Blog CRUD**: Create, read, edit, and delete your own posts only.
* **Personal Dashboard**: **My Blogs** (published/draft filters) + **Profile** with writing stats.
* **Protected Routes**: `/create`, `/edit/:id`, `/my-blogs`, `/profile` redirect guests to `/login`.

### 2. Evaluation via Postman
1. Open **Postman** ➔ Click **Import**.
2. Select the pre-configured collection: `backend/Inkwell_API.postman_collection.json`.
3. All 9 endpoints (Auth, Blog CRUD, and Ownership checks) are ready to test.

### 3. Evaluation via Automated Script (One Command)
```bash
pnpm test:api
```
*Runs all 13 end-to-end API, JWT authentication, and cross-user 403 Forbidden ownership checks with clean visual output.*

---

## 🎯 Core Features & Requirements

### 1. User Registration (`/register`)
* Form fields: **Name**, **Email**, **Password**, **Confirm Password**.
* Input validation: Ensures all fields are present, password is at least 6 characters, and passwords match.
* Duplicate email rejection (400 Bad Request).
* Passwords are securely hashed with `bcryptjs` before saving to MongoDB.

### 2. User Login (`/login`)
* Form fields: **Email**, **Password**.
* Returns a signed JWT token upon successful authentication.
* Frontend maintains authentication state via `AuthContext` and `localStorage`.
* Automatic redirection to the home page upon login.

### 3. Create Blog (`/create`)
* Form fields: **Title**, **Content**.
* Backend automatically attaches the authenticated user's ID (`req.user._id`) as the `author`.
* Stores `createdAt` and `updatedAt` timestamps.

### 4. Read Blogs (`/` and `/blogs/:id`)
* **Home Page**: Displays all published blogs with title, excerpt, author name, and date.
* **Blog Details Page**: Displays complete blog content with author information and formatting.
* Any authenticated user can read blogs published by any author.

### 5. Update Blogs (`/edit/:id`)
* Users can edit **only their own blogs**.
* Edit controls are visible only to the blog owner.
* **Critical Security**: The backend independently verifies ownership before permitting any update.

### 6. Delete Blogs
* Users can delete **only their own blogs** with a confirmation modal.
* **Critical Security**: The backend independently verifies ownership before permitting deletion.

---

## 🔒 Authorization & Security Matrix

The application strictly enforces the distinction between **Authentication** (*"Who is the user?"*) and **Authorization** (*"Does this user have permission to perform this action?"*):

| Action | Permission | Backend Behavior |
| :--- | :--- | :--- |
| **Register** | Anyone | Public endpoint |
| **Login** | Anyone | Public endpoint (Issues JWT) |
| **Read all blogs** | Anyone | Public endpoint (no token required) |
| **Read single blog** | Anyone | Public endpoint (no token required) |
| **Create blog** | Logged-in users | Requires valid Bearer token (`author = req.user._id`) |
| **Update own blog** | Blog owner only | Allowed (`200 OK`) |
| **Delete own blog** | Blog owner only | Allowed (`200 OK`) |
| **Update another user's blog** | **Not allowed** | **`403 Forbidden`** (`"You can only edit your own blog"`) |
| **Delete another user's blog** | **Not allowed** | **`403 Forbidden`** (`"You can only delete your own blog"`) |

### Backend Ownership Verification Logic:
```javascript
// Verification in blogController.js
if (blog.author.toString() !== req.user._id.toString()) {
  return res.status(403).json({
    success: false,
    message: 'You can only edit your own blog',
  });
}
```

---

## 📱 Implemented Pages

The application includes all 9 recommended pages:

1. **Registration Page** (`/register`) — User sign-up form with validation.
2. **Login Page** (`/login`) — User sign-in form with JWT issuance.
3. **Home / Blog Feed** (`/`) — Feed showing all published blogs from all authors.
4. **Blog Details Page** (`/blogs/:id`) — Full article view with author details and owner controls.
5. **Create Blog Page** (`/create`) — Form to publish new articles.
6. **Edit Blog Page** (`/edit/:id`) — Form to update existing articles (Owner only).
7. **My Blogs Page** (`/my-blogs`) — Personal author dashboard showing only the logged-in user's blogs.
8. **User Profile Page** (`/profile`) — User information, membership date, and total blog count.
9. **404 Page** (`*`) — Clean not found page for invalid routes.

---

## 🗄️ Database Models

### User Model (`backend/models/User.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String (Required) | User's full name |
| `email` | String (Required, Unique) | User's email address |
| `password` | String (Required) | Hashed password (bcrypt) |
| `createdAt` | Date | Account creation timestamp |

### Blog Model (`backend/models/Blog.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | String (Required) | Title of the blog post |
| `content` | String (Required) | Full body content of the blog post |
| `author` | ObjectId (`ref: 'User'`) | Reference establishing relationship with User |
| `createdAt` | Date | Post creation timestamp |
| `updatedAt` | Date | Post last updated timestamp |

---

## 🌐 REST API Endpoints

### Authentication Endpoints (`/api/auth`)
* `POST /api/auth/register` — Register a new user
* `POST /api/auth/login` — Authenticate user and return JWT
* `GET /api/auth/me` — Get current logged-in user profile (Protected)

### Blog Endpoints (`/api/blogs`)
* `GET /api/blogs` — Get all published blogs (Public)
* `GET /api/blogs/:id` — Get single blog by ID (Public)
* `POST /api/blogs` — Create a new blog (Protected)
* `PUT /api/blogs/:id` — Update blog (Protected, Owner only)
* `DELETE /api/blogs/:id` — Delete blog (Protected, Owner only)
* `GET /api/blogs/my-blogs` — Get current user's blogs (Protected)

---

## 📂 Project Directory Structure

```text
Inkwell/
├── package.json                          # Root helper scripts
├── start.bat                             # Windows one-click launcher
├── backend/
│   ├── config/
│   │   └── db.js                         # MongoDB connection with Atlas & fallback
│   ├── controllers/
│   │   ├── authController.js             # Register, Login, Me controllers
│   │   └── blogController.js             # Blog CRUD & ownership check logic
│   ├── middleware/
│   │   ├── authMiddleware.js             # JWT verification middleware
│   │   └── errorMiddleware.js            # Centralized error handling
│   ├── models/
│   │   ├── User.js                       # User schema with bcrypt hashing
│   │   └── Blog.js                       # Blog schema with author reference
│   ├── routes/
│   │   ├── authRoutes.js                 # Auth endpoints
│   │   └── blogRoutes.js                 # Blog endpoints
│   ├── tests/
│   │   └── api-test.js                   # API and security test script
│   ├── Inkwell_API.postman_collection.json # Pre-configured Postman collection
│   ├── .env                              # Backend configuration
│   ├── .env.example
│   ├── package.json
│   └── server.js                         # Express server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx                # Responsive navigation bar
│   │   │   ├── Footer.jsx                # Footer with author attribution
│   │   │   ├── BlogCard.jsx              # Blog preview card
│   │   │   ├── ProtectedRoute.jsx        # Auth route guard
│   │   │   ├── LoadingSpinner.jsx        # Loading spinner
│   │   │   ├── EmptyState.jsx            # Empty list component
│   │   │   ├── ConfirmModal.jsx          # Delete confirmation modal
│   │   │   └── AlertMessage.jsx          # Error/success notification banner
│   │   ├── context/
│   │   │   └── AuthContext.jsx           # Global authentication context
│   │   ├── pages/
│   │   │   ├── HomePage.jsx              # All blogs feed
│   │   │   ├── BlogDetailPage.jsx        # Single blog details view
│   │   │   ├── CreateBlogPage.jsx        # Create blog form
│   │   │   ├── EditBlogPage.jsx          # Edit blog form (Owner only)
│   │   │   ├── MyBlogsPage.jsx           # User's blogs list
│   │   │   ├── ProfilePage.jsx           # User profile details
│   │   │   ├── LoginPage.jsx             # Login form
│   │   │   ├── RegisterPage.jsx          # Register form
│   │   │   └── NotFoundPage.jsx          # 404 page
│   │   ├── services/
│   │   │   ├── api.js                    # Axios instance with Bearer token interceptor
│   │   │   ├── authService.js            # Auth API methods
│   │   │   └── blogService.js            # Blog API methods
│   │   ├── App.jsx                       # Routes definition & future flags
│   │   ├── main.jsx                      # React DOM entry
│   │   └── index.css                     # Plus Jakarta Sans & Tailwind styles
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## ⚙️ Environment Variables

The project comes pre-configured with a live **MongoDB Atlas** cloud database.

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.5gy9a3o.mongodb.net/inkwell_blog?retryWrites=true&w=majority
JWT_SECRET=inkwell_super_secret_jwt_key_college_project_2024
```
*(Note: For local development, `MONGO_URI=mongodb://127.0.0.1:27017/inkwell_blog` or the automatic in-memory fallback can also be used).*

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Deployment Guide (Single Unified Service on Render)

Deploy the entire full-stack application (React Frontend + Node.js Backend) as **one single service** with **one single URL**:

### 1. Push to GitHub
```bash
git add .
git commit -m "initial commit of inkwell blog app"
git remote add origin <your_github_repo_url>
git push -u origin main
```

### 2. Deploy on [Render.com](https://render.com) (Free)
1. Sign in to **Render** with your GitHub account.
2. Click **New +** ➔ **Web Service** ➔ Select your repository.
3. Configure build & start settings:
   * **Build Command**: `pnpm install && pnpm build:frontend`
   * **Start Command**: `pnpm start:backend`
4. Under **Environment Variables**, add:
   * `MONGO_URI`: `mongodb+srv://<username>:<password>@cluster0.5gy9a3o.mongodb.net/inkwell_blog?retryWrites=true&w=majority`
   * `JWT_SECRET`: `your_jwt_secret_key`
5. Click **Deploy Web Service**.

Your live URL (e.g. `https://inkwell-blog.onrender.com`) will immediately serve both the frontend React application and all backend REST APIs with zero CORS configuration required.
