from pydantic import BaseModel
from typing import List, Optional

class ProductBase(BaseModel):
    id: int
    title: str
    description: str
    category: str
    price: float
    brand: str
    color: str
    features: List[str]
    image_url: str
    views: int
    purchases: int

class InteractionEvent(BaseModel):
    session_id: str
    product_id: int
    event_type: str # 'view', 'click', 'add_to_cart', 'purchase'
    
class RecommendationConfig(BaseModel):
    session_id: Optional[str] = None
    limit: int = 5
    current_product_id: Optional[int] = None

class ExplanationContext(BaseModel):
    hybrid_score: float
    image_weight: float
    text_weight: float
    session_weight: float
    popularity_weight: float
    dominant_signal: str
    explanation: str

class RecommendedProduct(ProductBase):
    score: float
    explanation_context: Optional[ExplanationContext] = None
