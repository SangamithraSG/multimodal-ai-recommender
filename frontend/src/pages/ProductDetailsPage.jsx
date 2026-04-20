import React, { useState, useEffect } from 'react';
import { RecommendationCarousel } from '../components/RecommendationCarousel';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Eye, Image, Type, Brain, ChevronDown, ChevronUp, Info, Target } from 'lucide-react';

const API = 'http://localhost:8000';

export function ProductDetailsPage({ product, onProductClick, sessionId, logEvent, interactionCount }) {
  const [imageRecs, setImageRecs] = useState([]);
  const [textRecs, setTextRecs] = useState([]);
  const [hybridRecs, setHybridRecs] = useState([]);
  const [showExplain, setShowExplain] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!product) return;
    fetchRecommendations();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, interactionCount]);

  const fetchRecommendations = async () => {
    // Fetch hybrid recommendations with the current product context
    try {
      const res = await fetch(`${API}/recommend/hybrid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          limit: 8,
          current_product_id: product.id
        })
      });
      const data = await res.json();
      setHybridRecs(data);

      // Partition by dominant signal for separate carousels
      setImageRecs(data.filter(d => d.explanation_context?.dominant_signal === 'Image'));
      setTextRecs(data.filter(d => d.explanation_context?.dominant_signal === 'Text'));
    } catch (e) {
      console.error('Rec fetch failed', e);
    }
  };

  const handleAddToCart = () => {
    logEvent(product.id, 'add_to_cart');
  };

  const handleLike = () => {
    setLiked(!liked);
    logEvent(product.id, 'click');
  };

  if (!product) return null;

  return (
    <div className="min-h-screen">
      {/* Product Hero */}
      <div className="max-w-7xl mx-auto px-6 pt-10">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Image */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-purple-600/10 rounded-2xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity" />
            <motion.div
              className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-black/40"
              layoutId={`product-image-${product.id}`}
            >
              <img
                src={product.image_url}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <Badge className="bg-white/10 text-gray-300 border-white/5">{product.category}</Badge>
              <Badge variant="outline" className="text-gray-400 border-white/10">{product.brand}</Badge>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{product.title}</h1>
            <p className="text-gray-400 text-lg leading-relaxed mb-6">{product.description}</p>

            <div className="flex items-center gap-4 mb-4">
              <span className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">
                ${product.price}
              </span>
              <span className="text-sm text-gray-500 flex items-center gap-1"><Eye className="w-4 h-4" />{product.views} views</span>
            </div>

            {/* Feature chips */}
            <div className="flex flex-wrap gap-2 mb-8">
              {product.features?.map((f, i) => (
                <span key={i} className="px-3 py-1.5 text-xs rounded-full bg-white/5 border border-white/10 text-gray-300">
                  {f}
                </span>
              ))}
              <span className="px-3 py-1.5 text-xs rounded-full bg-white/5 border border-white/10 text-gray-300">
                {product.color}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <Button onClick={handleAddToCart} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-full py-6 text-lg font-semibold shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                <ShoppingCart className="w-5 h-5 mr-2" /> Add to Cart
              </Button>
              <Button variant="outline" size="icon" onClick={handleLike} className={`rounded-full w-14 h-14 border-white/10 ${liked ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'text-gray-400 hover:bg-white/5'}`}>
                <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Explainability Panel */}
      <div className="max-w-7xl mx-auto px-6 mt-12">
        <Card className="overflow-hidden border-white/10">
          <button
            onClick={() => setShowExplain(!showExplain)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-yellow-500/20 to-orange-500/20 flex items-center justify-center border border-yellow-500/20">
                <Brain className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">AI Explainability Panel</h3>
                <p className="text-sm text-gray-400">Understand why each product was recommended</p>
              </div>
            </div>
            {showExplain ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          <AnimatePresence>
            {showExplain && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <CardContent className="pt-0 pb-6">
                  {/* Global Model Weights Gauges */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-2">
                    {[
                      { 
                        id: 'image',
                        label: 'Visual Similarity', 
                        icon: Image, 
                        color: 'blue', 
                        weight: hybridRecs[0]?.explanation_context?.image_weight || 0.33,
                        description: 'CNN (ResNet18) feature extraction mapped into FAISS vector space.',
                        tooltip: 'ResNet converts pixels into mathematical vectors. FAISS then finds items with the closest vector distance.'
                      },
                      { 
                        id: 'text',
                        label: 'Semantic Match', 
                        icon: Type, 
                        color: 'purple', 
                        weight: hybridRecs[0]?.explanation_context?.text_weight || 0.33,
                        description: 'Sentence-BERT transforms text to high-dimensional semantic embeddings.',
                        tooltip: 'Sentence-Transformer (SBERT) understands meaning beyond keywords, capturing the intent of product descriptions.'
                      },
                      { 
                        id: 'session',
                        label: 'Session Model', 
                        icon: Brain, 
                        color: 'emerald', 
                        weight: hybridRecs[0]?.explanation_context?.session_weight || 0.33,
                        description: 'GRU sequence model predicting intent based on recent browsing history.',
                        tooltip: 'A Gated Recurrent Unit (GRU) neural network tracks your sequential behavior to predict what you might like next.'
                      }
                    ].map((sig) => {
                      const isDominant = hybridRecs[0]?.explanation_context?.dominant_signal?.toLowerCase() === sig.id;
                      const percentage = (sig.weight * 100).toFixed(1);
                      const radius = 36;
                      const circumference = 2 * Math.PI * radius;
                      const offset = circumference - (sig.weight * circumference);

                      return (
                        <div 
                          key={sig.id} 
                          className={`relative p-5 rounded-2xl border transition-all duration-500 overflow-hidden ${
                            isDominant 
                              ? `bg-${sig.color}-500/10 border-${sig.color}-500/30 shadow-[0_0_20px_rgba(var(--${sig.color}-500),0.1)]` 
                              : 'bg-white/5 border-white/10 opacity-80 hover:opacity-100'
                          }`}
                        >
                          {isDominant && (
                            <div className={`absolute top-0 right-0 p-2 bg-${sig.color}-500/20 rounded-bl-xl border-b border-l border-${sig.color}-500/30`}>
                              <Badge className={`bg-${sig.color}-500 text-white animate-pulse text-[10px]`}>DOMINANT SIGNAL</Badge>
                            </div>
                          )}
                          
                          <div className="flex flex-col items-center text-center">
                            {/* Gauge */}
                            <div className="relative w-24 h-24 mb-4">
                              <svg className="w-full h-full transform -rotate-90">
                                <circle
                                  cx="48"
                                  cy="48"
                                  r={radius}
                                  stroke="currentColor"
                                  strokeWidth="6"
                                  fill="transparent"
                                  className="text-white/5"
                                />
                                <motion.circle
                                  cx="48"
                                  cy="48"
                                  r={radius}
                                  stroke="currentColor"
                                  strokeWidth="6"
                                  strokeDasharray={circumference}
                                  initial={{ strokeDashoffset: circumference }}
                                  animate={{ strokeDashoffset: offset }}
                                  transition={{ duration: 1, ease: "easeOut" }}
                                  fill="transparent"
                                  className={`text-${sig.color}-500`}
                                  strokeLinecap="round"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-bold leading-none">{Math.round(percentage)}%</span>
                                <span className="text-[10px] text-gray-400 font-medium">WEIGHT</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 mb-2">
                              <sig.icon className={`w-4 h-4 text-${sig.color}-400`} />
                              <span className={`font-semibold text-${sig.color}-300`}>{sig.label}</span>
                            </div>
                            
                            <p className="text-xs text-gray-400 line-clamp-2 mb-3 px-2">
                              {sig.description}
                            </p>
                            
                            <div className="group relative">
                              <div className="p-1 px-2 rounded-md bg-white/5 border border-white/10 text-[10px] text-gray-500 cursor-help flex items-center gap-1 hover:text-gray-300 transition-colors">
                                <Info className="w-3 h-3" />
                                <span>TECH DEEP-DIVE</span>
                              </div>
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-black/90 border border-white/20 rounded-lg text-[10px] text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                {sig.tooltip}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Individual Recommendations Logic */}
                  <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                        <Target className="w-4 h-4 text-emerald-400" /> 
                        Hybrid Scoring Breakdown
                      </h4>
                      <Badge variant="outline" className="text-[10px] border-white/10">TOP 5 MATCHES</Badge>
                    </div>
                    
                    <div className="space-y-3">
                      {hybridRecs.slice(0, 5).map((rec, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all group"
                        >
                          <div className="relative">
                            <img src={rec.image_url} alt="" className="w-12 h-12 rounded-lg object-cover border border-white/10" />
                            <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-black border border-white/20 flex items-center justify-center text-[10px] font-bold text-gray-400">
                              {i + 1}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <p className="font-medium text-gray-200 truncate text-sm">{rec.title}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-emerald-500">{(rec.score * 100).toFixed(1)}%</span>
                                <div className="w-16 bg-white/5 rounded-full h-1 overflow-hidden">
                                  <div className="bg-emerald-500 h-full" style={{ width: `${rec.score * 100}%` }} />
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-500 text-[11px] italic line-clamp-1">"{rec.explanation_context?.explanation}"</p>
                          </div>
                          
                          <div className="text-right">
                             <Badge className={`text-[10px] px-2 py-0 h-5 leading-none ${
                               rec.explanation_context?.dominant_signal === 'Image' ? 'bg-blue-500/20 text-blue-400 border-blue-500/20' : 
                               rec.explanation_context?.dominant_signal === 'Text' ? 'bg-purple-500/20 text-purple-400 border-purple-500/20' : 
                               'bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                             }`}>
                              {rec.explanation_context?.dominant_signal}
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      {/* Recommendation Carousels */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <RecommendationCarousel
          title="Visually Similar Products"
          products={imageRecs.length > 0 ? imageRecs : hybridRecs.slice(0, 4)}
          isLoading={false}
          onProductClick={onProductClick}
        />
        <RecommendationCarousel
          title="Semantically Related"
          products={textRecs.length > 0 ? textRecs : hybridRecs.slice(4, 8)}
          isLoading={false}
          onProductClick={onProductClick}
        />
        <RecommendationCarousel
          title="Hybrid AI Picks"
          products={hybridRecs}
          isLoading={false}
          onProductClick={onProductClick}
        />
      </div>
    </div>
  );
}
