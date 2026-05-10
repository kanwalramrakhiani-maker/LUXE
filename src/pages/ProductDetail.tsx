import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { Star, Truck, ShieldCheck, RefreshCw, ShoppingBag, Heart, Camera, Zap, ChevronRight, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAR, setShowAR] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [isAskingAi, setIsAskingAi] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const pData = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(pData);
          
          // Fetch related
          const relatedQuery = query(
            collection(db, 'products'), 
            where('category', '==', pData.category),
            limit(4)
          );
          const rSnap = await getDocs(relatedQuery);
          setRelated(rSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)).filter(p => p.id !== id));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const startAR = async () => {
    setShowAR(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error('Could not access camera for AR');
    }
  };

  const stopAR = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setShowAR(false);
  };

  const askStylist = async () => {
    if (!product) return;
    setIsAskingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `I'm interested in this product: ${product.name}, a ${product.category}. Description: ${product.description}. Can you give me 3-4 styling tips on how to wear this accessory and what outfits it goes best with? Keep it short, trendy, and sophisticated. Mention Pakistan's fashion context if relevant (e.g. Kurta, Saree).`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: prompt }] }],
      });
      setAiAdvice(response.text || "Stylist is taking a break.");
    } catch (error) {
      setAiAdvice("Our AI stylist is currently busy. Try again soon!");
    } finally {
      setIsAskingAi(false);
    }
  };

  if (loading) return <div className="p-20 text-center">Loading product detail...</div>;
  if (!product) return <div className="p-20 text-center">Product not found</div>;

  return (
    <div className="px-4 md:px-8 py-8 md:py-16">
      <div className="max-w-7xl mx-auto space-y-24">
        
        {/* Main Product Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-[4/5] rounded-[48px] bg-gray-50 overflow-hidden relative group">
              <img 
                src={product.images[selectedImage]} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
              <button 
                onClick={startAR}
                className="absolute bottom-8 right-8 bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm font-bold border border-gray-100 hover:scale-105 transition-all text-black"
              >
                <Camera size={18} />
                AR TRY-ON
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {product.images.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-black' : 'border-transparent opacity-60'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-8 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-400 tracking-[0.2em] uppercase">{product.category}</span>
                <div className="flex items-center gap-1 bg-yellow-50 text-yellow-700 px-2 py-1 rounded-lg text-xs font-bold">
                  <Star size={14} className="fill-current" />
                  {product.rating} <span className="text-yellow-700/50 font-medium">({product.reviewCount})</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{product.name}</h1>
              <div className="flex items-center gap-4">
                <p className="text-3xl font-bold">Rs. {product.price.toLocaleString()}</p>
                {product.discount && (
                  <span className="text-lg text-gray-400 line-through">Rs. {(product.price / (1 - product.discount/100)).toLocaleString()}</span>
                )}
              </div>
              <p className="text-gray-500 leading-relaxed text-lg max-w-xl">
                {product.description || "A masterfully crafted piece designed for the modern individual. This accessory combines timeless elegance with contemporary flair."}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold w-12 text-gray-400">STOCK</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? (product.stock < 5 ? 'bg-orange-500 animate-pulse' : 'bg-green-500') : 'bg-red-500'}`} />
                  <span className={`text-xs font-bold ${product.stock < 5 && product.stock > 0 ? 'text-orange-500' : 'text-gray-600'}`}>
                    {product.stock > 0 ? (product.stock < 5 ? `Only ${product.stock} left!` : 'In Stock') : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {product.colors && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold w-12 text-gray-400">COLOR</span>
                  <div className="flex gap-2">
                    {product.colors.map(color => (
                       <button key={color} className="w-8 h-8 rounded-full border border-gray-200 p-0.5 hover:scale-110 transition-all">
                         <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
                       </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => {
                  addToCart(product);
                  toast.success('Added to bag');
                }}
                disabled={product.stock === 0}
                className="flex-1 bg-black text-white py-5 rounded-[24px] font-bold text-lg flex items-center justify-center gap-3 shadow-2xl shadow-black/20 hover:bg-gray-800 disabled:bg-gray-200 transition-all active:scale-95"
              >
                <ShoppingBag size={22} />
                Add to Bag
              </button>
              <button className="px-6 py-5 rounded-[24px] border border-gray-200 hover:bg-gray-50 transition-all active:scale-95">
                <Heart size={22} className="text-gray-400 hover:text-red-500 transition-colors" />
              </button>
            </div>

            {/* AI Stylist Prompt */}
            <div className="pt-8 border-t border-gray-100">
              <div className="bg-gray-50 rounded-[32px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white">
                      <Zap size={20} className="fill-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">AI Stylist</h4>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">Expert Advice</p>
                    </div>
                  </div>
                  <button 
                    onClick={askStylist}
                    disabled={isAskingAi}
                    className="text-xs font-bold bg-white px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-50"
                  >
                    {isAskingAi ? 'Dreaming...' : 'How to Style?'}
                  </button>
                </div>
                {aiAdvice && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-sm text-gray-600 leading-relaxed bg-white p-4 rounded-2xl border border-gray-100 italic"
                  >
                    {aiAdvice}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                <Truck size={18} className="text-blue-500" />
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Fast Shipping</span>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                <ShieldCheck size={18} className="text-green-500" />
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Authentic</span>
              </div>
            </div>
          </div>
        </div>

        {/* Complete the Look / Related */}
        <section className="space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold tracking-tight">Complete the Look</h2>
            <Link to="/shop" className="text-sm font-bold flex items-center gap-1 hover:underline">
              Full Collection <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(p => (
              <Link key={p.id} to={`/product/${p.id}`} className="group space-y-4">
                <div className="aspect-[4/5] rounded-[32px] overflow-hidden bg-gray-50">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm truncate">{p.name}</h4>
                  <p className="text-sm font-bold opacity-60">Rs. {p.price.toLocaleString()}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>

      {/* AR Modal */}
      <AnimatePresence>
        {showAR && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center">
            <div className="relative w-full max-w-md aspect-[9/16] bg-gray-900 rounded-[48px] overflow-hidden">
               <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
               {/* Overlay Demo */}
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-32 h-32 border-2 border-white/50 rounded-full border-dashed animate-pulse text-white text-[10px] flex items-center justify-center font-bold">
                    POSITION FACE HERE
                  </div>
                  <img 
                    src={product.images[0]} 
                    className="absolute w-24 h-24 object-contain translate-y-12 opacity-80" 
                    alt="Overlay"
                  />
               </div>
               <div className="absolute top-8 left-8 right-8 flex justify-between items-center text-white">
                  <div className="flex items-center gap-2">
                    <Zap size={14} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">AR Simulation Active</span>
                  </div>
                  <button onClick={stopAR} className="p-2 bg-white/20 backdrop-blur-md rounded-full"><ChevronRight className="rotate-90" /></button>
               </div>
               <div className="absolute bottom-12 left-12 right-12 text-center text-white space-y-1">
                  <p className="text-lg font-bold">{product.name}</p>
                  <p className="text-xs opacity-60">Virtual Try-On Demo</p>
               </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetail;
