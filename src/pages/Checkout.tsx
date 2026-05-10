import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Truck, CreditCard, Wallet, Smartphone, ShieldCheck, ArrowRight, User, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    shippingAddress: '',
    contactNumber: '',
    paymentMethod: 'COD' as 'COD' | 'JazzCash' | 'Easypaisa' | 'Card',
    fullName: user?.displayName || ''
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/auth');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        userId: user.uid,
        items: cart,
        totalAmount: totalPrice,
        status: 'Pending',
        shippingAddress: formData.shippingAddress,
        contactNumber: formData.contactNumber,
        paymentMethod: formData.paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'orders'), orderData);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (error) {
      console.error(error);
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'COD', name: 'Cash on Delivery', icon: <Truck size={20} />, active: true },
    { id: 'JazzCash', name: 'JazzCash', icon: <Smartphone size={20} />, active: true },
    { id: 'Easypaisa', name: 'Easypaisa', icon: <Smartphone size={20} />, active: true },
    { id: 'Card', name: 'Credit/Debit Card', icon: <CreditCard size={20} />, active: true },
  ];

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="px-4 md:px-8 py-12 md:py-20">
      <div className="max-w-7xl mx-auto space-y-12">
        <h1 className="text-4xl font-bold tracking-tight">Checkout</h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Form */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Shipping Info */}
            <section className="space-y-8 bg-gray-50 p-8 rounded-[40px] border border-gray-100">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white"><MapPin size={20} /></div>
                  <h2 className="text-xl font-bold">Shipping Information</h2>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                    <div className="relative">
                       <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                       <input 
                        type="text" 
                        required
                        value={formData.fullName}
                        onChange={e => setFormData({...formData, fullName: e.target.value})}
                        className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-1 focus:ring-black outline-none" 
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Contact Number</label>
                    <div className="relative">
                       <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                       <input 
                        type="tel" 
                        required
                        value={formData.contactNumber}
                        onChange={e => setFormData({...formData, contactNumber: e.target.value})}
                        className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-1 focus:ring-black outline-none" 
                        placeholder="03xx xxxxxxx"
                      />
                    </div>
                  </div>
                  <div className="col-span-full space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Delivery Address</label>
                    <textarea 
                      required
                      value={formData.shippingAddress}
                      onChange={e => setFormData({...formData, shippingAddress: e.target.value})}
                      rows={3}
                      className="w-full bg-white border border-gray-200 rounded-2xl py-4 px-4 text-sm focus:ring-1 focus:ring-black outline-none resize-none" 
                      placeholder="Street, City, Province"
                    />
                  </div>
               </div>
            </section>

            {/* Payment Method */}
            <section className="space-y-8 bg-gray-50 p-8 rounded-[40px] border border-gray-100">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white"><CreditCard size={20} /></div>
                  <h2 className="text-xl font-bold">Payment Method</h2>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentMethods.map(method => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: method.id as any})}
                      className={`flex items-center gap-4 p-6 rounded-3xl border-2 transition-all ${
                        formData.paymentMethod === method.id 
                          ? 'border-black bg-white shadow-lg' 
                          : 'border-transparent bg-white/50 hover:bg-white'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${formData.paymentMethod === method.id ? 'bg-black text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {method.icon}
                      </div>
                      <span className="font-bold text-sm">{method.name}</span>
                    </button>
                  ))}
               </div>
            </section>
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-8">
            <div className="bg-gray-50 rounded-[40px] p-8 space-y-6">
               <h3 className="text-xl font-bold">Order Summary</h3>
               <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar py-2">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100">
                       <div className="flex gap-3">
                          <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                            <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="text-xs font-bold leading-none">{item.name}</p>
                            <p className="text-[10px] text-gray-500 mt-1">x{item.quantity}</p>
                          </div>
                       </div>
                       <p className="text-xs font-bold font-mono">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
               </div>
               <div className="space-y-4 pt-6 border-t border-gray-200">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total To Pay</span>
                    <span>Rs. {totalPrice.toLocaleString()}</span>
                  </div>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-5 rounded-[24px] font-bold text-lg flex items-center justify-center gap-3 shadow-2xl shadow-black/20 hover:bg-gray-800 disabled:bg-gray-400 transition-all active:scale-95"
                  >
                    {loading ? 'Confirming...' : 'Place Order'} <ArrowRight size={20} />
                  </button>
               </div>
               <div className="flex items-center gap-2 justify-center text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 py-2 rounded-xl">
                  <ShieldCheck size={14} />
                  SECURE END-TO-END CHECKOUT
               </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Checkout;
