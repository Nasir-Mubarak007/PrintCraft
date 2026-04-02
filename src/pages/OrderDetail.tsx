import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Order } from '../types';
import { formatPrice } from '../utils';
import { 
  ArrowLeft, 
  Package, 
  Clock, 
  Truck, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Calendar, 
  CreditCard,
  Loader2,
  ExternalLink
} from 'lucide-react';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={24} className="text-yellow-500" />;
      case 'processing': return <Package size={24} className="text-blue-500" />;
      case 'shipped': return <Truck size={24} className="text-purple-500" />;
      case 'delivered': return <CheckCircle size={24} className="text-green-500" />;
      case 'refunded': return <XCircle size={24} className="text-red-500" />;
      default: return <Clock size={24} className="text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      case 'processing': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'shipped': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'delivered': return 'bg-green-50 text-green-700 border-green-100';
      case 'refunded': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[calc(100vh-64px)]"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (!order) return <div className="text-center py-20"><h2 className="text-2xl font-bold">Order not found</h2><Link to="/orders" className="text-primary font-bold mt-4 block">Back to orders</Link></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/orders" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8">
        <ArrowLeft size={20} />
        <span>Back to My Orders</span>
      </Link>

      <div className="flex flex-col lg:flex-row gap-12">
        <div className="lg:w-2/3 space-y-8">
          {/* Order Header */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Order Details</h1>
                <span className={`px-4 py-1.5 rounded-full text-sm font-bold border flex items-center gap-2 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  {order.status.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-500 font-medium">Order ID: <span className="text-gray-900 font-bold">#{order.id.toUpperCase()}</span></p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-1">Total Amount</p>
              <p className="text-4xl font-extrabold text-primary">{formatPrice(order.total)}</p>
            </div>
          </div>

          {/* Order Items */}
          <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package size={20} className="text-primary" />
                Order Items
              </h2>
            </div>
            <div className="divide-y divide-gray-50">
              {order.items.map((item, index) => (
                <div key={index} className="p-8 flex flex-col md:flex-row gap-8">
                  <div className="flex gap-4 md:w-1/2">
                    <div className="w-32 h-32 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shrink-0">
                      <img src={item.previewImages.front} alt="Front" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="w-32 h-32 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 shrink-0">
                      <img src={item.previewImages.back} alt="Back" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                  <div className="flex-grow space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{item.productName}</h3>
                      <p className="text-sm text-gray-500 mt-1 uppercase font-bold tracking-wider">
                        {item.options.color} • {item.options.size} • {item.options.finish}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                      <div className="text-sm text-gray-500">
                        Quantity: <span className="font-bold text-gray-900">{item.quantity}</span>
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        {formatPrice(item.price)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Order Info Sidebar */}
        <aside className="lg:w-1/3 space-y-8">
          {/* Shipping Info */}
          <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <MapPin size={20} className="text-primary" />
              Shipping Information
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-2xl">
                <p className="text-sm text-gray-700 leading-relaxed font-medium">{order.address}</p>
              </div>
              {order.trackingNumber && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tracking Number</p>
                  <div className="flex items-center justify-between p-4 border border-primary/20 bg-primary/5 rounded-2xl">
                    <span className="font-mono font-bold text-primary">{order.trackingNumber}</span>
                    <button className="text-primary hover:underline text-xs font-bold flex items-center gap-1">
                      Track <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Order Meta */}
          <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Calendar size={20} className="text-primary" />
              Order Timeline
            </h3>
            <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
              <div className="relative pl-10">
                <div className="absolute left-0 top-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white ring-4 ring-white">
                  <CheckCircle size={14} />
                </div>
                <p className="text-sm font-bold text-gray-900">Order Placed</p>
                <p className="text-xs text-gray-500 mt-0.5">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="relative pl-10">
                <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center text-white ring-4 ring-white ${
                  ['processing', 'shipped', 'delivered'].includes(order.status) ? 'bg-blue-500' : 'bg-gray-200'
                }`}>
                  <Package size={14} />
                </div>
                <p className={`text-sm font-bold ${['processing', 'shipped', 'delivered'].includes(order.status) ? 'text-gray-900' : 'text-gray-400'}`}>Production</p>
                <p className="text-xs text-gray-500 mt-0.5">Your design is being printed.</p>
              </div>
              <div className="relative pl-10">
                <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center text-white ring-4 ring-white ${
                  ['shipped', 'delivered'].includes(order.status) ? 'bg-purple-500' : 'bg-gray-200'
                }`}>
                  <Truck size={14} />
                </div>
                <p className={`text-sm font-bold ${['shipped', 'delivered'].includes(order.status) ? 'text-gray-900' : 'text-gray-400'}`}>Shipped</p>
                <p className="text-xs text-gray-500 mt-0.5">Package is on its way.</p>
              </div>
            </div>
          </section>

          {/* Payment Info */}
          <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <CreditCard size={20} className="text-primary" />
              Payment Status
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-sm">Method</span>
              <span className="font-bold text-sm">Paystack</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-sm">Status</span>
              <span className="font-bold text-sm text-green-600">Paid</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default OrderDetail;
