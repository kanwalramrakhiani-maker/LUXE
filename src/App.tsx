import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, User, Home as HomeIcon, Search, Menu, X, ArrowLeft } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Lazy load pages
const HomePage = lazy(() => import('./pages/Home'));
const ShopPage = lazy(() => import('./pages/Shop'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetail'));
const CartPage = lazy(() => import('./pages/Cart'));
const CheckoutPage = lazy(() => import('./pages/Checkout'));
const OrdersPage = lazy(() => import('./pages/Orders'));
const AdminPage = lazy(() => import('./pages/Admin'));
const AuthPage = lazy(() => import('./pages/Auth'));

const Navbar = () => {
  const { totalItems } = useCart();
  const { user, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: <HomeIcon size={20} /> },
    { name: 'Shop', path: '/shop', icon: <Search size={20} /> },
    { name: 'Admin', path: '/admin', icon: <User size={20} />, adminOnly: true },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center px-4 md:px-8">
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        <Link to="/" className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <ShoppingBag className="text-white" size={18} />
          </div>
          <span>LUXE</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.filter(l => !l.adminOnly || isAdmin).map(link => (
            <Link 
              key={link.path} 
              to={link.path}
              className={cn(
                "text-sm font-medium transition-colors hover:text-black",
                location.pathname === link.path ? "text-black" : "text-gray-500"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative p-2 text-gray-600 hover:text-black transition-colors">
            <ShoppingBag size={22} />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <Link to={user ? "/orders" : "/auth"} className="p-2 text-gray-600 hover:text-black transition-colors">
            <User size={22} />
          </Link>
          <button className="md:hidden p-2" onClick={() => setIsOpen(true)}>
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-[280px] bg-white z-[70] shadow-2xl p-6"
            >
              <div className="flex justify-between items-center mb-10">
                <span className="font-bold text-lg">Menu</span>
                <button onClick={() => setIsOpen(false)}><X size={24} /></button>
              </div>
              <div className="flex flex-col gap-6">
                {navLinks.filter(l => !l.adminOnly || isAdmin).map(link => (
                  <Link 
                    key={link.path} 
                    to={link.path} 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-4 text-gray-600 hover:text-black font-medium"
                  >
                    {link.icon}
                    {link.name}
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-gray-50 border-t border-gray-100 pt-16 pb-24 md:pb-16 px-4 md:px-8">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="space-y-4">
        <h3 className="text-lg font-bold">LUXE</h3>
        <p className="text-sm text-gray-500">Elevating your style with the finest fashion accessories.</p>
      </div>
      <div>
        <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-gray-400">Shop</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li><Link to="/shop">Jewelry</Link></li>
          <li><Link to="/shop">Watches</Link></li>
          <li><Link to="/shop">Bags</Link></li>
          <li><Link to="/shop">Eyewear</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-gray-400">Support</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>Contact Us</li>
          <li>Shipping Policy</li>
          <li>Returns</li>
          <li>FAQ</li>
        </ul>
      </div>
      <div>
        <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-gray-400">Newsletter</h4>
        <div className="flex gap-2">
          <input type="email" placeholder="Email" className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-1 focus:ring-black" />
          <button className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium">Join</button>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-200 text-center text-xs text-gray-400">
      &copy; {new Date().getFullYear()} Luxe Accessory. All rights reserved.
    </div>
  </footer>
);

// Floating Mobile Action Bar (iOS Style)
const MobileBar = () => {
  const { totalItems } = useCart();
  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 bg-black/90 backdrop-blur-lg rounded-full h-14 flex items-center justify-around px-6 z-40 shadow-xl border border-white/10">
      <Link to="/" className="text-white/70 hover:text-white transition-colors"><HomeIcon size={20} /></Link>
      <Link to="/shop" className="text-white/70 hover:text-white transition-colors"><Search size={20} /></Link>
      <Link to="/cart" className="relative text-white/70 hover:text-white transition-colors">
        <ShoppingBag size={20} />
        {totalItems > 0 && <span className="absolute -top-1 -right-1 bg-white text-black text-[8px] font-bold w-3 h-3 rounded-full flex items-center justify-center">{totalItems}</span>}
      </Link>
      <Link to="/auth" className="text-white/70 hover:text-white transition-colors"><User size={20} /></Link>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-black selection:text-white">
            <Navbar />
            <main className="max-w-7xl mx-auto min-h-[calc(100vh-64px)] pb-20 md:pb-0">
              <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <MobileBar />
            <Toaster position="bottom-right" />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
