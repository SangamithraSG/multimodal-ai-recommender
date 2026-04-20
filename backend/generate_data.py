import json
import random
import os
import sqlite3
import pandas as pd

# Define categories and templates for product generation
CATEGORIES = {
    "Electronics": {
        "prefixes": ["Pro", "Ultra", "Smart", "Quantum", "Nexus", "Aero", "Hyper"],
        "nouns": ["Smartphone", "Laptop", "Wireless Earbuds", "Smartwatch", "4K Monitor", "Gaming Mouse", "Mechanical Keyboard", "Tablet", "Drone", "VR Headset"],
        "features": ["Noise Cancelling", "120Hz Display", "5G Ready", "Water Resistant", "Long Battery Life", "Ray Tracing", "Touchscreen", "Bluetooth 5.3"],
        "colors": ["Midnight Black", "Space Gray", "Silver", "Alpine White", "Ocean Blue"],
        "brand": ["TechNova", "Synapse", "Aura", "Zenith", "Pulse"],
        "price_range": (50.0, 1500.0)
    },
    "Clothing": {
        "prefixes": ["Classic", "Urban", "Vintage", "Modern", "Essential", "Premium", "Casual"],
        "nouns": ["T-Shirt", "Hoodie", "Jeans", "Jacket", "Sneakers", "Sweater", "Chinos", "Dress", "Blazer", "Polos"],
        "features": ["100% Cotton", "Breathable", "Waterproof", "Slim Fit", "Eco-friendly", "Stretchable", "Lightweight"],
        "colors": ["Navy Blue", "Crimson Red", "Olive Green", "Charcoal", "Beige", "Pastel Pink", "Mustard Yellow"],
        "brand": ["Velvet", "Thread & Co", "Urbanite", "Elevate", "Nomad"],
        "price_range": (15.0, 200.0)
    },
    "Furniture": {
        "prefixes": ["Minimalist", "Ergonomic", "Rustic", "Contemporary", "Industrial", "Mid-Century", "Lux"],
        "nouns": ["Sofa", "Coffee Table", "Desk", "Office Chair", "Bookshelf", "Dining Table", "Bed Frame", "Nightstand", "Lounge Chair", "TV Stand"],
        "features": ["Solid Wood", "Genuine Leather", "Memory Foam", "Adjustable Height", "Easy Assembly", "Sturdy Metal Frame", "Tempered Glass"],
        "colors": ["Walnut", "Oak", "Mahogany", "Matte Black", "Cream", "Slate Gray", "Teal"],
        "brand": ["Haven", "Woodworks", "Hearth", "Habitat", "Forma"],
        "price_range": (100.0, 2000.0)
    }
}

# Modern image placeholders based on keywords
def get_image_url(category, noun):
    keyword = f"{category},{noun}".replace(" ", "").lower()
    # Unique ID per product for deterministic variety
    rand_id = random.randint(1, 1000)
    return f"https://loremflickr.com/400/400/{keyword}?lock={rand_id}"

def generate_product(pid: int):
    category = random.choice(list(CATEGORIES.keys()))
    cat_data = CATEGORIES[category]
    
    brand = random.choice(cat_data["brand"])
    prefix = random.choice(cat_data["prefixes"])
    noun = random.choice(cat_data["nouns"])
    color = random.choice(cat_data["colors"])
    
    title = f"{brand} {prefix} {noun} - {color}"
    
    # Generate an engaging description that sentence-transformers will easily embed meaningfully
    features = random.sample(cat_data["features"], 3)
    desc = f"Experience the best with the {brand} {prefix} {noun}. Designed for everyday use with {features[0].lower()}, {features[1].lower()}, and {features[2].lower()}. Available in a stunning {color} finish. Perfect for those who value quality and style in the {category.lower()} domain."
    
    price = round(random.uniform(cat_data["price_range"][0], cat_data["price_range"][1]), 2)
    image_url = get_image_url(category, noun)
    
    return {
        "id": pid,
        "title": title,
        "description": desc,
        "category": category,
        "price": price,
        "brand": brand,
        "color": color,
        "features": features,
        "image_url": image_url,
        "views": random.randint(0, 1000),      # For popularity baseline
        "purchases": random.randint(0, 200)   # For popularity baseline
    }

def main():
    os.makedirs('data', exist_ok=True)
    os.makedirs('models/saved', exist_ok=True)
    
    print("Generating mock products...")
    num_products = 200
    products = [generate_product(i) for i in range(1, num_products + 1)]
    
    # Save to JSON
    json_path = 'data/products.json'
    with open(json_path, 'w') as f:
        json.dump(products, f, indent=4)
    print(f"Saved {num_products} products to {json_path}")
    
    # Save to SQLite database for the backend
    db_path = 'data/database.sqlite'
    conn = sqlite3.connect(db_path)
    df = pd.DataFrame(products)
    
    # Features is a list, convert to string for SQLite
    df['features'] = df['features'].apply(json.dumps)
    
    # Create products table
    df.to_sql('products', conn, if_exists='replace', index=False)
    
    # Create sessions/interactions table schema
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            product_id INTEGER,
            event_type TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()
    
    print(f"Saved to SQLite database at {db_path}")

if __name__ == "__main__":
    main()
