import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, limit, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Product, Category, Order } from '../types';
import { Package, Plus, Trash2, LayoutDashboard, ShoppingCart, TrendingUp, Users, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const Admin = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    price: 0,
    category: 'Jewelry',
    stock: 10,
    description: '',
    images: []
  });

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const pSnap = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc')));
      setProducts(pSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));

      const oSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
      setOrders(oSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    try {
      await addDoc(collection(db, 'products'), {
        ...newProduct,
        rating: 4.5 + Math.random() * 0.5,
        reviewCount: Math.floor(Math.random() * 50),
        images: newProduct.images?.length ? newProduct.images : ['https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80'],
        createdAt: serverTimestamp()
      });
      toast.success('Product added');
      setNewProduct({ name: '', price: 0, category: 'Jewelry', stock: 10, description: '', images: [] });
      fetchAdminData();
    } catch (error) {
      toast.error('Error adding product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
      fetchAdminData();
    } catch (error) {
      toast.error('Error deleting product');
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
      toast.success('Order status updated');
      fetchAdminData();
    } catch (error) {
      toast.error('Error updating status');
    }
  };

  const seedDatabase = async () => {
    setIsSeeding(true);
    const sampleProducts: Partial<Product>[] = [
      { name: "Vintage Gold Locket", price: 2500, category: "Jewelry", stock: 15, images: ["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338"], material: "Gold Plated", rating: 4.9, reviewCount: 12 },
      { name: "Silver Mesh Watch", price: 4500, category: "Watches", stock: 8, images: ["https://images.unsplash.com/photo-1524592094714-0f0654e20314"], brand: "Luxe", rating: 4.7, reviewCount: 25 },
      { name: "Leather Crossbody Bag", price: 3800, category: "Bags & Wallets", stock: 5, images: ["https://images.unsplash.com/photo-1584917033904-493bbd4bafbe"], material: "Vegan Leather", rating: 4.8, reviewCount: 18 },
      { name: "Aviator Sunglasses", price: 1800, category: "Eyewear", stock: 20, images: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f"], brand: "Ocean", rating: 4.6, reviewCount: 40 },
      { name: "Silk Floral Scarf", price: 1200, category: "Belts & Scarves", stock: 30, images: ["https://images.unsplash.com/photo-1584030373081-f37b7bb4fa82"], material: "Silk", rating: 4.9, reviewCount: 15 },
      { name: "Pearl Hair Claw", price: 650, category: "Hair Accessories", stock: 50, images: ["https://images.unsplash.com/photo-1637049408221-3971c261979b"], material: "Acetate", rating: 4.7, reviewCount: 50 },
      { name: "Minimalist Phone Case", price: 850, category: "Phone Accessories", stock: 100, images: ["https://images.unsplash.com/photo-1586941028593-596567c21211"], material: "Silicone", rating: 4.5, reviewCount: 88 },
      { name: "Woolen Winter Hat", price: 1400, category: "Seasonal", stock: 12, images: ["https://images.unsplash.com/photo-1576871337622-98d48d38531c"], material: "Wool", rating: 4.8, reviewCount: 22 },
    ];

    try {
      for (const p of sampleProducts) {
        await addDoc(collection(db, 'products'), {
          ...p,
          createdAt: serverTimestamp()
        });
      }
      toast.success('Database seeded successfully!');
      fetchAdminData();
    } catch (error) {
      console.error(error);
      toast.error('Seeding failed');
    } finally {
      setIsSeeding(false);
    }
  };

  if (authLoading) return <div className="p-8">Loading auth...</div>;
  if (!isAdmin) return (
    <div className="p-20 text-center space-y-4">
      <h2 className="text-2xl font-bold">Access Denied</h2>
      <p className="text-gray-500">You must be an admin to view this page.</p>
      <p className="text-xs text-gray-400">Current Login: {user?.email || 'None'}</p>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-gray-50 border-r border-gray-100 p-6 flex flex-col gap-2">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Admin Panel</h2>
        {[
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
          { id: 'products', label: 'Products', icon: <Package size={18} /> },
          { id: 'orders', label: 'Orders', icon: <ShoppingCart size={18} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
        
        <div className="mt-auto pt-6 border-t border-gray-200">
          <button 
            onClick={seedDatabase}
            disabled={isSeeding}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-gray-300 text-xs font-bold text-gray-500 hover:border-black hover:text-black transition-all disabled:opacity-50"
          >
            <RefreshCw size={14} className={isSeeding ? 'animate-spin' : ''} />
            {isSeeding ? 'Seeding...' : 'Seed Sample Data'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-12 bg-white overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div className="space-y-12">
            <h2 className="text-3xl font-bold">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Sales', value: `Rs. ${orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}`, icon: <TrendingUp className="text-green-500" /> },
                { label: 'Total Orders', value: orders.length, icon: <ShoppingCart className="text-blue-500" /> },
                { label: 'Products', value: products.length, icon: <Package className="text-purple-500" /> },
                { label: 'Avg Rating', value: '4.8', icon: <StarIcon className="text-yellow-500" /> },
              ].map((stat, i) => (
                <div key={i} className="p-6 bg-gray-50 rounded-3xl space-y-4">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                    {stat.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-50 rounded-[32px] p-8 space-y-6">
                <h3 className="font-bold">Recent Orders</h3>
                <div className="space-y-4">
                  {orders.slice(0, 5).map(order => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                      <div>
                        <p className="text-sm font-bold">#{order.id.slice(0, 8)}</p>
                        <p className="text-[10px] text-gray-500">{order.status}</p>
                      </div>
                      <p className="text-sm font-bold">Rs. {order.totalAmount.toLocaleString()}</p>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-xs text-gray-400">No orders yet.</p>}
                </div>
              </div>
              <div className="bg-gray-50 rounded-[32px] p-8 space-y-6">
                <h3 className="font-bold">Low Stock Alert</h3>
                <div className="space-y-4">
                  {products.filter(p => p.stock < 10).slice(0, 5).map(product => (
                    <div key={product.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="text-sm font-bold text-red-500">{product.stock} left</p>
                    </div>
                  ))}
                  {products.filter(p => p.stock < 10).length === 0 && <p className="text-xs text-gray-400">All products in stock.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-12">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold">Inventory</h2>
              <button className="flex items-center gap-2 bg-black text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg shadow-black/10">
                <Plus size={18} /> Add New
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="bg-gray-50 p-8 rounded-[40px] grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl border border-gray-100">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 ml-1">PRODUCT NAME</label>
                 <input 
                  type="text" 
                  value={newProduct.name} 
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full bg-white px-4 py-3 rounded-2xl border-none focus:ring-1 focus:ring-black text-sm" 
                  required
                />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 ml-1">PRICE (RS)</label>
                 <input 
                  type="number" 
                  value={newProduct.price} 
                  onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                  className="w-full bg-white px-4 py-3 rounded-2xl border-none focus:ring-1 focus:ring-black text-sm" 
                  required
                />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 ml-1">CATEGORY</label>
                 <select 
                  value={newProduct.category} 
                  onChange={e => setNewProduct({...newProduct, category: e.target.value as any})}
                  className="w-full bg-white px-4 py-3 rounded-2xl border-none focus:ring-1 focus:ring-black text-sm"
                >
                  {['Jewelry', 'Bags & Wallets', 'Watches', 'Eyewear', 'Hair Accessories', 'Phone Accessories', 'Belts & Scarves', 'Seasonal'].map(c => <option key={c}>{c}</option>)}
                </select>
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 ml-1">STOCK</label>
                 <input 
                  type="number" 
                  value={newProduct.stock} 
                  onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value)})}
                  className="w-full bg-white px-4 py-3 rounded-2xl border-none focus:ring-1 focus:ring-black text-sm" 
                />
               </div>
               <div className="col-span-full flex justify-end">
                 <button type="submit" className="bg-black text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-black/20 hover:scale-105 transition-transform">
                   Publish Product
                 </button>
               </div>
            </form>

            <div className="space-y-4">
               {products.map(product => (
                 <div key={product.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-3xl border border-gray-100 group">
                   <div className="w-16 h-16 bg-white rounded-2xl overflow-hidden shrink-0">
                     <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <h4 className="font-bold text-sm truncate">{product.name}</h4>
                     <p className="text-[10px] text-gray-500 uppercase font-medium">{product.category}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-sm font-bold">Rs. {product.price.toLocaleString()}</p>
                     <p className="text-[10px] text-gray-400">{product.stock} in stock</p>
                   </div>
                   <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-3 text-red-100 hover:text-red-500 hover:bg-white rounded-xl transition-all"
                   >
                     <Trash2 size={18} />
                   </button>
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-8">
            <h2 className="text-3xl font-bold">Orders</h2>
            <div className="overflow-x-auto rounded-3xl bg-gray-50 border border-gray-100">
               <table className="w-full text-left text-sm">
                 <thead className="bg-white border-b border-gray-100">
                   <tr>
                     <th className="px-6 py-4 font-bold text-gray-400">ORDER ID</th>
                     <th className="px-6 py-4 font-bold text-gray-400">AMOUNT</th>
                     <th className="px-6 py-4 font-bold text-gray-400">STATUS</th>
                     <th className="px-6 py-4 font-bold text-gray-400">CUSTOMER</th>
                     <th className="px-6 py-4 font-bold text-gray-400">ACTION</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                   {orders.map(order => (
                     <tr key={order.id} className="bg-white/50 hover:bg-white transition-colors">
                       <td className="px-6 py-6 font-bold">#{order.id.slice(0, 8)}</td>
                       <td className="px-6 py-6 font-bold">Rs. {order.totalAmount.toLocaleString()}</td>
                       <td className="px-6 py-6">
                         <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                           order.status === 'Pending' ? 'bg-yellow-50 text-yellow-600' :
                           order.status === 'Delivered' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                         }`}>
                           {order.status}
                         </span>
                       </td>
                       <td className="px-6 py-6 text-gray-500 font-medium">{order.contactNumber}</td>
                       <td className="px-6 py-6">
                         <select 
                           value={order.status}
                           onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                           className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-black"
                         >
                           <option value="Pending">Pending</option>
                           <option value="Packed">Packed</option>
                           <option value="Shipped">Shipped</option>
                           <option value="Delivered">Delivered</option>
                         </select>
                       </td>
                     </tr>
                   ))}
                   {orders.length === 0 && (
                     <tr>
                       <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">No orders found.</td>
                     </tr>
                   )}
                 </tbody>
               </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StarIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export default Admin;
