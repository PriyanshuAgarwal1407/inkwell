// Navbar Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenLine, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm transition-colors ${isActive ? 'nav-link-active' : 'nav-link-idle'}`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive ? 'bg-ink-50 text-ink-700' : 'text-coal-soft hover:bg-ink-50/70'
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-paper-line/80 bg-white/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-xl bg-ink-700 text-white flex items-center justify-center shadow-soft group-hover:bg-ink-800 transition-colors">
              <PenLine className="w-4 h-4" />
            </div>
            <span className="font-display text-xl font-semibold text-coal tracking-tight">
              Inkwell
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/my-blogs" className={navLinkClass}>
                  My Blogs
                </NavLink>
                <NavLink to="/create" className="btn-primary py-2 px-3.5">
                  Write Blog
                </NavLink>
                <NavLink to="/profile" className={navLinkClass}>
                  {user?.name?.split(' ')[0] || 'Profile'}
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Login
                </NavLink>
                <NavLink to="/register" className="btn-primary py-2 px-3.5">
                  Register
                </NavLink>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-xl text-coal-soft hover:bg-ink-50"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-paper-line py-3 space-y-1.5 animate-fade-in">
            <NavLink to="/" className={mobileNavLinkClass} end onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/my-blogs"
                  className={mobileNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  My Blogs
                </NavLink>
                <NavLink
                  to="/create"
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-700 bg-ink-50"
                  onClick={() => setMenuOpen(false)}
                >
                  Write Blog
                </NavLink>
                <NavLink
                  to="/profile"
                  className={mobileNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={mobileNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-700 bg-ink-50"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </NavLink>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
