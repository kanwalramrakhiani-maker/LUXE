import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { Package, Clock, Truck, CheckCircle, ChevronRight, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'Pending': return <Clock size={20} className="text-yellow-500" />;
    case 'Packed': return <Package size={20} className="text-blue-500" />;
    case 'Shipped': return <Truck size={20} className="text-purple-500" />;
    case 'Delivered': return <CheckCircle size={20} className="text-green-500" />;
    default: return <Clock size={20} />;
  }
};

const Orders = () => {
  const { user, login, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Order));
      setOrders(fetchedOrders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (authLoading) return <div className="p-20 text-center">Identifying user...</div>;

  if (!user) {
    return (
      <div className="p-20 text-center space-y-6">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-2xl font-bold">Track Your Orders</h2>
        <p className="text-gray-500">Sign in to view your order history and live updates.</p>
        <button onClick={login} className="bg-black text-white px-8 py-3 rounded-full font-bold">Login to Track</button>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-8 py-12 md:py-20">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Order History</h1>
          <p className="text-gray-500 text-sm">Real-time status of your accessory purchases.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-50 rounded-3xl animate-pulse" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-20 bg-gray-50 rounded-[40px] text-center space-y-4">
             <p className="text-gray-500">No orders found yet.</p>
             <Link to="/shop" className="inline-block text-black font-bold underline">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={order.id} 
                className="bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-6 md:p-8 space-y-6">
                   <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order ID</span>
                          <span className="font-mono text-sm font-bold">#{order.id.slice(0, 8)}</span>
                        </div>
                        <p className="text-xs text-gray-400">Placed on {new Date(order.createdAt?.seconds * 1000).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-2xl">
                         <StatusIcon status={order.status} />
                         <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Status</p>
                            <p className="text-sm font-bold">{order.status}</p>
                         </div>
                      </div>
                   </div>

                   <div className="flex items-center gap-4 overflow-x-auto pb-2 no-scrollbar">
                      {order.items.map((item, i) => (
                        <div key={i} className="w-16 h-20 rounded-xl bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                          <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                      <div className="ml-auto text-right">
                         <p className="text-xs text-gray-400 font-medium">Total Amount</p>
                         <p className="text-xl font-bold">Rs. {order.totalAmount.toLocaleString()}</p>
                      </div>
                   </div>

                   {/* Progress Tracker (Visual) */}
                   <div className="pt-4">
                      <div className="flex justify-between items-center relative">
                         <div className="absolute left-0 right-0 h-0.5 bg-gray-100 top-2.5 z-0" />
                         {['Pending', 'Packed', 'Shipped', 'Delivered'].map((step, i) => {
                           const steps = ['Pending', 'Packed', 'Shipped', 'Delivered'];
                           const currentIdx = steps.indexOf(order.status);
                           const isCompleted = i <= currentIdx;
                           return (
                             <div key={step} className="flex flex-col items-center gap-2 z-10 relative">
                                <div className={`w-5 h-5 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${isCompleted ? 'bg-black' : 'bg-gray-200'}`} />
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${isCompleted ? 'text-black' : 'text-gray-300'}`}>{step}</span>
                             </div>
                           );
                         })}
                      </div>
                   </div>
                </div>
                <div className="bg-gray-50 p-4 px-8 border-t border-gray-100 flex justify-between items-center">
                   <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <Truck size={14} />
                      Express Delivery to {order.shippingAddress.split(',')[0]}
                   </div>
                   <button className="text-xs font-bold flex items-center gap-1 hover:underline">View Details <ChevronRight size={14} /></button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
