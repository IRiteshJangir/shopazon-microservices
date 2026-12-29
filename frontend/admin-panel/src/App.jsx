import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Plus,
  Trash2,
  LogOut,
  AlertTriangle,
  IndianRupee,
} from "lucide-react";
import API from "./api.js";

export default function App() {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem("shopazon_admin_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [activeTab, setActiveTab] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    category: "Electronics",
    brand: "",
    stock: "",
    image: "",
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchDashboardData = async () => {
    try {
      const [prodRes, orderRes] = await Promise.all([
        API.get("/products?limit=100"),
        API.get("/orders"),
      ]);
      setProducts(prodRes.data.products || []);
      setOrders(orderRes.data.orders || []);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to load data");
    }
  };

  useEffect(() => {
    if (admin) fetchDashboardData();
  }, [admin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/auth/login", loginForm);
      if (data.user.role !== "admin") {
        notify("Access Denied: Admin role required!");
        return;
      }
      localStorage.setItem("shopazon_admin_token", data.token);
      localStorage.setItem("shopazon_admin_user", JSON.stringify(data.user));
      setAdmin(data.user);
      notify(`Welcome back, ${data.user.name}!`);
    } catch (err) {
      notify(err.response?.data?.message || "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("shopazon_admin_token");
    localStorage.removeItem("shopazon_admin_user");
    setAdmin(null);
    setProducts([]);
    setOrders([]);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: newProduct.name,
        description: newProduct.description,
        price: Number(newProduct.price),
        discountPrice: Number(newProduct.discountPrice || 0),
        category: newProduct.category,
        brand: newProduct.brand || "Generic",
        stock: Number(newProduct.stock),
        images: [newProduct.image || "https://via.placeholder.com/400"],
      };
      await API.post("/products", payload);
      setNewProduct({
        name: "",
        description: "",
        price: "",
        discountPrice: "",
        category: "Electronics",
        brand: "",
        stock: "",
        image: "",
      });
      notify("Product added successfully!");
      fetchDashboardData();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to add product");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await API.delete(`/products/${id}`);
      notify("Product deleted");
      fetchDashboardData();
    } catch (err) {
      notify("Failed to delete product");
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await API.patch(`/orders/${orderId}/status`, { status: newStatus });
      notify(`Order #${orderId} marked as ${newStatus}`);
      fetchDashboardData();
    } catch (err) {
      notify("Failed to update order status");
    }
  };

  // KPIs Calculation
  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0,
  );
  const lowStockCount = products.filter((p) => p.stock < 10).length;

  // Login Screen
  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        {toast && (
          <div className="fixed bottom-5 right-5 bg-amber-400 text-slate-900 px-4 py-2 rounded font-semibold text-sm">
            {toast}
          </div>
        )}
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">
            Shopazon Admin
          </h1>
          <p className="text-xs text-slate-500 mb-6">
            Sign in with your admin account
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Admin Email"
              required
              value={loginForm.email}
              onChange={(e) =>
                setLoginForm({ ...loginForm, email: e.target.value })
              }
              className="w-full border px-3 py-2 rounded-lg text-sm"
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
              className="w-full border px-3 py-2 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg text-sm"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {toast && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-lg z-50 text-sm">
          {toast}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-60 bg-slate-900 text-white flex flex-col">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-xl font-bold text-amber-400">Shopazon</h1>
          <p className="text-xs text-slate-400">Admin Control Panel</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 text-sm">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${
              activeTab === "dashboard"
                ? "bg-amber-400 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${
              activeTab === "products"
                ? "bg-amber-400 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            <Package className="w-4 h-4" /> Products
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${
              activeTab === "orders"
                ? "bg-amber-400 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <p className="text-xs text-slate-400 mb-2">
            Logged in as {admin.name}
          </p>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* KPI Cards */}
        {activeTab === "dashboard" && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Overview Analytics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>TOTAL REVENUE</span>
                  <IndianRupee className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-2xl font-bold mt-2">
                  ₹{totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>TOTAL ORDERS</span>
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold mt-2">{orders.length}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>TOTAL PRODUCTS</span>
                  <Package className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-bold mt-2">{products.length}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>LOW STOCK (&lt;10)</span>
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                </div>
                <p className="text-2xl font-bold mt-2 text-red-600">
                  {lowStockCount}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-bold mb-4">Recent Orders</h3>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500">No orders placed yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="py-2">Order ID</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id} className="border-b last:border-0">
                        <td className="py-2 font-medium">#{o.id}</td>
                        <td>₹{Number(o.total_amount).toLocaleString()}</td>
                        <td>{o.payment_method}</td>
                        <td>
                          <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 font-semibold">
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Products & Inventory</h2>

            {/* Add Product Form */}
            <form
              onSubmit={handleAddProduct}
              className="bg-white p-5 rounded-xl shadow-sm border grid grid-cols-1 md:grid-cols-4 gap-3"
            >
              <input
                type="text"
                placeholder="Product Name"
                required
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm md:col-span-2"
              />
              <input
                type="text"
                placeholder="Category (e.g. Electronics)"
                required
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, category: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="text"
                placeholder="Brand"
                value={newProduct.brand}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, brand: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="number"
                placeholder="Price (₹)"
                required
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, price: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="number"
                placeholder="Discount Price (₹)"
                value={newProduct.discountPrice}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    discountPrice: e.target.value,
                  })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="number"
                placeholder="Stock Qty"
                required
                value={newProduct.stock}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, stock: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="text"
                placeholder="Image URL"
                value={newProduct.image}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, image: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm"
              />
              <input
                type="text"
                placeholder="Short Description"
                required
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
                className="border px-3 py-2 rounded text-sm md:col-span-3"
              />
              <button
                type="submit"
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold py-2 rounded flex items-center justify-center gap-1 text-sm"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </form>

            {/* Products Table */}
            <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b text-slate-600">
                  <tr>
                    <th className="p-3">Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th className="text-right p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} className="border-b last:border-0">
                      <td className="p-3 font-medium">{p.name}</td>
                      <td>{p.category}</td>
                      <td>
                        ₹
                        {(p.discountPrice > 0
                          ? p.discountPrice
                          : p.price
                        ).toLocaleString()}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            p.stock === 0
                              ? "bg-red-100 text-red-700"
                              : p.stock < 10
                                ? "bg-amber-100 text-amber-700"
                                : "bg-green-100 text-green-700"
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="text-right p-3">
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Order Management</h2>
            <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b text-slate-600">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th>Customer Address</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">#{o.id}</td>
                      <td className="text-xs text-slate-600">
                        {o.shipping_address?.fullName},{" "}
                        {o.shipping_address?.city}
                      </td>
                      <td className="font-semibold">
                        ₹{Number(o.total_amount).toLocaleString()}
                      </td>
                      <td>{o.payment_method}</td>
                      <td className="p-3">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            handleStatusChange(o.id, e.target.value)
                          }
                          className="border rounded px-2 py-1 text-xs font-semibold bg-slate-50"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
