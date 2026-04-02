import React, { useEffect, useRef, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import * as fabric from 'fabric';
import api from '../api/axios';
import { Product, DesignState, DesignSide } from '../types';
import { 
  Type, 
  Image as ImageIcon, 
  RotateCcw, 
  Layers, 
  Eye, 
  Save, 
  ArrowLeft, 
  Trash2,
  ChevronLeft,
  ChevronRight,
  Upload,
  Loader2
} from 'lucide-react';
import { formatPrice } from '../utils';

const DesignEditor: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [previewImages, setPreviewImages] = useState<{ front: string; back: string } | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const [designState, setDesignState] = useState<DesignState>({
    sides: {
      front: { elements: [], canvas_width: 500, canvas_height: 500 },
      back: { elements: [], canvas_width: 500, canvas_height: 500 },
    }
  });

  const options = location.state?.options || { color: 'White', size: 'M', finish: 'Standard' };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${productId}`);
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 500,
      height: 500,
      backgroundColor: '#ffffff',
    });

    fabricCanvas.current = canvas;

    // Load existing elements for the active side
    const sideData = designState.sides[activeSide];
    // In a real app, we'd reconstruct fabric objects from JSON here
    // For now, we'll just start fresh or use the state

    return () => {
      canvas.dispose();
    };
  }, [activeSide]);

  const addText = () => {
    if (!fabricCanvas.current) return;
    const text = new fabric.IText('Your Text Here', {
      left: 100,
      top: 100,
      fontFamily: 'Arial',
      fontSize: 24,
      fill: '#000000',
    });
    fabricCanvas.current.add(text);
    fabricCanvas.current.setActiveObject(text);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !fabricCanvas.current) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const imgElement = new Image();
      imgElement.crossOrigin = "anonymous";
      imgElement.src = data.url;
      imgElement.onload = () => {
        const fabricImage = new fabric.Image(imgElement, {
          left: 50,
          top: 50,
        });
        fabricImage.scaleToWidth(200);
        fabricCanvas.current?.add(fabricImage);
        fabricCanvas.current?.setActiveObject(fabricImage);
      };
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  const deleteSelected = () => {
    if (!fabricCanvas.current) return;
    const activeObjects = fabricCanvas.current.getActiveObjects();
    fabricCanvas.current.remove(...activeObjects);
    fabricCanvas.current.discardActiveObject();
    fabricCanvas.current.requestRenderAll();
  };

  const generatePreview = async () => {
    if (!fabricCanvas.current || !product) return;
    setIsGeneratingPreview(true);

    try {
      // Save current side to state before switching or generating
      const currentJSON = fabricCanvas.current.toJSON();
      
      // In a real implementation, we'd send the actual canvas data
      // For this demo, we'll mock the payload structure the backend expects
      const payload = {
        productId: product.id,
        design: designState,
        options
      };

      const { data } = await api.post('/render/preview', payload);
      setPreviewImages(data.previews);
    } catch (error) {
      console.error('Preview failed:', error);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleCheckout = () => {
    if (!previewImages || !product) return;
    
    // Pass everything to checkout
    navigate('/checkout', {
      state: {
        item: {
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: 1,
          design: designState,
          previewImages,
          options
        }
      }
    });
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin" /></div>;
  if (!product) return <div>Product not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Editor Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{product.name}</h1>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">
              {options.color} • {options.size} • {options.finish}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={generatePreview}
            disabled={isGeneratingPreview}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 font-bold transition-colors disabled:opacity-50"
          >
            {isGeneratingPreview ? <Loader2 className="animate-spin" size={18} /> : <Eye size={18} />}
            Preview
          </button>
          <button 
            onClick={handleCheckout}
            disabled={!previewImages}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-bold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={18} />
            Add to Cart
          </button>
        </div>
      </header>

      <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar - Tools */}
        <aside className="w-full lg:w-80 bg-white border-r border-gray-200 p-6 flex flex-col gap-8 overflow-y-auto">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Design Tools</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={addText}
                className="flex flex-col items-center justify-center p-4 border border-gray-100 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <Type className="text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-xs font-bold text-gray-600 group-hover:text-primary">Add Text</span>
              </button>
              <label className="flex flex-col items-center justify-center p-4 border border-gray-100 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group cursor-pointer">
                <ImageIcon className="text-gray-400 group-hover:text-primary mb-2" />
                <span className="text-xs font-bold text-gray-600 group-hover:text-primary">Add Image</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Actions</h3>
            <div className="space-y-2">
              <button 
                onClick={deleteSelected}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
                Delete Selected
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <RotateCcw size={18} />
                Reset Canvas
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                <Layers size={18} />
                Manage Layers
              </button>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-gray-100">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-500 text-sm">Base Price</span>
              <span className="font-bold">{formatPrice(product.price)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Customization</span>
              <span className="font-bold text-green-600">FREE</span>
            </div>
          </div>
        </aside>

        {/* Main Editor Area */}
        <div className="flex-grow bg-gray-100 p-8 flex flex-col items-center justify-center relative overflow-auto">
          {/* Side Toggle */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-md p-1 flex gap-1 z-10">
            <button 
              onClick={() => setActiveSide('front')}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
                activeSide === 'front' ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Front
            </button>
            <button 
              onClick={() => setActiveSide('back')}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
                activeSide === 'back' ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              Back
            </button>
          </div>

          {/* Canvas Container */}
          <div className="relative bg-white shadow-2xl rounded-lg overflow-hidden">
            <canvas ref={canvasRef} />
          </div>

          <p className="mt-6 text-sm text-gray-500 font-medium italic">
            Drag, scale, and rotate elements to create your design.
          </p>
        </div>

        {/* Right Sidebar - Preview */}
        {previewImages && (
          <aside className="w-full lg:w-80 bg-white border-l border-gray-200 p-6 flex flex-col gap-6 overflow-y-auto">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">Live Preview</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Front View</span>
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                  <img src={previewImages.front} alt="Front Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Back View</span>
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                  <img src={previewImages.back} alt="Back Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default DesignEditor;
