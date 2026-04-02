import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, TrendingUp, ArrowRight } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your store.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
            <ShoppingBag size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Orders</h3>
          <p className="text-gray-500 text-sm mb-6">View, update status, and handle refunds for all customer orders.</p>
          <Link to="/admin/orders" className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
            Go to Orders <ArrowRight size={18} />
          </Link>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-6">
            <TrendingUp size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Sales Analytics</h3>
          <p className="text-gray-500 text-sm mb-6">Track revenue, top products, and customer growth trends.</p>
          <Link to="/admin/analytics" className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-all flex items-center justify-center gap-2">
            View Analytics <ArrowRight size={18} />
          </Link>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500 mb-6">
            <Package size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Inventory</h3>
          <p className="text-gray-500 text-sm mb-6">Manage base products, colors, sizes, and pricing.</p>
          <button className="w-full py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-all flex items-center justify-center gap-2">
            Manage Products <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
