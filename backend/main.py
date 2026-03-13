from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional
import uvicorn
import os
import logging
import aiofiles
from datetime import datetime
from services.lbp_service import LBPService
from services.pca_service import PCAService
from services.svm_service import SVMService
from utils.image_processor import ImageProcessor
from models.pipeline_models import PipelineConfig, PredictionResult

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Ensure uploads directory exists
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="Writer Identification API",
    description="ML-powered writer identification using LBP, PCA, and SVM",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

lbp_service = LBPService()
pca_service = PCAService()
svm_service = SVMService()
image_processor = ImageProcessor()

@app.get("/")
async def root():
    return {"message": "Writer Identification API is running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    print(f'Received file: {file.filename}')
    logger.info(f"=== FILE UPLOAD RECEIVED ===")
    logger.info(f"File: {file.filename}")
    logger.info(f"Content-Type: {file.content_type}")
    
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Save uploaded file temporarily
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        logger.info(f"Saving upload file to: {file_path}")
        
        # Save file to disk
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            logger.info(f"Read {len(content)} bytes from upload file")
            await f.write(content)
        
        logger.info(f"Upload file successfully saved to: {file_path}")
        
        # Verify file exists and has content
        if os.path.exists(file_path):
            file_size = os.path.getsize(file_path)
            logger.info(f"Verified upload file exists with size: {file_size} bytes")
        else:
            logger.error("Upload file was not saved successfully")
            raise HTTPException(status_code=500, detail="File save failed")
        
        # Read file for processing
        with open(file_path, 'rb') as f:
            image_data = f.read()
        
        processed_image = image_processor.preprocess_image(image_data)
        
        # Clean up temporary file
        try:
            os.remove(file_path)
            logger.info(f"Upload temporary file removed: {file_path}")
        except:
            pass
        
        return {"message": "Image uploaded successfully", "shape": processed_image.shape}
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}", exc_info=True)
        # Clean up temporary file on error
        try:
            if 'file_path' in locals():
                os.remove(file_path)
        except:
            pass
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.post("/extract-features")
async def extract_features(
    file: UploadFile = File(...),
    radius: int = 1,
    n_points: int = 8,
    use_pca: bool = False,
    n_components: Optional[int] = None
):
    try:
        image_data = await file.read()
        processed_image = image_processor.preprocess_image(image_data)
        
        # Extract LBP features
        lbp_features = lbp_service.extract_lbp_features(
            processed_image, radius=radius, n_points=n_points
        )
        
        # Apply PCA if requested
        if use_pca:
            if n_components is None:
                n_components = min(50, len(lbp_features))
            reduced_features = pca_service.reduce_dimensions(lbp_features, n_components)
            features = reduced_features.tolist()
        else:
            features = lbp_features.tolist()
        
        return {
            "features": features,
            "feature_length": len(features),
            "lbp_params": {"radius": radius, "n_points": n_points},
            "pca_used": use_pca,
            "pca_components": n_components if use_pca else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error extracting features: {str(e)}")

@app.post("/predict")
async def predict_writer(
    file: UploadFile = File(...),
    radius: int = 1,
    n_points: int = 8,
    use_pca: bool = False,
    n_components: Optional[int] = None
):
    print(f'Received file: {file.filename}')
    logger.info(f"=== PREDICTION REQUEST RECEIVED ===")
    logger.info(f"File object: {file}")
    logger.info(f"File filename: {file.filename}")
    logger.info(f"File content_type: {file.content_type}")
    logger.info(f"File size: {file.size if hasattr(file, 'size') else 'Unknown'}")
    logger.info(f"Parameters: radius={radius}, n_points={n_points}, use_pca={use_pca}, n_components={n_components}")
    
    try:
        # Check if file is actually provided
        if not file.filename:
            logger.error("No filename provided")
            raise HTTPException(status_code=400, detail="No file provided")
        
        # Save uploaded file temporarily
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        logger.info(f"Attempting to save file to: {file_path}")
        
        # Save file to disk
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            logger.info(f"Read {len(content)} bytes from file")
            await f.write(content)
        
        logger.info(f"File successfully saved to: {file_path}")
        
        # Verify file exists and has content
        if os.path.exists(file_path):
            file_size = os.path.getsize(file_path)
            logger.info(f"Verified file exists with size: {file_size} bytes")
        else:
            logger.error("File was not saved successfully")
            raise HTTPException(status_code=500, detail="File save failed")
        
        # Read file for processing
        with open(file_path, 'rb') as f:
            image_data = f.read()
        
        logger.info("Starting image preprocessing...")
        processed_image = image_processor.preprocess_image(image_data)
        logger.info(f"Image preprocessed successfully, shape: {processed_image.shape}")
        
        # Extract LBP features
        logger.info("Extracting LBP features...")
        lbp_features = lbp_service.extract_lbp_features(
            processed_image, radius=radius, n_points=n_points
        )
        logger.info(f"LBP features extracted, length: {len(lbp_features)}")
        
        # Apply PCA if requested
        if use_pca:
            if n_components is None:
                n_components = min(50, len(lbp_features))
            logger.info(f"Applying PCA with {n_components} components...")
            features = pca_service.reduce_dimensions(lbp_features, n_components)
        else:
            features = lbp_features
        
        # Make prediction
        logger.info("Making prediction...")
        prediction = svm_service.predict(features.reshape(1, -1))
        confidence = svm_service.get_confidence(features.reshape(1, -1))
        logger.info(f"Prediction completed: writer_id={prediction[0]}, confidence={confidence[0]}")
        
        # Clean up temporary file
        try:
            os.remove(file_path)
            logger.info(f"Temporary file removed: {file_path}")
        except:
            pass
        
        return PredictionResult(
            writer_id=int(prediction[0]),
            confidence=float(confidence[0]),
            lbp_params={"radius": radius, "n_points": n_points},
            pca_used=use_pca,
            pca_components=n_components if use_pca else None
        ).dict()
        
    except Exception as e:
        logger.error(f"Error in prediction: {str(e)}", exc_info=True)
        # Clean up temporary file on error
        try:
            if 'file_path' in locals():
                os.remove(file_path)
        except:
            pass
        raise HTTPException(status_code=500, detail=f"Error making prediction: {str(e)}")

@app.post("/research-mode")
async def research_mode_analysis(
    files: List[UploadFile] = File(...),
    radius_values: List[int] = [1, 2, 3],
    n_points_values: List[int] = [8, 16, 24],
    use_pca: bool = True,
    n_components: int = 50
):
    logger.info(f"=== RESEARCH MODE ANALYSIS RECEIVED ===")
    logger.info(f"Number of files: {len(files)}")
    logger.info(f"Files: {[file.filename for file in files]}")
    logger.info(f"Parameters: radius_values={radius_values}, n_points_values={n_points_values}, use_pca={use_pca}, n_components={n_components}")
    
    try:
        results = []
        saved_files = []
        
        # Save all files first
        for i, file in enumerate(files):
            logger.info(f"Processing file {i+1}/{len(files)}: {file.filename}")
            
            if not file.filename:
                logger.error(f"File {i+1} has no filename")
                continue
            
            # Save uploaded file temporarily
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"{timestamp}_{file.filename}"
            file_path = os.path.join(UPLOAD_DIR, filename)
            
            logger.info(f"Attempting to save file {i+1} to: {file_path}")
            
            # Save file to disk
            async with aiofiles.open(file_path, 'wb') as f:
                content = await file.read()
                logger.info(f"Read {len(content)} bytes from file {i+1}")
                await f.write(content)
            
            logger.info(f"File {i+1} successfully saved to: {file_path}")
            
            # Verify file exists and has content
            if os.path.exists(file_path):
                file_size = os.path.getsize(file_path)
                logger.info(f"Verified file {i+1} exists with size: {file_size} bytes")
                saved_files.append(file_path)
            else:
                logger.error(f"File {i+1} was not saved successfully")
                continue
        
        logger.info(f"All files saved. Starting analysis on {len(saved_files)} files...")
        
        for radius in radius_values:
            for n_points in n_points_values:
                accuracies = []
                
                for file_path in saved_files:
                    logger.info(f"Processing file: {file_path} with radius={radius}, n_points={n_points}")
                    
                    # Read file for processing
                    with open(file_path, 'rb') as f:
                        image_data = f.read()
                    
                    processed_image = image_processor.preprocess_image(image_data)
                    logger.info(f"Image preprocessed successfully, shape: {processed_image.shape}")
                    
                    # Extract LBP features
                    lbp_features = lbp_service.extract_lbp_features(
                        processed_image, radius=radius, n_points=n_points
                    )
                    logger.info(f"LBP features extracted, length: {len(lbp_features)}")
                    
                    # Apply PCA if requested
                    if use_pca:
                        features = pca_service.reduce_dimensions(lbp_features, n_components)
                    else:
                        features = lbp_features
                    
                    # Get prediction confidence as proxy for accuracy
                    confidence = svm_service.get_confidence(features.reshape(1, -1))
                    accuracies.append(float(confidence[0]))
                
                avg_accuracy = sum(accuracies) / len(accuracies)
                logger.info(f"Completed analysis for radius={radius}, n_points={n_points}, accuracy={avg_accuracy:.4f}")
                
                results.append({
                    "radius": radius,
                    "n_points": n_points,
                    "accuracy": avg_accuracy,
                    "pca_used": use_pca,
                    "pca_components": n_components if use_pca else None
                })
        
        # Clean up temporary files
        for file_path in saved_files:
            try:
                os.remove(file_path)
                logger.info(f"Temporary file removed: {file_path}")
            except:
                pass
        
        logger.info(f"Research mode analysis completed. Results: {len(results)} parameter combinations")
        return {"results": results}
        
    except Exception as e:
        logger.error(f"Error in research mode: {str(e)}", exc_info=True)
        # Clean up temporary files on error
        for file_path in saved_files:
            try:
                os.remove(file_path)
            except:
                pass
        raise HTTPException(status_code=500, detail=f"Error in research mode: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "services": "operational"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
