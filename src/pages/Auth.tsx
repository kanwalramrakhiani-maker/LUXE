import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Sparkles, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

const Auth = () => {
  const { user, login, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await login();
      toast.success('Signed in successfully');
      navigate('/');
    } catch (error) {
      toast.error('Authentication failed');
    }
  };

  if (loading) return <div className="p-20 text-center">Loading...</div>;

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-gray-100 rounded-[48px] p-8 md:p-12 shadow-2xl shadow-gray-200/50 space-y-10">
        <div className="text-center space-y-4">
           <div className="w-16 h-16 bg-black rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-black/20">
              <ShoppingBag className="text-white" size={32} />
           </div>
           <h1 className="text-4xl font-bold tracking-tight">LUXE</h1>
           <p className="text-gray-400 text-sm">Join the premier accessories destination in Pakistan.</p>
        </div>

        {user ? (
          <div className="space-y-6">
             <div className="bg-gray-50 p-6 rounded-[32px] flex items-center gap-4 border border-gray-100">
                <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center overflow-hidden">
                   {user.photoURL ? <img src={user.photoURL} alt="" /> : <span className="text-white font-bold">{user.email?.[0].toUpperCase()}</span>}
                </div>
                <div>
                  <p className="text-sm font-bold truncate max-w-[200px]">{user.displayName || user.email}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active Member</p>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <button onClick={() => navigate('/orders')} className="bg-gray-50 border border-gray-200 p-4 rounded-3xl hover:bg-gray-100 transition-all font-bold text-sm">My Orders</button>
                <button onClick={logout} className="bg-white border border-gray-200 p-4 rounded-3xl hover:bg-gray-50 transition-all font-bold text-sm text-red-500">Sign Out</button>
             </div>
          </div>
        ) : (
          <div className="space-y-6">
            <button 
              onClick={handleLogin}
              className="w-full bg-black text-white py-5 rounded-[24px] font-bold text-lg flex items-center justify-center gap-4 shadow-2xl shadow-black/20 hover:bg-gray-800 transition-all active:scale-95"
            >
              <LogIn size={22} />
              Continue with Google
            </button>
            <div className="flex items-center gap-4 justify-center py-4">
               <div className="h-px bg-gray-100 flex-1" />
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Our Community</span>
               <div className="h-px bg-gray-100 flex-1" />
            </div>
            <div className="grid grid-cols-3 gap-6 opacity-30 grayscale pointer-events-none">
               {[1,2,3].map(i => (
                 <div key={i} className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
                    <img src={`https://images.unsplash.com/photo-${1515562141207 + i}-7a88fb7ce338?auto=format&fit=crop&w=100&q=80`} alt="" />
                 </div>
               ))}
            </div>
            <p className="text-[10px] text-center text-gray-400 leading-relaxed">By continuing, you agree to Luxe's Terms of Service and Privacy Policy. Secure authentication provided by Firebase.</p>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-yellow-500">
           <Sparkles size={16} />
           <span className="text-xs font-bold uppercase tracking-[0.1em]">Luxe Rewards Enabled</span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
