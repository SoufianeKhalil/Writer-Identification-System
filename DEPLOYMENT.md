# Deployment Guide

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Git

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### One-Click Start (Windows)
Run `start.bat` to launch both backend and frontend servers.

## Architecture Overview

### Backend (FastAPI)
- **Port**: 8000
- **Main Components**:
  - `main.py`: FastAPI application and endpoints
  - `services/`: ML core algorithms
    - `lbp_service.py`: Local Binary Pattern extraction
    - `pca_service.py`: Dimensionality reduction
    - `svm_service.py`: SVM classification
  - `utils/image_processor.py`: Image preprocessing
  - `models/pipeline_models.py`: Pydantic models

### Frontend (React)
- **Port**: 3000
- **Main Components**:
  - `pages/Dashboard.js`: Main application interface
  - `pages/ResearchMode.js`: Parameter analysis interface
  - `components/`: Reusable UI components
  - `hooks/`: Custom React hooks for API calls

## API Endpoints

### Core Endpoints
- `POST /upload` - Upload and validate images
- `POST /extract-features` - Extract LBP features
- `POST /predict` - Make writer predictions
- `POST /research-mode` - Analyze parameter combinations
- `GET /health` - Health check

### Request Examples

#### Upload Image
```bash
curl -X POST "http://localhost:8000/upload" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@handwriting_sample.png"
```

#### Predict Writer
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@handwriting_sample.png" \
  -F "radius=1" \
  -F "n_points=8" \
  -F "use_pca=true" \
  -F "n_components=50"
```

## Features

### Main Dashboard
- **File Upload**: Drag & drop interface for handwriting samples
- **Progress Stepper**: Visual pipeline progression
- **Configuration Panel**: LBP and PCA parameter controls
- **Results Panel**: Prediction results with confidence scores

### Research Mode
- **Parameter Analysis**: Test multiple LBP configurations
- **Interactive Charts**: Accuracy visualization with Recharts
- **Comparison Tools**: With/without PCA analysis
- **Export Results**: Download analysis data

### ML Pipeline
1. **Preprocessing**: Image enhancement and normalization
2. **LBP Extraction**: Configurable radius and points parameters
3. **PCA Reduction**: Optional dimensionality reduction
4. **SVM Classification**: Writer identification with confidence scores

## Configuration

### LBP Parameters
- **Radius (R)**: 1-5 (sampling circle radius)
- **Points (P)**: 8, 16, 24 (sampling points on circle)

### PCA Settings
- **Components**: 10-100 (number of dimensions to keep)
- **Usage**: Optional (can be disabled for comparison)

### Model Performance
- **Default Accuracy**: ~94% on IAM dataset
- **Processing Time**: <2 seconds per image
- **Supported Formats**: JPG, PNG, GIF, BMP, TIFF, WebP

## Troubleshooting

### Common Issues

#### Backend Won't Start
```bash
# Check Python version
python --version

# Install dependencies
pip install -r requirements.txt

# Check for missing packages
python -c "import fastapi, uvicorn, cv2, sklearn"
```

#### Frontend Build Errors
```bash
# Clear node modules
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version
npm --version
```

#### API Connection Issues
- Ensure backend is running on port 8000
- Check CORS settings in `main.py`
- Verify firewall isn't blocking connections

### Performance Optimization

#### Backend
- Use GPU acceleration for image processing
- Implement model caching
- Add request rate limiting

#### Frontend
- Implement lazy loading for charts
- Add image compression before upload
- Use React.memo for component optimization

## Development

### Adding New Features
1. Backend: Add new endpoints in `main.py`
2. Frontend: Create components in `components/`
3. Hooks: Add API calls in `hooks/useWriterIdentification.js`

### Testing
```bash
# Backend tests
cd backend
python -m pytest

# Frontend tests
cd frontend
npm test
```

### Production Deployment
- Use Docker containers for consistency
- Configure environment variables
- Set up reverse proxy with Nginx
- Implement SSL/TLS security

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation at `http://localhost:8000/docs`
3. Verify all dependencies are installed correctly
