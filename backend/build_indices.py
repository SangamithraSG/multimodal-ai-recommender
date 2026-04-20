import json
import os
import faiss
import numpy as np
import httpx
from PIL import Image
from io import BytesIO
from models_engine import ImageEmbedder, TextEmbedder

# Force CPU inference for FAISS for broad compatibility in demos
IMAGE_DIM = 512
TEXT_DIM = 384

def download_image(url: str):
    try:
        response = httpx.get(url, timeout=5.0)
        response.raise_for_status()
        img = Image.open(BytesIO(response.content)).convert("RGB")
        return img
    except Exception as e:
        print(f"Failed to download {url}: {e}")
        return None

def generate_synthetic_image_embedding(prod, dim=IMAGE_DIM):
    """Generate a deterministic synthetic image embedding based on product attributes.
    Products in the same category will have similar embeddings, creating
    meaningful visual similarity clusters for demo purposes."""
    # Category base vector
    cat_seed = sum(ord(c) for c in prod['category'])
    rng_cat = np.random.RandomState(cat_seed)
    cat_vec = rng_cat.randn(dim).astype(np.float32)
    
    # Color variation
    color_seed = sum(ord(c) for c in prod.get('color', 'default'))
    rng_color = np.random.RandomState(color_seed)
    color_vec = rng_color.randn(dim).astype(np.float32) * 0.3
    
    # Small unique noise per product
    rng_id = np.random.RandomState(prod['id'])
    noise = rng_id.randn(dim).astype(np.float32) * 0.15
    
    vec = cat_vec + color_vec + noise
    return vec

def main():
    print("Initializing text embedding model (Sentence-BERT)...")
    txt_embedder = TextEmbedder()
    
    # Load products
    with open('data/products.json', 'r') as f:
        products = json.load(f)
        
    print(f"Loaded {len(products)} products. Processing embeddings...")
    
    # Initialize FAISS and data maps
    image_index = faiss.IndexFlatL2(IMAGE_DIM)
    text_index = faiss.IndexFlatL2(TEXT_DIM)
    id_map = []  # Maps FAISS index pos to product_id
    
    image_embeddings = []
    text_embeddings = []
    
    for i, prod in enumerate(products):
        print(f"Processing ({i+1}/{len(products)}): {prod['title']}")
        
        # 1. Text Embedding (real semantic embedding via Sentence-BERT)
        text_payload = f"{prod['title']}. {prod['description']} Category: {prod['category']}. Features: {', '.join(prod['features'])}"
        t_emb = txt_embedder.get_embedding(text_payload)
        text_embeddings.append(t_emb)
        
        # 2. Image Embedding (synthetic but category-clustered for meaningful similarity)
        i_emb = generate_synthetic_image_embedding(prod)
        image_embeddings.append(i_emb)
        id_map.append(prod['id'])
        
    # Convert and Add to FAISS
    image_matrix = np.vstack(image_embeddings).astype(np.float32)
    text_matrix = np.vstack(text_embeddings).astype(np.float32)
    
    faiss.normalize_L2(image_matrix)
    faiss.normalize_L2(text_matrix)
    
    image_index.add(image_matrix)
    text_index.add(text_matrix)
    
    # Save Indices and Map
    os.makedirs('models/saved', exist_ok=True)
    faiss.write_index(image_index, 'models/saved/image_faiss.index')
    faiss.write_index(text_index, 'models/saved/text_faiss.index')
    
    with open('models/saved/id_map.json', 'w') as f:
        json.dump(id_map, f)
        
    print("Successfully built and saved FAISS indices.")

if __name__ == '__main__':
    # Ensure working directory is same as file
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    main()
