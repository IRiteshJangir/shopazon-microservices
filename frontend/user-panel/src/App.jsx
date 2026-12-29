import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { X } from "lucide-react";
import API from "./api.js";
import Navbar from "./components/Navbar.jsx";
import HomePage from "./pages/Homepage.jsx";
import ProductsPage from "./pages/ProductPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AboutPage from "./pages/About.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("shopazon_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchCart = async () => {
    if (!localStorage.getItem("shopazon_token")) return;
    try {
      const { data } = await API.get("/cart");
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) fetchCart();
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const { data } = await API.post(endpoint, authForm);
      localStorage.setItem("shopazon_token", data.token);
      localStorage.setItem("shopazon_user", JSON.stringify(data.user));
      setUser(data.user);
      setShowAuthModal(false);
      setAuthForm({ name: "", email: "", password: "" });
      notify(`Welcome, ${data.user.name}!`);
    } catch (err) {
      notify(err.response?.data?.message || "Authentication failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("shopazon_token");
    localStorage.removeItem("shopazon_user");
    setUser(null);
    setCart({ items: [], totalItems: 0, totalPrice: 0 });
    notify("Logged out");
  };

  const handleAddToCart = async (product, quantity = 1) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    try {
      const { data } = await API.post("/cart/items", {
        productId: product._id,
        name: product.name,
        price:
          product.discountPrice > 0 ? product.discountPrice : product.price,
        image: product.images?.[0] || "https://via.placeholder.com/300",
        quantity,
      });
      setCart(data);
      notify(`${product.name} added to cart!`);
    } catch (err) {
      notify("Failed to add to cart");
    }
  };

  const handleUpdateQty = async (productId, quantity) => {
    const { data } = await API.put(`/cart/items/${productId}`, { quantity });
    setCart(data);
  };

  const handleRemoveItem = async (productId) => {
    const { data } = await API.delete(`/cart/items/${productId}`);
    setCart(data);
    notify("Item removed");
  };

  const handlePlaceOrder = async () => {
    try {
      await API.post("/orders", {
        items: cart.items,
        shippingAddress: {
          fullName: user.name,
          phone: "9999999999",
          street: "Main Road",
          city: "Churu",
          state: "Rajasthan",
          pincode: "331001",
        },
        paymentMethod: "COD",
      });
      await API.delete("/cart");
      setCart({ items: [], totalItems: 0, totalPrice: 0 });
      notify("Order placed! Check My Orders page.");
    } catch (err) {
      notify("Failed to place order");
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-100">
        {toast && (
          <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-lg z-50 text-sm">
            {toast}
          </div>
        )}

        <Navbar
          user={user}
          cartCount={cart.totalItems}
          onOpenAuth={() => setShowAuthModal(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={<HomePage onAddToCart={handleAddToCart} />}
            />
            <Route
              path="/products"
              element={<ProductsPage onAddToCart={handleAddToCart} />}
            />
            <Route
              path="/product/:id"
              element={<ProductDetailPage onAddToCart={handleAddToCart} />}
            />
            <Route
              path="/cart"
              element={
                <CartPage
                  cart={cart}
                  onUpdateQty={handleUpdateQty}
                  onRemoveItem={handleRemoveItem}
                  onPlaceOrder={handlePlaceOrder}
                />
              }
            />
            <Route path="/profile" element={<ProfilePage user={user} />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-[#131921] text-slate-400 text-center py-6 text-xs">
          © {new Date().getFullYear()} Shopazon — Built with MERN Microservices
          & Docker.
        </footer>

        {/* Auth Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 relative">
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-xl font-bold mb-4">
                {isRegister ? "Create Account" : "Sign In"}
              </h3>
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {isRegister && (
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, name: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded-lg text-sm"
                  />
                )}
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, email: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded-lg text-sm"
                />
                <input
                  type="password"
                  placeholder="Password"
                  required
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, password: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded-lg text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold py-2 rounded-lg text-sm"
                >
                  {isRegister ? "Register" : "Login"}
                </button>
              </form>
              <p className="text-xs text-center mt-4 text-slate-600">
                {isRegister ? "Already have an account?" : "New to Shopazon?"}{" "}
                <button
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-blue-600 font-semibold"
                >
                  {isRegister ? "Sign In" : "Create one"}
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}
