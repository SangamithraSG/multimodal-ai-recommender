import os
import json
#import faiss
import numpy as np
from models_engine import ImageEmbedder, TextEmbedder, RLBanditEngine
from pydantic import BaseModel
from typing import List, Dict

class RecommenderSystem:
    def __init__(self):
        self.image_index = None
        self.text_index = None
        self.id_map = []
        self.rl_engine = RLBanditEngine()
        
        # We will lazy-load the embedders so startup is fast if indices are prebuilt
        self._image_embedder = None
        self._text_embedder = None
        self.loaded = False

    def load_indices(self):
        if self.loaded: return
        try:
            base = os.path.dirname(os.path.abspath(__file__))
            self.image_index = faiss.read_index(os.path.join(base, 'models', 'saved', 'image_faiss.index'))
            self.text_index = faiss.read_index(os.path.join(base, 'models', 'saved', 'text_faiss.index'))
            with open(os.path.join(base, 'models', 'saved', 'id_map.json'), 'r') as f:
                self.id_map = json.load(f)
            self.loaded = True
            print("Loaded FAISS indices and ID map successfully.")
        except Exception as e:
            print(f"Indices not found. Please run build_indices.py first. Error: {e}")

    @property
    def image_embedder(self):
        if self._image_embedder is None:
            self._image_embedder = ImageEmbedder()
        return self._image_embedder

    @property
    def text_embedder(self):
        if self._text_embedder is None:
            self._text_embedder = TextEmbedder()
        return self._text_embedder

    def search_image_by_id(self, target_pid: int, k: int = 5):
        self.load_indices()
        if target_pid not in self.id_map: return []
        idx = self.id_map.index(target_pid)
        
        # Reconstruct vector from index and search
        target_vec = np.zeros((1, self.image_index.d), dtype=np.float32)
        self.image_index.reconstruct(idx, target_vec[0])
        
        distances, indices = self.image_index.search(target_vec, k + 1)
        # Filter out the target itself
        results = []
        for i, dist in zip(indices[0], distances[0]):
            if self.id_map[i] != target_pid:
                results.append((self.id_map[i], float(dist)))
        return results[:k]

    def search_text_by_query(self, query: str, k: int = 5):
        self.load_indices()
        emb = self.text_embedder.get_embedding(query).astype(np.float32)
        emb = np.expand_dims(emb, 0)
        faiss.normalize_L2(emb)
        distances, indices = self.text_index.search(emb, k)
        
        results = []
        for i, dist in zip(indices[0], distances[0]):
            results.append((self.id_map[i], float(dist)))
        return results

    def _get_distance_score(self, target_pid: int, other_pid: int, index) -> float:
        try:
            self.load_indices()
            id_1 = self.id_map.index(target_pid)
            id_2 = self.id_map.index(other_pid)
            v1 = np.zeros(index.d, dtype=np.float32)
            v2 = np.zeros(index.d, dtype=np.float32)
            index.reconstruct(id_1, v1)
            index.reconstruct(id_2, v2)
            # L2 distance. Lower is better, but since vectors are unit L2 normalized, 
            # distance is between 0 and 4. A similarity score could be 1 - dist/4
            dist = np.linalg.norm(v1 - v2)**2
            return max(0.0, 1.0 - (dist / 4.0)) # 1 == identical
        except:
            return 0.0

    def recommend_hybrid(self, session_history: List[Dict], all_products: List[Dict], k: int = 10, current_product_id: int=None):
        self.load_indices()
        
        # 1. Get RL Weights
        weights = self.rl_engine.get_weights()
        w_img, w_txt, w_ses = weights[0], weights[1], weights[2]
        
        results = []
        for prod in all_products:
            if prod['id'] == current_product_id: continue
            if any(hist['product_id'] == prod['id'] for hist in session_history): continue # exclude already viewed
            
            # Scores initialization
            s_img = 0.0
            s_txt = 0.0
            s_ses = 0.0
            
            # Base Image & Text similarities if we are viewing a product
            if current_product_id:
                s_img = self._get_distance_score(current_product_id, prod['id'], self.image_index)
                s_txt = self._get_distance_score(current_product_id, prod['id'], self.text_index)
            
            # Session scoring (A dummy heuristic if we lack pre-trained GRU): 
            # E.g., if category matches recent history
            recent_categories = [p['category'] for p in all_products if any(h['product_id'] == p['id'] for h in session_history)]
            if recent_categories and prod['category'] in recent_categories:
                s_ses = 0.8
            else:
                s_ses = 0.2
            
            # Overall utility
            hybrid_score = (w_img * s_img) + (w_txt * s_txt) + (w_ses * s_ses)
            
            # Explanation Context
            dominant = "Image"
            max_comp = w_img * s_img
            if w_txt * s_txt > max_comp:
                dominant = "Text"
                max_comp = w_txt * s_txt
            if w_ses * s_ses > max_comp:
                dominant = "Session"
            
            reason = ""
            if dominant == "Image": reason = "Because it intuitively looks like items you are browsing."
            elif dominant == "Text": reason = "Because logically, it matches your interests."
            else: reason = "Because others frequently interacted with this in similar sessions."
            
            exp_ctx = {
                "hybrid_score": hybrid_score,
                "image_weight": w_img,
                "text_weight": w_txt,
                "session_weight": w_ses,
                "popularity_weight": 0.0,
                "dominant_signal": dominant,
                "explanation": reason
            }
            results.append((hybrid_score, prod['id'], exp_ctx))
            
        results.sort(key=lambda x: x[0], reverse=True)
        return results[:k]

recommender = RecommenderSystem()
