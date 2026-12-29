import React from "react";
import { Server, Database, Zap, Shield } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          About Shopazon
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Shopazon is a full-scale e-commerce platform designed with real-world
          microservices architecture, containerized completely with Docker.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          {
            icon: Server,
            title: "Independent Microservices",
            desc: "Auth, Product, Cart, Order, and Notification run as isolated Node.js services behind an API Gateway.",
          },
          {
            icon: Database,
            title: "Polyglot Persistence",
            desc: "MongoDB for catalog & auth, Redis for ultra-fast cart, and PostgreSQL for ACID-compliant orders.",
          },
          {
            icon: Zap,
            title: "Async Messaging",
            desc: "RabbitMQ handles order confirmation events asynchronously so checkout stays fast.",
          },
          {
            icon: Shield,
            title: "Security & Scale",
            desc: "Stateless JWT verification, RBAC for Admin Panel, and API Gateway rate limiting.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white p-6 rounded-xl shadow-sm border">
            <Icon className="w-7 h-7 text-amber-500 mb-3" />
            <h3 className="font-bold text-lg mb-1">{title}</h3>
            <p className="text-sm text-slate-600">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
