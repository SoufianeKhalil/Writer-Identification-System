from pydantic import BaseModel
from typing import Optional, Dict, List

class PipelineConfig(BaseModel):
    radius: int = 1
    n_points: int = 8
    use_pca: bool = False
    n_components: Optional[int] = None

class PredictionResult(BaseModel):
    writer_id: int
    confidence: float
    lbp_params: Dict[str, int]
    pca_used: bool
    pca_components: Optional[int]

class FeatureExtractionResult(BaseModel):
    features: List[float]
    feature_length: int
    lbp_params: Dict[str, int]
    pca_used: bool
    pca_components: Optional[int]

class ResearchModeResult(BaseModel):
    radius: int
    n_points: int
    accuracy: float
    pca_used: bool
    pca_components: Optional[int]

class HealthCheck(BaseModel):
    status: str
    services: str
