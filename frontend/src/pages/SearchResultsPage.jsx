import React, { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { motion } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';

const API = 'http://localhost:8000';

export function SearchResultsPage({ query, onProductClick }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    fetch(`${API}/search?q=${encodeURIComponent(query)}&limit=16`)
      .then(r => r.json())
      .then(data => {
        setResults(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query]);

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-6 pt-10 pb-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
            <Search className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Semantic Search Results</h1>
            <p className="text-gray-400 text-sm flex items-center gap-1 mt-0.5">
              <Sparkles className="w-3 h-3 text-yellow-400" />
              Powered by Sentence-BERT + FAISS Vector Search
            </p>
          </div>
        </div>
        <p className="text-gray-400 mt-4">
          Showing results for: <span className="text-white font-medium">"{query}"</span>
        </p>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="h-[380px] bg-white/5 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-24 text-gray-500">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl">No results found for "{query}"</p>
          <p className="text-sm mt-2">Try a different query like "comfortable office chair" or "wireless headphones"</p>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
        >
          {results.map((prod, i) => (
            <motion.div
              key={prod.id}
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            >
              <ProductCard product={prod} onClick={onProductClick} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
