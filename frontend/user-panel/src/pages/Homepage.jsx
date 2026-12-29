import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Truck, ShieldCheck, Headphones, RotateCcw } from "lucide-react";
import API from "../api.js";

const CATEGORIES = [
  { name: "Electronics", desc: "Phones, Laptops & Audio", bg: "bg-blue-50" },
  { name: "Fashion", desc: "Men & Women Apparel", bg: "bg-amber-50" },
  { name: "Home", desc: "Kitchen & Decor", bg: "bg-emerald-50" },
  { name: "Accessories", desc: "Watches, Bags & More", bg: "bg-purple-50" },
];

export default function HomePage({ onAddToCart }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    API.get("/products?limit=8")
      .then(({ data }) => setProducts(data.products || []))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-[#131921] via-slate-800 to-slate-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="inline-block bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full mb-4">
              MEGA SALE LIVE
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Everything You Need, Delivered Fast.
            </h1>
            <p className="text-slate-300 mb-6">
              Discover top electronics, daily essentials, and fashion built on a
              real-world microservices architecture.
            </p>
            <div className="flex gap-3">
              <Link
                to="/products"
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-6 py-3 rounded-lg text-sm"
              >
                Shop Now
              </Link>
              <Link
                to="/about"
                className="border border-slate-500 hover:border-white px-6 py-3 rounded-lg text-sm font-medium"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Features Strip */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Truck, title: "Free Delivery", sub: "Orders above ₹499" },
          {
            icon: ShieldCheck,
            title: "Secure Payments",
            sub: "Verified checkout",
          },
          { icon: RotateCcw, title: "Easy Returns", sub: "7-day replacement" },
          {
            icon: Headphones,
            title: "24/7 Support",
            sub: "Dedicated helpdesk",
          },
        ].map(({ icon: Icon, title, sub }) => (
          <div
            key={title}
            className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3"
          >
            <Icon className="w-7 h-7 text-amber-500 shrink-0" />
            <div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs text-slate-500">{sub}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-5">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className={`${cat.bg} p-6 rounded-xl hover:shadow-md transition border`}
            >
              <h3 className="font-bold text-lg text-slate-900">{cat.name}</h3>
              <p className="text-xs text-slate-600 mt-1">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <Link
            to="/products"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-4 flex flex-col"
            >
              <Link to={`/product/${p._id}`}>
                <img
                  src={p.images?.[0] || "https://via.placeholder.com/300"}
                  alt={p.name}
                  className="h-44 w-full object-contain mb-3"
                />
                <span className="text-xs text-blue-600 font-semibold uppercase">
                  {p.category}
                </span>
                <h3 className="font-semibold text-slate-900 line-clamp-2 mt-1 hover:text-blue-700">
                  {p.name}
                </h3>
              </Link>
              <div className="mt-auto pt-3 flex items-baseline gap-2">
                <span className="text-lg font-bold">
                  ₹
                  {(p.discountPrice > 0
                    ? p.discountPrice
                    : p.price
                  ).toLocaleString()}
                </span>
                {p.discountPrice > 0 && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{p.price.toLocaleString()}
                  </span>
                )}
              </div>
              <button
                onClick={() => onAddToCart(p, 1)}
                className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold py-2 rounded-lg text-sm"
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
