import React from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-4 space-y-6">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center">
          <ShoppingBag className="text-gray-300" size={48} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Your bag is empty</h2>
          <p className="text-gray-500 max-w-xs mx-auto">Looks like you haven't added anything yet. Start exploring our collections!</p>
        </div>
        <Link to="/shop" className="bg-black text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-black/10 hover:bg-gray-800 transition-all">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-8 py-12 md:py-20">
      <div className="max-w-7xl mx-auto space-y-12">
        <h1 className="text-4xl font-bold tracking-tight">Shopping Bag <span className="text-gray-300 text-2xl ml-2">{totalItems}</span></h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-8">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  key={item.id + (item.selectedColor || '')} 
                  className="flex gap-6 pb-8 border-b border-gray-100 group"
                >
                  <Link to={`/product/${item.id}`} className="w-24 h-32 md:w-32 md:h-40 rounded-[24px] bg-gray-50 overflow-hidden shrink-0">
                    <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </Link>
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <Link to={`/product/${item.id}`} className="font-bold text-lg hover:underline">{item.name}</Link>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.category}</p>
                        {item.selectedColor && (
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: item.selectedColor }} />
                            <span className="text-xs text-gray-500">Selected Style</span>
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:text-black transition-colors"><Minus size={14} /></button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:text-black transition-colors"><Plus size={14} /></button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">Rs. {(item.price * (1 - (item.discount || 0) / 100) * item.quantity).toLocaleString()}</p>
                        {item.discount && <p className="text-[10px] text-gray-400 line-through">Rs. {(item.price * item.quantity).toLocaleString()}</p>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Checkout Summary */}
          <div className="space-y-8 lg:sticky lg:top-32">
            <div className="bg-gray-50 rounded-[40px] p-8 space-y-6">
              <h3 className="text-xl font-bold">Order Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold text-gray-700">Rs. {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span className="text-green-600 font-bold uppercase text-[10px] bg-green-50 px-2 py-1 rounded">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Estimated Tax</span>
                  <span className="font-semibold text-gray-700">Rs. 0</span>
                </div>
                <div className="pt-4 border-t border-gray-200 flex justify-between">
                   <span className="font-bold text-lg">Total</span>
                   <span className="font-bold text-xl">Rs. {totalPrice.toLocaleString()}</span>
                </div>
              </div>
              <Link 
                to="/checkout" 
                className="w-full bg-black text-white py-5 rounded-[24px] font-bold text-lg flex items-center justify-center gap-3 shadow-2xl shadow-black/20 hover:bg-gray-800 transition-all active:scale-95"
              >
                Checkout <ArrowRight size={20} />
              </Link>
              <div className="flex items-center gap-2 justify-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Truck size={14} />
                FREE EXPRESS SHIPPING OVER RS. 2,000
              </div>
            </div>
            
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 flex items-center gap-4">
               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-blue-500">
                 <ShoppingBag size={24} />
               </div>
               <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Apply Coupon</p>
                  <p className="text-sm font-bold">Have a discount code?</p>
               </div>
               <button className="ml-auto text-black font-bold text-sm">Find</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
