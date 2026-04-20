# models_engine.py (LIGHTWEIGHT VERSION - no torch/faiss)

import numpy as np

# --------------------------
# 1. Image Embedder (Dummy)
# --------------------------
class ImageEmbedder:
    def __init__(self):
        pass

    def get_embedding(self, pil_image):
        # Return a stable pseudo-embedding based on image size
        if pil_image is None:
            return np.random.rand(16)
        w, h = pil_image.size
        rng = np.random.default_rng(seed=w * 1000 + h)
        return rng.random(16)


# --------------------------
# 2. Text Embedder (Lightweight)
# --------------------------
class TextEmbedder:
    def __init__(self):
        pass

    def get_embedding(self, text: str):
        # Simple deterministic embedding based on text
        if not text:
            return np.zeros(16)
        vec = np.zeros(16)
        for i, ch in enumerate(text.lower()):
            vec[i % 16] += (ord(ch) % 97) / 100.0
        # normalize
        norm = np.linalg.norm(vec) + 1e-8
        return vec / norm


# --------------------------
# 3. Session Recommender (Simple)
# --------------------------
class SessionGRU:
    # Dummy replacement (no torch)
    def __init__(self, item_count, embedding_dim=64, hidden_dim=64):
        self.item_count = item_count

    def forward(self, x):
        # Return random scores for demo
        return np.random.rand(self.item_count + 1)


# --------------------------
# 4. Contextual Bandit (Thompson Sampling - simplified)
# --------------------------
class RLBanditEngine:
    def __init__(self):
        self.weights = {
            "image": 0.33,
            "text": 0.33,
            "session": 0.34
        }

    def get_weights(self):
        return list(self.weights.values())

    def update(self, arm_index: int, reward: int):
        keys = ["image", "text", "session"]
        key = keys[arm_index]

        if reward == 1:
            self.weights[key] += 0.05
        else:
            self.weights[key] -= 0.02

        # normalize
        total = sum(self.weights.values())
        for k in self.weights:
            self.weights[k] = max(self.weights[k], 0.01)
        total = sum(self.weights.values())
        for k in self.weights:
            self.weights[k] /= total