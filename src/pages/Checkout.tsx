import React, { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../api/axios';
import { formatPrice } from '../utils';
import { 
  CreditCard, 
  Truck, 
  MapPin, 
  ShoppingBag, 
  ChevronRight, 
  Loader2,
  AlertCircle
} from 'lucide-react';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  address: z.string().min(10, 'Full address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State/Province is required'),
  zipCode: z.string().min(4, 'Zip/Postal code is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const Checkout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const item = location.state?.item;

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
  });

  if (!item) {
    return <Navigate to="/products" replace />;
  }

  const onSubmit = async (data: CheckoutForm) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const fullAddress = `${data.fullName}, ${data.address}, ${data.city}, ${data.state}, ${data.zipCode}. Phone: ${data.phone}`;
      
      // 1. Create Order
      const orderResponse = await api.post('/orders', {
        items: [item],
        address: fullAddress,
        total: item.price * item.quantity
      });

      const orderId = orderResponse.data.id;

      // 2. Initiate Payment
      const paymentResponse = await api.post('/payments/initiate', {
        orderId
      });

      // 3. Redirect to payment gateway (Paystack)
      window.location.href = paymentResponse.data.paymentUrl;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process order. Please try again.');
      setIsSubmitting(false);
    }
  };

  const shippingFee = 5.00;
  const total = item.price * item.quantity + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Checkout Form */}
        <div className="lg:w-2/3 space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Checkout</h1>
            <p className="text-gray-600">Please provide your shipping and payment information.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 flex items-center gap-3">
                <AlertCircle className="text-red-400" size={20} />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Shipping Address */}
            <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <MapPin size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">Full Name</label>
                  <input
                    {...register('fullName')}
                    className={`w-full px-4 py-3 border ${errors.fullName ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="John Doe"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">Street Address</label>
                  <input
                    {...register('address')}
                    className={`w-full px-4 py-3 border ${errors.address ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="123 Main St, Apt 4B"
                  />
                  {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">City</label>
                  <input
                    {...register('city')}
                    className={`w-full px-4 py-3 border ${errors.city ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="New York"
                  />
                  {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">State / Province</label>
                  <input
                    {...register('state')}
                    className={`w-full px-4 py-3 border ${errors.state ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="NY"
                  />
                  {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">Zip / Postal Code</label>
                  <input
                    {...register('zipCode')}
                    className={`w-full px-4 py-3 border ${errors.zipCode ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="10001"
                  />
                  {errors.zipCode && <p className="mt-1 text-xs text-red-600">{errors.zipCode.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">Phone Number</label>
                  <input
                    {...register('phone')}
                    className={`w-full px-4 py-3 border ${errors.phone ? 'border-red-300' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all`}
                    placeholder="+1 234 567 8900"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                </div>
              </div>
            </section>

            {/* Payment Method Info */}
            <section className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <CreditCard size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
              </div>
              <p className="text-gray-600 text-sm">
                You will be redirected to our secure payment partner (Paystack) to complete your transaction. We support all major credit cards and bank transfers.
              </p>
            </section>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary text-white py-4 rounded-xl text-lg font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={24} /> : <ShoppingBag size={24} />}
              Place Order & Pay {formatPrice(total)}
            </button>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:w-1/3">
          <div className="sticky top-24 space-y-6">
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                Order Summary
              </h2>
              
              <div className="flex gap-4 pb-6 border-b border-gray-100">
                <div className="w-24 h-24 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                  <img src={item.previewImages.front} alt={item.productName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-grow">
                  <h3 className="font-bold text-gray-900">{item.productName}</h3>
                  <p className="text-xs text-gray-500 uppercase font-bold mt-1">
                    {item.options.color} • {item.options.size} • {item.options.finish}
                  </p>
                  <p className="text-sm font-bold text-primary mt-2">{formatPrice(item.price)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="flex items-center gap-1">Shipping <Truck size={14} /></span>
                  <span>{formatPrice(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-4 border-t border-gray-100">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex gap-4">
              <div className="text-blue-500 shrink-0">
                <Truck size={24} />
              </div>
              <div>
                <h4 className="font-bold text-blue-900 text-sm">Fast Delivery</h4>
                <p className="text-blue-700 text-xs mt-1">Estimated delivery: 3-5 business days after production.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
