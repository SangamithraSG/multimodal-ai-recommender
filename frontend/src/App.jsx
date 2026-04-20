import React, { useState, useEffect } from 'react';
import { CheckCircle2, Info, Sparkles, X, LayoutDashboard, Home, Search, ShoppingCart } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { LandingPage } from './pages/LandingPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { Button } from './components/ui/button';

export default function App() {
  const [view, setView] = useState('home'); // 'home', 'product', 'analytics', 'search'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [interactionCount, setInteractionCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  // A consistent mock session ID for this demo
  const [sessionId] = useState(() => Math.random().toString(36).substring(2, 10));

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const addToast = (content, type = 'success') => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, content, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const navigateToProduct = (product) => {
    setSelectedProduct(product);
    setView('product');
    logEvent(product.id, 'view', false); // don't show toast for passive view
  };

  const navHome = () => {
    setSelectedProduct(null);
    setSearchInput('');
    setView('home');
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchInput.trim()) {
      setSearchQuery(searchInput.trim());
      setView('search');
    }
  };

  const logEvent = async (productId, eventType, showToast = true) => {
    try {
      await fetch('http://localhost:8000/session/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          product_id: productId,
          event_type: eventType
        })
      });
      
      setInteractionCount(prev => prev + 1);
      
      if (showToast) {
        if (eventType === 'add_to_cart') {
          addToast("Conversion Successful! RL agent optimizing for this product category.", "success");
        } else if (eventType === 'click') {
          addToast("Signal Received. Re-weighting Visual and Semantic signals for your profile...", "ai");
        }
      }
    } catch (e) { console.error('Failed to log event', e); }
  };

  return (
    <div className="dark min-h-screen bg-background text-foreground flex flex-col font-sans relative overflow-hidden">
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`p-4 rounded-2xl border shadow-2xl flex items-center gap-3 min-w-[300px] pointer-events-auto overflow-hidden relative ${
                toast.type === 'success' 
                  ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200' 
                  : 'bg-blue-950/90 border-blue-500/30 text-blue-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{toast.content}</p>
                {toast.type === 'ai' && <p className="text-[10px] opacity-70">AI Policy adapting in real-time...</p>}
              </div>
              <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="opacity-50 hover:opacity-100 transition-opacity">
                <X className="w-4 h-4" />
              </button>
              {/* Progress Bar */}
              <motion.div 
                className={`absolute bottom-0 left-0 h-0.5 ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4, ease: "linear" }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Premium Navbar */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-white/10 px-6 py-3 flex justify-between items-center bg-black/60">
        <div className="flex items-center gap-2 cursor-pointer" onClick={navHome}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
            <span className="font-bold text-white tracking-widest text-lg">AI</span>
          </div>
          <span className="font-semibold text-xl tracking-wide hidden sm:block">Recommendo.</span>
        </div>

        <div className="flex-1 max-w-md mx-6 relative hidden md:flex items-center">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearch}
            placeholder="Semantic search (e.g. 'comfortable work chair')…"
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center space-x-3">
           <Button variant="ghost" size="icon" onClick={() => setView('analytics')} title="Analytics">
             <LayoutDashboard className="h-5 w-5 text-gray-300" />
           </Button>
           <Button variant="ghost" size="icon" onClick={navHome} title="Home">
             <Home className="h-5 w-5 text-gray-300" />
           </Button>
           <Button variant="ghost" size="icon" title="Cart">
             <ShoppingCart className="h-5 w-5 text-gray-300" />
           </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {view === 'home' && <LandingPage onProductClick={navigateToProduct} sessionId={sessionId} interactionCount={interactionCount} />}
        {view === 'product' && <ProductDetailsPage product={selectedProduct} onProductClick={navigateToProduct} sessionId={sessionId} logEvent={logEvent} interactionCount={interactionCount} />}
        {view === 'analytics' && <AnalyticsDashboard />}
        {view === 'search' && <SearchResultsPage query={searchQuery} onProductClick={navigateToProduct} />}
      </main>
    </div>
  );
}
