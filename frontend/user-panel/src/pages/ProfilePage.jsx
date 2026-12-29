import React, { useEffect, useState } from "react";
import { User, Package } from "lucide-react";
import API from "../api.js";

export default function ProfilePage({ user }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) {
      API.get("/orders/my-orders")
        .then(({ data }) => setOrders(data.orders || []))
        .catch((err) => console.error(err));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center">
        Please sign in to view your profile and orders.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* User Card */}
      <div className="bg-white rounded-xl shadow-sm p-6 h-fit">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
            <User className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{user.name}</h2>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <span className="inline-block px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold uppercase">
          Role: {user.role}
        </span>
      </div>

      {/* Orders List */}
      <div className="md:col-span-2 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Package className="w-5 h-5" /> My Orders ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-sm text-slate-500 text-sm">
            You haven't placed any orders yet.
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl shadow-sm p-5 border"
            >
              <div className="flex flex-wrap justify-between items-center border-b pb-3 mb-3 gap-2">
                <div>
                  <span className="font-bold text-sm">Order #{order.id}</span>
                  <span className="text-xs text-slate-500 ml-3">
                    {new Date(order.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {order.status}
                </span>
              </div>

              <div className="space-y-1 text-sm text-slate-700">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t mt-3 pt-3 flex justify-between font-bold text-sm">
                <span>Total ({order.payment_method})</span>
                <span>₹{Number(order.total_amount).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
