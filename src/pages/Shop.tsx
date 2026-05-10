import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Product, Category } from '../types';
import { Filter, Search, SlidersHorizontal, ChevronDown, Star, ShoppingBag, Heart } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(searchParams.get('category') || 'All');

  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const productsRef = collection(db, 'products');
        let q = query(productsRef);
        
        if (activeCategory !== 'All') {
          q = query(productsRef, where('category', '==', activeCategory));
        }

        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Product));
        
        setProducts(fetchedProducts);
      } catch (error) {
        // Only report if it's not the initial empty state
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [activeCategory]);

  const categories: string[] = ['All', 'Jewelry', 'Bags & Wallets', 'Watches', 'Eyewear', 'Hair Accessories', 'Phone Accessories', 'Belts & Scarves', 'Seasonal'];

  return (
    <div className="px-4 md:px-8 py-8 md:py-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold tracking-tight">Accessories</h1>
            <p className="text-gray-500 text-sm">Discover our full collection of {products.length} pieces</p>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat 
                    ? 'bg-black text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 py-4 border-b border-gray-100">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-1 focus:ring-black"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="space-y-4 animate-pulse">
                <div className="aspect-[4/5] bg-gray-100 rounded-3xl" />
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-4 bg-gray-100 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-32 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag className="text-gray-300" size={32} />
            </div>
            <h3 className="text-xl font-semibold">No products found</h3>
            <p className="text-gray-500 max-w-xs mx-auto text-sm">We couldn't find any products in this category. Check back later!</p>
            {activeCategory === 'All' && (
              <Link to="/admin" className="inline-block bg-black text-white px-6 py-2 rounded-full text-sm font-medium">
                Add Products
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
            {products.map((product) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                key={product.id} 
                className="group relative flex flex-col"
              >
                <Link to={`/product/${product.id}`} className="relative aspect-[4/5] rounded-[32px] overflow-hidden bg-gray-50 mb-4 block">
                  <img 
                    src={product.images[0] || 'https://images.unsplash.com/photo-1544441892-0b6dc3481fa2?auto=format&fit=crop&w=400&q=80'} 
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {product.discount && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm shadow-sm px-2 py-1 rounded-lg text-[10px] font-bold">
                      -{product.discount}%
                    </div>
                  )}
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      toast.success('Added to wishlist');
                    }}
                    className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Heart size={18} />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 translate-y-12 group-hover:translate-y-0 transition-transform duration-300">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart(product);
                        toast.success('Added to cart');
                      }}
                      className="w-full bg-black/90 backdrop-blur-sm text-white py-3 rounded-2xl text-xs font-bold shadow-xl"
                    >
                      Quick Add
                    </button>
                  </div>
                </Link>
                <div className="space-y-1 px-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                    <div className="flex items-center gap-1 text-[10px] bg-gray-50 px-1.5 py-0.5 rounded-full font-medium">
                      <Star size={10} className="fill-yellow-400 text-yellow-400" />
                      {product.rating || '4.8'}
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">{product.category}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm font-bold">Rs. {product.price.toLocaleString()}</span>
                    {product.discount && (
                      <span className="text-xs text-gray-400 line-through">Rs. {(product.price / (1 - product.discount/100)).toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
