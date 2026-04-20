import React, { useState, useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { RecommendationCarousel } from '../components/RecommendationCarousel';
import { Badge } from '../components/ui/badge';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Zap, Eye } from 'lucide-react';

const API = 'http://localhost:8000';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Furniture'];

export function LandingPage({ onProductClick, sessionId, interactionCount }) {
  const [products, setProducts] = useState([]);
  const [hybridRecs, setHybridRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isUpdating, setIsUpdating] = useState(false);
  
  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (interactionCount > 0) {
      setIsUpdating(true);
      fetchHybridRecs().finally(() => {
        setTimeout(() => setIsUpdating(false), 800);
      });
    } else {
      fetchHybridRecs();
    }
  }, [interactionCount, sessionId]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API}/products?limit=200`);
      const data = await res.json();
      setProducts(data);
      setLoading(false);
    } catch (e) {
      console.error('Failed to fetch products', e);
      setLoading(false);
    }
  };

  const fetchHybridRecs = async () => {
    try {
      const res = await fetch(`${API}/recommend/hybrid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, limit: 10 })
      });
      const data = await res.json();
      setHybridRecs(data);
    } catch (e) {
      console.error('Failed to fetch recommendations', e);
    }
  };

  const filtered = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const trending = [...products].sort((a, b) => b.views - a.views).slice(0, 8);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 px-6 border-b border-white/5">
        {/* Dynamic Background Elements */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.2, 0.3, 0.2]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" 
        />
        
        {/* Signal Lines Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

        <motion.div
          className="max-w-4xl mx-auto text-center relative z-10"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { 
              opacity: 1, 
              y: 0,
              transition: { 
                duration: 0.8,
                staggerChildren: 0.2 
              }
            }
          }}
        >
          <motion.div variants={{ hidden: { opacity: 0, scale: 0.8 }, visible: { opacity: 1, scale: 1 } }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm mb-8 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-yellow-400 group-hover:animate-spin" />
              <span className="text-gray-300 font-medium">Next-Gen Multi-Modal Recommendation Engine</span>
            </div>
          </motion.div>

          <motion.h1 
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            className="text-6xl md:text-8xl font-black mb-8 bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent leading-[1.1] tracking-tight"
          >
            Intelligent Shop.<br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text">Neural Driven.</span>
          </motion.h1>

          <motion.p 
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            className="text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed font-light"
          >
            Experience a shop that learns from you. We fuse <span className="text-blue-400 font-medium">Visual AI</span>, <span className="text-purple-400 font-medium">Semantic Understanding</span>, and <span className="text-emerald-400 font-medium">Reinforcement Learning</span> to curate your perfect collection.
          </motion.p>
          
          <motion.div 
            variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
            className="flex flex-wrap gap-4 justify-center"
          >
            {[
              { label: 'Visual Match', icon: Eye, color: 'blue' },
              { label: 'Semantic Context', icon: Zap, color: 'purple' },
              { label: 'Predictive GRU', icon: TrendingUp, color: 'emerald' }
            ].map((tag) => (
              <div key={tag.label} className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-${tag.color}-500/10 border border-${tag.color}-500/20 text-${tag.color}-300 text-xs font-bold uppercase tracking-widest shadow-lg shadow-black/20`}>
                <tag.icon className="w-4 h-4" /> {tag.label}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-6">
        {/* Hybrid Recommendations */}
          <div className="relative">
             <AnimatePresence>
               {isUpdating && (
                 <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="absolute inset-0 z-20 bg-black/20 backdrop-blur-[2px] flex items-center justify-center rounded-3xl"
                 >
                   <div className="flex flex-col items-center gap-2">
                     <Sparkles className="w-8 h-8 text-blue-400 animate-spin" />
                     <span className="text-[10px] font-bold tracking-[0.3em] text-blue-300 uppercase">Neural Re-Ranking</span>
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>
             
             <RecommendationCarousel
               title="Recommended For You"
               products={hybridRecs}
               isLoading={hybridRecs.length === 0 && loading}
               onProductClick={onProductClick}
               isUpdated={interactionCount > 0}
             />
          </div>

        {/* Trending Section */}
        <RecommendationCarousel
          title="Trending Now"
          products={trending}
          isLoading={loading}
          onProductClick={onProductClick}
        />

        {/* Category Chips */}
        <div className="flex gap-3 mt-10 mb-8 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                selectedCategory === cat
                  ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                  : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <section className="pb-20">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <span className="w-2 h-6 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]"></span>
            All Products
            <Badge variant="secondary" className="bg-white/10 text-gray-300 border-white/5">
              {filtered.length} items
            </Badge>
          </h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="h-[380px] bg-white/5 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.05 } }
              }}
            >
              {filtered.slice(0, 20).map(prod => (
                <motion.div
                  key={prod.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                >
                  <ProductCard product={prod} onClick={onProductClick} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </div>
    </div>
  );
}
