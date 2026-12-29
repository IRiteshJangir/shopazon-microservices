import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, User, LogOut } from "lucide-react";

export default function Navbar({ user, cartCount, onOpenAuth, onLogout }) {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(
      keyword.trim()
        ? `/products?keyword=${encodeURIComponent(keyword.trim())}`
        : "/products",
    );
  };

  return (
    <header className="bg-[#131921] text-white sticky top-0 z-40 shadow">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link
          to="/"
          className="text-2xl font-bold tracking-tight text-amber-400"
        >
          Shopazon
        </Link>

        <form onSubmit={handleSearch} className="flex-1 flex max-w-2xl">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search products, brands and more..."
            className="w-full px-4 py-2 text-gray-900 rounded-l-md focus:outline-none text-sm"
          />
          <button
            type="submit"
            className="bg-amber-400 hover:bg-amber-500 text-gray-900 px-4 rounded-r-md flex items-center"
          >
            <Search className="w-5 h-5" />
          </button>
        </form>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          <Link to="/products" className="hover:text-amber-400">
            Shop
          </Link>
          <Link to="/about" className="hover:text-amber-400">
            About
          </Link>
          {user && (
            <Link to="/profile" className="hover:text-amber-400">
              My Orders
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-1 text-sm hover:text-amber-400"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name}</span>
              </Link>
              <button
                onClick={onLogout}
                className="bg-slate-800 hover:bg-slate-700 p-2 rounded-md"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold px-3 py-1.5 rounded-md text-sm"
            >
              Sign In
            </button>
          )}

          <Link to="/cart" className="relative hover:text-amber-400">
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 bg-amber-400 text-gray-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {cartCount || 0}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
