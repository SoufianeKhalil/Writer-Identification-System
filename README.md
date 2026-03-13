# Writer Identification System

A high-end web application for writer identification based on the IAM Handwriting Database using Local Binary Patterns (LBP), PCA dimensionality reduction, and SVM classification.

## Architecture

- **Backend**: FastAPI (Python) with ML core algorithms
- **Frontend**: React.js with Tailwind CSS, Lucide icons, and Framer Motion
- **ML Pipeline**: LBP Feature Extraction → PCA Reduction → SVM Classification

## Features

- **Research Mode**: Real-time LBP parameter tuning (R & P)
- **Professional Dashboard**: Glassmorphism UI with dark mode
- **Interactive Visualizations**: Accuracy graphs, confusion matrix, parameter impact charts
- **Progress Stepper**: Visual pipeline progression
- **Drag & Drop**: Modern file upload interface

## Project Structure

```
WriterIdentification/
├── backend/
│   ├── models/
│   ├── services/
│   └── utils/
└── frontend/
    ├── components/
    ├── hooks/
    └── pages/
```

## Getting Started

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## ML Pipeline

1. **Upload**: Handwriting image upload
2. **Preprocessing**: Image normalization and enhancement
3. **LBP Extraction**: Feature extraction with configurable parameters
4. **PCA**: Optional dimensionality reduction
5. **SVM Prediction**: Writer classification

## Research Mode

Adjust LBP parameters in real-time:
- **R**: Radius of the sampling circle
- **P**: Number of sampling points

Compare results with/without PCA to optimize accuracy.
