import React from 'react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function ProductCard({ product, onClick, explanationCtx }) {
  // Glow colors based on dominant signal
  const getGlowColor = () => {
    if (!explanationCtx) return "rgba(255,255,255,0.05)";
    switch (explanationCtx.dominant_signal) {
      case "Image": return "rgba(59,130,246,0.3)"; // Blue
      case "Text": return "rgba(168,85,247,0.3)";  // Purple
      case "Session": return "rgba(16,185,129,0.3)"; // Emerald
      default: return "rgba(255,255,255,0.1)";
    }
  };

  const getBadgeStyles = () => {
    if (!explanationCtx) return "";
    switch (explanationCtx.dominant_signal) {
      case "Image": return "bg-blue-500/10 text-blue-300 border-blue-500/20";
      case "Text": return "bg-purple-500/10 text-purple-300 border-purple-500/20";
      case "Session": return "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
      default: return "";
    }
  };

  const SignalGauge = ({ ctx }) => {
    if (!ctx) return null;
    const total = ctx.image_weight + ctx.text_weight + ctx.session_weight;
    const imgW = (ctx.image_weight / total) * 100;
    const txtW = (ctx.text_weight / total) * 100;
    const sesW = (ctx.session_weight / total) * 100;

    return (
      <div className="mt-2 space-y-1.5">
        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-50 px-0.5">
           <span>Engine Signals</span>
           <span className={`${getBadgeStyles().split(' ')[1]}`}>{ctx.dominant_signal}</span>
        </div>
        <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-white/5 border border-white/5">
          <motion.div 
            initial={{ width: 0 }} 
            animate={{ width: `${imgW}%` }} 
            className="bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
            transition={{ delay: 0.2, duration: 0.8 }}
          />
          <motion.div 
            initial={{ width: 0 }} 
            animate={{ width: `${txtW}%` }} 
            className="bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]" 
            transition={{ delay: 0.3, duration: 0.8 }}
          />
          <motion.div 
            initial={{ width: 0 }} 
            animate={{ width: `${sesW}%` }} 
            className="bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
            transition={{ delay: 0.4, duration: 0.8 }}
          />
        </div>
        <div className="flex gap-2 text-[9px] opacity-40 font-medium pb-1">
          <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Visual</div>
          <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Semantic</div>
          <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Session</div>
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      whileHover={{ 
        scale: 1.03, 
        y: -5,
        boxShadow: `0 0 30px ${getGlowColor()}` 
      }} 
      whileTap={{ scale: 0.98 }}
      className="cursor-pointer h-full"
      onClick={() => onClick(product)}
    >
      <Card className="h-full flex flex-col overflow-hidden border-white/10 group relative bg-black/40 backdrop-blur-sm">
        <div className="relative aspect-square overflow-hidden bg-white/[0.02]">
          <img 
            src={product.image_url} 
            alt={product.title} 
            className="object-cover w-full h-full transition-all duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
          />
          {explanationCtx && (
            <div className="absolute top-2 right-2">
              <Badge className={`backdrop-blur-md border ${getBadgeStyles()} px-2 py-0.5 text-[10px]`}>
                AI {explanationCtx.dominant_signal}
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="flex-1 p-4 pt-5">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-[10px] text-muted-foreground mb-1 uppercase tracking-[0.2em] font-bold opacity-60">{product.brand}</p>
              <h3 className="font-semibold text-sm leading-tight line-clamp-2 text-gray-200 group-hover:text-white transition-colors">{product.title}</h3>
            </div>
            <p className="font-bold text-lg text-white tracking-tight">${product.price}</p>
          </div>
          
          {explanationCtx && (
            <div className={`mt-2 p-3 rounded-xl border backdrop-blur-sm transition-colors duration-500 ${getBadgeStyles().replace('text-', 'text-opacity-90 ')}`}>
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <p className="font-bold text-[11px] uppercase tracking-wider">AI Reasoning</p>
              </div>
              <p className="text-[11px] leading-relaxed opacity-80 italic line-clamp-2 mb-3">"{explanationCtx.explanation}"</p>
              <SignalGauge ctx={explanationCtx} />
            </div>
          )}
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button variant="secondary" className="w-full bg-white/5 hover:bg-white/20 text-white rounded-full border border-white/10 group-hover:border-white/20 transition-all text-xs font-bold uppercase tracking-widest">
            View Details
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

