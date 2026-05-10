import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, Truck, ShieldCheck, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  { name: 'Jewelry', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80', count: 120 },
  { name: 'Bags & Wallets', image: 'https://images.unsplash.com/photo-1584917033904-493bbd4bafbe?auto=format&fit=crop&w=400&q=80', count: 85 },
  { name: 'Watches', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=400&q=80', count: 45 },
  { name: 'Eyewear', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80', count: 32 },
];

const Features = () => (
  <section className="py-20 px-4 md:px-8 bg-gray-50 border-y border-gray-100">
    <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
      {[
        { icon: <Truck className="text-blue-500" />, title: 'Fast Delivery', desc: 'Across Pakistan in 2-4 days' },
        { icon: <ShieldCheck className="text-green-500" />, title: 'Secure Payment', desc: '100% encrypted checkout' },
        { icon: <Sparkles className="text-yellow-500" />, title: 'Premium Quality', desc: 'Curated accessory pieces' },
        { icon: <Clock className="text-purple-500" />, title: '24/7 Support', desc: 'WhatsApp & Email assistance' },
      ].map((f, i) => (
        <div key={i} className="flex flex-col items-center text-center p-4">
          <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
            {f.icon}
          </div>
          <h4 className="font-semibold text-sm mb-1">{f.title}</h4>
          <p className="text-xs text-gray-500">{f.desc}</p>
        </div>
      ))}
    </div>
  </section>
);

const Hero = () => (
  <section className="relative overflow-hidden pt-20 pb-32 px-4 md:px-8">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
      <div className="flex-1 space-y-8 text-center md:text-left">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-xs font-semibold tracking-wider text-gray-600"
        >
          <Sparkles size={14} />
          NEW SEASON ARRIVALS
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]"
        >
          Define Your Style <br /> 
          <span className="text-gray-400">With Every Piece.</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-gray-500 max-w-lg mx-auto md:mx-0"
        >
          Discover Pakistan's premier collection of luxury jewelry, handbags, and fashion essentials.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center md:justify-start gap-4"
        >
          <Link to="/shop" className="bg-black text-white px-8 py-4 rounded-full font-semibold flex items-center gap-2 hover:bg-gray-800 transition-all">
            Shop Collection <ArrowRight size={20} />
          </Link>
          <button className="border border-gray-200 px-8 py-4 rounded-full font-semibold hover:bg-gray-50 transition-all">
            Try Virtual Mockup
          </button>
        </motion.div>
      </div>
      <div className="flex-1 relative w-full aspect-square max-w-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 bg-gray-100 rounded-[64px] overflow-hidden"
        >
          <img 
            src="https://images.unsplash.com/photo-1535633302704-b02923cfb862?auto=format&fit=crop&w=800&q=80" 
            className="w-full h-full object-cover mix-blend-multiply opacity-90"
            alt="Fashion"
          />
        </motion.div>
        <div className="absolute -bottom-6 -right-6 p-6 bg-white rounded-3xl shadow-xl border border-gray-100 space-y-2 hidden md:block">
          <div className="flex gap-1">
            {[1,2,3,4,5].map(s => <Sparkles key={s} size={10} className="text-yellow-400 fill-yellow-400" />)}
          </div>
          <p className="text-xs font-bold">\"Best accessories shop!\"</p>
          <p className="text-[10px] text-gray-400">Verified Buyer</p>
        </div>
      </div>
    </div>
  </section>
);

const Home = () => {
  return (
    <div className="space-y-12">
      <Hero />
      
      <section className="px-4 md:px-8 py-10">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">Shop by Category</h2>
              <p className="text-gray-500">Explore our curated collections</p>
            </div>
            <Link to="/shop" className="text-sm font-semibold flex items-center gap-2 hover:underline">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <Link 
                to={`/shop?category=${cat.name}`} 
                key={cat.name}
                className="group relative h-64 overflow-hidden rounded-3xl bg-gray-100"
              >
                <img 
                  src={cat.image} 
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-6 flex flex-col justify-end">
                  <h3 className="text-white font-bold text-lg">{cat.name}</h3>
                  <p className="text-white/70 text-xs">{cat.count} Items</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Features />

      {/* Featured Collection Section */}
      <section className="px-4 md:px-8 py-20">
        <div className="max-w-7xl mx-auto bg-black rounded-[48px] overflow-hidden text-white flex flex-col md:flex-row items-center">
          <div className="p-8 md:p-16 space-y-6 flex-1 text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-bold">The Minimalist Series</h2>
            <p className="text-gray-400 text-lg">Elegance in every detail. Discover our latest minimalist collection for those who appreciate subtle beauty.</p>
            <button className="bg-white text-black px-8 py-4 rounded-full font-bold hover:bg-gray-100 transition-all">
              Discover Now
            </button>
          </div>
          <div className="flex-1 w-full h-[400px] md:h-auto self-stretch">
            <img 
              src="https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80" 
              className="w-full h-full object-cover"
              alt="Minimalist"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
