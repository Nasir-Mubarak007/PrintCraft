import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Analytics } from '../types';
import { formatPrice } from '../utils';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Calendar, 
  Download,
  Loader2,
  ArrowUpRight
} from 'lucide-react';

const AdminAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/admin/analytics');
        setAnalytics(data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Analytics Dashboard</h1>
          <p className="text-gray-500 mt-1">Deep dive into your sales performance and product trends.</p>
        </div>
        
        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-bold text-sm shadow-sm">
          <Download size={18} />
          Export Report
        </button>
      </div>

      {/* Revenue Chart Placeholder */}
      <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Revenue Growth</h2>
            <p className="text-sm text-gray-500">Monthly revenue performance for the current year.</p>
          </div>
          <div className="flex items-center gap-2 text-green-600 font-bold">
            <TrendingUp size={20} />
            <span>+18.4% vs last year</span>
          </div>
        </div>
        
        <div className="h-80 flex items-end gap-4">
          {analytics?.monthlySales.map((item) => (
            <div key={item.month} className="flex-grow flex flex-col items-center gap-4 group">
              <div className="relative w-full">
                <div 
                  className="bg-primary/20 group-hover:bg-primary/40 transition-all rounded-t-lg w-full" 
                  style={{ height: `${(item.sales / Math.max(...analytics.monthlySales.map(s => s.sales))) * 100}%` }}
                >
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {formatPrice(item.sales)}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.month}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Products Table */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Top Performing Products</h2>
          </div>
          <div className="p-8 space-y-6">
            {analytics?.topProducts.map((product, index) => (
              <div key={product.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center font-bold text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    0{index + 1}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500 font-medium">Category: Apparel</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{product.count} Sales</p>
                  <p className="text-xs text-green-600 font-bold flex items-center justify-end gap-1">
                    <ArrowUpRight size={12} />
                    +4.2%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Insights */}
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-8">
          <h2 className="text-xl font-bold text-gray-900">Quick Insights</h2>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 shrink-0">
                <PieChart size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Market Share</h4>
                <p className="text-sm text-gray-500 mt-1">T-shirts account for 65% of your total revenue this month.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500 shrink-0">
                <Calendar size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Peak Sales Time</h4>
                <p className="text-sm text-gray-500 mt-1">Most orders are placed between 6 PM and 10 PM on weekdays.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                <BarChart3 size={24} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Customer Retention</h4>
                <p className="text-sm text-gray-500 mt-1">24% of your customers this month are repeat buyers.</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <button className="w-full py-4 bg-gray-50 text-gray-900 font-bold rounded-2xl hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
              View Detailed Report
              <ArrowUpRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
