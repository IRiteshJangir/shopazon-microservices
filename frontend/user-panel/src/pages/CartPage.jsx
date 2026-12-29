import React from "react";
import { Link } from "react-router-dom";
import { Trash2, PackageCheck, ShoppingBag } from "lucide-react";

export default function CartPage({
  cart,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) {
  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your Cart is Empty</h2>
        <p className="text-slate-500 mb-6 text-sm">
          Looks like you haven't added anything yet.
        </p>
        <Link
          to="/products"
          className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-6 py-2.5 rounded-lg text-sm"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        Shopping Cart ({cart.totalItems} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.productId}
              className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4"
            >
              <img
                src={item.image || "https://via.placeholder.com/150"}
                alt={item.name}
                className="w-20 h-20 object-contain rounded border p-1"
              />
              <div className="flex-1">
                <Link
                  to={`/product/${item.productId}`}
                  className="font-semibold text-slate-900 hover:text-blue-700"
                >
                  {item.name}
                </Link>
                <p className="text-sm font-bold text-slate-700 mt-1">
                  ₹{item.price.toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    item.quantity > 1 &&
                    onUpdateQty(item.productId, item.quantity - 1)
                  }
                  className="w-7 h-7 rounded border font-bold hover:bg-slate-100"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-semibold">
                  {item.quantity}
                </span>
                <button
                  onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                  className="w-7 h-7 rounded border font-bold hover:bg-slate-100"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => onRemoveItem(item.productId)}
                className="text-red-500 hover:text-red-700 p-2"
                title="Remove"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-xl shadow-sm p-6 h-fit">
          <h2 className="text-lg font-bold border-b pb-3 mb-4">
            Order Summary
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold">
                ₹{cart.totalPrice.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery</span>
              <span className="text-green-600 font-semibold">FREE</span>
            </div>
            <div className="border-t pt-3 mt-3 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{cart.totalPrice.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={onPlaceOrder}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
          >
            <PackageCheck className="w-5 h-5" /> Place Order (COD)
          </button>
        </div>
      </div>
    </div>
  );
}
