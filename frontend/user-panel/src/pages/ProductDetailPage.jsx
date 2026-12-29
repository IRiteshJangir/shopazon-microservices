import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ShoppingCart } from "lucide-react";
import API from "../api.js";

export default function ProductDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    API.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="max-w-7xl mx-auto p-10 text-center">
        Loading product...
      </div>
    );
  if (!product)
    return (
      <div className="max-w-7xl mx-auto p-10 text-center">
        Product not found.
      </div>
    );

  const finalPrice =
    product.discountPrice > 0 ? product.discountPrice : product.price;
  const discountPct =
    product.discountPrice > 0
      ? Math.round(
          ((product.price - product.discountPrice) / product.price) * 100,
        )
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image Section */}
        <div className="bg-slate-50 rounded-xl p-6 flex items-center justify-center">
          <img
            src={product.images?.[0] || "https://via.placeholder.com/400"}
            alt={product.name}
            className="max-h-96 object-contain"
          />
        </div>

        {/* Details & Buy Box */}
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase text-blue-600">
            {product.brand} • {product.category}
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-2 text-slate-900">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-slate-900">
              ₹{finalPrice.toLocaleString()}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-base text-slate-400 line-through">
                  ₹{product.price.toLocaleString()}
                </span>
                <span className="text-sm font-bold text-green-600">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-slate-600 leading-relaxed text-sm">
            {product.description}
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm font-medium">
            <CheckCircle2
              className={`w-4 h-4 ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}
            />
            {product.stock > 0
              ? `In Stock (${product.stock} available)`
              : "Out of Stock"}
          </div>

          {/* Quantity Selector */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-semibold">Quantity:</span>
            <select
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="border rounded-lg px-3 py-1.5 text-sm"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              disabled={product.stock === 0}
              onClick={() => onAddToCart(product, qty)}
              className="flex-1 bg-amber-400 hover:bg-amber-500 disabled:bg-slate-300 text-slate-900 font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>
            <button
              disabled={product.stock === 0}
              onClick={async () => {
                await onAddToCart(product, qty);
                navigate("/cart");
              }}
              className="flex-1 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold py-3 rounded-lg"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
