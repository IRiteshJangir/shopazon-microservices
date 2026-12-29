import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "../api.js";

export default function ProductsPage({ onAddToCart }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");

  useEffect(() => {
    const q = new URLSearchParams();
    if (searchParams.get("keyword"))
      q.set("keyword", searchParams.get("keyword"));
    if (searchParams.get("category"))
      q.set("category", searchParams.get("category"));
    API.get(`/products?${q.toString()}`)
      .then(({ data }) => setProducts(data.products || []))
      .catch((err) => console.error(err));
  }, [searchParams]);

  const applyFilter = () => {
    const params = {};
    if (keyword) params.keyword = keyword;
    if (category) params.category = category;
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Sidebar Filters */}
      <aside className="bg-white rounded-xl shadow-sm p-5 h-fit space-y-4">
        <h3 className="font-bold text-lg border-b pb-2">Filters</h3>
        <div>
          <label className="text-xs font-semibold text-slate-600">Search</label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Keyword..."
            className="w-full border rounded px-3 py-2 text-sm mt-1"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm mt-1"
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Fashion">Fashion</option>
            <option value="Home">Home</option>
            <option value="Accessories">Accessories</option>
          </select>
        </div>
        <button
          onClick={applyFilter}
          className="w-full bg-slate-900 text-white py-2 rounded-lg text-sm font-semibold"
        >
          Apply Filters
        </button>
      </aside>

      {/* Grid */}
      <div className="md:col-span-3">
        <p className="text-sm text-slate-600 mb-4">
          {products.length} products found
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-xl shadow-sm p-4 flex flex-col"
            >
              <Link to={`/product/${p._id}`}>
                <img
                  src={p.images?.[0] || "https://via.placeholder.com/300"}
                  alt={p.name}
                  className="h-44 w-full object-contain mb-3"
                />
                <h3 className="font-semibold text-sm line-clamp-2 hover:text-blue-700">
                  {p.name}
                </h3>
              </Link>
              <p className="text-lg font-bold mt-2">
                ₹
                {(p.discountPrice > 0
                  ? p.discountPrice
                  : p.price
                ).toLocaleString()}
              </p>
              <button
                onClick={() => onAddToCart(p, 1)}
                className="mt-3 w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold py-2 rounded-lg text-sm"
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
