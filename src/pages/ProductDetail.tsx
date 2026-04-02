import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Product } from '../types';
import { formatPrice } from '../utils';
import { ArrowLeft, Check, ShoppingCart, Palette, Ruler, Sparkles } from 'lucide-react';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        if (data.colors.length > 0) setSelectedColor(data.colors[0]);
        if (data.sizes.length > 0) setSelectedSize(data.sizes[0]);
        if (data.finishes.length > 0) setSelectedFinish(data.finishes[0]);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="flex flex-col md:flex-row gap-12">
          <div className="md:w-1/2 aspect-square bg-gray-200 rounded-2xl"></div>
          <div className="md:w-1/2 space-y-6">
            <div className="h-10 bg-gray-200 rounded w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
        <Link to="/products" className="text-primary font-bold hover:underline mt-4 block">Back to catalog</Link>
      </div>
    );
  }

  const handleStartDesign = () => {
    navigate(`/editor/${product.id}`, {
      state: {
        options: {
          color: selectedColor,
          size: selectedSize,
          finish: selectedFinish
        }
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/products" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8">
        <ArrowLeft size={20} />
        <span>Back to Catalog</span>
      </Link>

      <div className="flex flex-col md:flex-row gap-12">
        {/* Product Image */}
        <div className="md:w-1/2">
          <div className="sticky top-24 aspect-square rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Product Options */}
        <div className="md:w-1/2 space-y-10">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">{formatPrice(product.price)}</p>
            <p className="mt-6 text-lg text-gray-600 leading-relaxed">{product.description}</p>
          </div>

          <div className="space-y-8">
            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Palette size={18} className="text-gray-400" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Select Color</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        selectedColor === color 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-gray-100 hover:border-gray-200 text-gray-600'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Ruler size={18} className="text-gray-400" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Select Size</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 flex items-center justify-center rounded-lg border-2 text-sm font-bold transition-all ${
                        selectedSize === size 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-gray-100 hover:border-gray-200 text-gray-600'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Finish Selection */}
            {product.finishes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={18} className="text-gray-400" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Select Finish</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.finishes.map((finish) => (
                    <button
                      key={finish}
                      onClick={() => setSelectedFinish(finish)}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        selectedFinish === finish 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-gray-100 hover:border-gray-200 text-gray-600'
                      }`}
                    >
                      {finish}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-8 border-t border-gray-100">
            <button
              onClick={handleStartDesign}
              className="w-full bg-primary text-white py-4 rounded-xl text-lg font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
            >
              <ShoppingCart size={24} />
              Customize & Add to Cart
            </button>
            <p className="text-center text-sm text-gray-500 mt-4">
              Free shipping on orders over $50. 30-day money-back guarantee.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
