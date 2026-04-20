import React, { useRef } from 'react';
import { ProductCard } from './ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export function RecommendationCarousel({ title, products, isLoading, onProductClick, isUpdated }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="py-12">
        <div className="h-8 w-48 bg-white/5 animate-pulse rounded mb-8" />
        <div className="flex gap-4 overflow-hidden opacity-50">
           {[1, 2, 3, 4].map(i => (
             <div key={i} className="min-w-[280px] h-[400px] bg-white/5 animate-pulse rounded-2xl glass-panel"></div>
           ))}
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) return null;

  return (
    <div className="py-12 relative group/carousel">
      <div className="flex items-end justify-between mb-8 px-1">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <span className="w-2 h-7 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)]"></span>
            {title}
            {isUpdated && (
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 text-[10px] ml-2 animate-bounce">
                ADAPTED
              </Badge>
            )}
          </h2>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-bold opacity-60">Neural Ranking Active</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => scroll('left')}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition-all backdrop-blur-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition-all backdrop-blur-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide no-scrollbar" 
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <AnimatePresence>
          {products.map((prod, idx) => (
            <motion.div 
              key={prod.id} 
              className="min-w-[280px] max-w-[280px] snap-start"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
            >
              <ProductCard 
                product={prod} 
                onClick={onProductClick} 
                explanationCtx={prod.explanation_context}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

import { Badge } from './ui/badge';
