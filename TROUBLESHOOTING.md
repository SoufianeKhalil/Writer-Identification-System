# Troubleshooting Guide

## Common Issues and Solutions

### 1. Module Not Found Errors

#### Problem: `Module not found: Can't resolve 'lucide-react'`
**Solution:**
```bash
cd frontend
npm install lucide-react@latest
```

#### Problem: `Module not found: Can't resolve 'axios'`
**Solution:**
```bash
cd frontend
npm install axios@latest
```

#### Problem: `Module not found: Can't resolve 'react-hot-toast'`
**Solution:**
```bash
cd frontend
npm install react-hot-toast@latest
```

### 2. Export Not Found Errors

#### Problem: `export not found: Grid3x3`
**Solution:** Already fixed - replaced with `Grid`

#### Problem: `export not found: Award`
**Solution:** Already fixed - replaced with `Trophy`

### 3. Tailwind CSS Issues

#### Problem: `Unknown at rule @tailwind` errors
**Solution:** These are IDE warnings and don't affect runtime. Ensure Tailwind is properly configured:

1. Check `tailwind.config.js` exists
2. Check `postcss.config.js` exists
3. Ensure `index.css` imports Tailwind directives

### 4. Backend Connection Issues

#### Problem: `Network Error` when connecting to backend
**Solution:**
1. Ensure backend is running on port 8000:
```bash
cd backend
python main.py
```

2. Check CORS settings in `backend/main.py`
3. Verify firewall isn't blocking localhost connections

### 5. React Development Server Issues

#### Problem: `npm start` fails with compilation errors
**Solution:**
1. Clear node_modules and reinstall:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

2. Check for syntax errors in components
3. Verify all imports are correct

### 6. Missing Dependencies

#### Problem: Various import errors
**Solution:** Install all dependencies:
```bash
cd frontend
npm install
```

Or install specific missing packages:
```bash
npm install react@18.2.0 react-dom@18.2.0
npm install react-router-dom@6.8.1
npm install axios@1.3.4
npm install framer-motion@10.12.4
npm install lucide-react@0.263.1
npm install recharts@2.6.2
npm install tailwindcss@3.3.0
npm install autoprefixer@10.4.14
npm install postcss@8.4.21
npm install @tailwindcss/forms@0.5.3
npm install react-dropzone@14.2.3
npm install react-hot-toast@2.4.0
npm install clsx@1.2.1
```

## Quick Start Checklist

### Backend Setup
- [ ] Python 3.8+ installed
- [ ] Navigate to `backend` directory
- [ ] Install dependencies: `pip install -r requirements.txt`
- [ ] Start server: `python main.py`
- [ ] Verify running at: http://localhost:8000

### Frontend Setup
- [ ] Node.js 16+ installed
- [ ] Navigate to `frontend` directory
- [ ] Install dependencies: `npm install`
- [ ] Start server: `npm start`
- [ ] Verify running at: http://localhost:3000

## API Endpoints Verification

Test these endpoints in browser or with curl:

1. **Health Check:**
```bash
curl http://localhost:8000/health
```

2. **API Documentation:**
Visit: http://localhost:8000/docs

## Component Structure Verification

Ensure these files exist:
```
frontend/src/
├── components/
│   ├── AccuracyChart.js
│   ├── ConfusionMatrix.js
│   ├── FileUpload.js
│   ├── ParameterControl.js
│   ├── ProgressStepper.js
│   └── ResultsPanel.js
├── hooks/
│   └── useWriterIdentification.js
├── pages/
│   ├── Dashboard.js
│   └── ResearchMode.js
├── utils/
│   └── constants.js
├── App.js
├── index.js
└── index.css
```

## Performance Tips

1. **Backend Performance:**
   - Use GPU acceleration for image processing
   - Implement caching for frequently accessed data
   - Add request rate limiting

2. **Frontend Performance:**
   - Implement lazy loading for charts
   - Optimize image compression before upload
   - Use React.memo for expensive components

## Debug Mode

Enable debug logging by setting environment variables:

**Backend:**
```bash
export DEBUG=true
python main.py
```

**Frontend:**
```bash
REACT_APP_DEBUG=true npm start
```

## Common Error Messages and Solutions

| Error | Solution |
|-------|----------|
| `Module not found` | Install missing npm package |
| `Export not found` | Update import name or install correct version |
| `Network Error` | Check backend server status and CORS |
| `Compilation failed` | Fix syntax errors in components |
| `Port already in use` | Kill process using port or change port |

## Getting Help

1. Check console logs in browser (F12)
2. Check terminal output for backend errors
3. Verify all dependencies are installed
4. Ensure file structure matches imports
5. Test API endpoints independently

## One-Click Solutions

### Windows Users
Run `start.bat` in project root to launch both servers

### Frontend Only
Run `frontend/setup-and-start.bat` to setup and start frontend

### Manual Start
```bash
# Terminal 1 - Backend
cd backend && python main.py

# Terminal 2 - Frontend  
cd frontend && npm start
```

## Success Indicators

✅ Backend responds at http://localhost:8000/health
✅ Frontend loads at http://localhost:3000
✅ No compilation errors in console
✅ All components render without errors
✅ API calls succeed (check Network tab)
