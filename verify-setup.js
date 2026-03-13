const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Writer Identification System Setup...\n');

// Check project structure
const requiredFiles = [
  'backend/main.py',
  'backend/requirements.txt',
  'backend/services/lbp_service.py',
  'backend/services/pca_service.py', 
  'backend/services/svm_service.py',
  'backend/utils/image_processor.py',
  'backend/models/pipeline_models.py',
  'frontend/package.json',
  'frontend/src/App.js',
  'frontend/src/index.js',
  'frontend/src/index.css',
  'frontend/src/pages/Dashboard.js',
  'frontend/src/pages/ResearchMode.js',
  'frontend/src/components/FileUpload.js',
  'frontend/src/components/ProgressStepper.js',
  'frontend/src/components/ResultsPanel.js',
  'frontend/src/components/ParameterControl.js',
  'frontend/src/components/AccuracyChart.js',
  'frontend/src/components/ConfusionMatrix.js',
  'frontend/src/hooks/useWriterIdentification.js',
  'frontend/src/utils/constants.js',
  'frontend/tailwind.config.js',
  'frontend/postcss.config.js'
];

let allFilesExist = true;

console.log('📁 Checking file structure...');
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Check package.json dependencies
console.log('\n📦 Checking frontend dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'frontend/package.json'), 'utf8'));
  const requiredDeps = [
    'react',
    'react-dom', 
    'react-router-dom',
    'axios',
    'framer-motion',
    'lucide-react',
    'recharts',
    'tailwindcss',
    'react-dropzone',
    'react-hot-toast'
  ];

  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`✅ ${dep}@${packageJson.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
      allFilesExist = false;
    }
  });
} catch (error) {
  console.log('❌ Could not read package.json');
  allFilesExist = false;
}

// Check backend requirements
console.log('\n🐍 Checking backend requirements...');
try {
  const requirements = fs.readFileSync(path.join(__dirname, 'backend/requirements.txt'), 'utf8');
  const requiredPackages = [
    'fastapi',
    'uvicorn', 
    'opencv-python',
    'numpy',
    'scikit-learn',
    'Pillow'
  ];

  requiredPackages.forEach(pkg => {
    if (requirements.includes(pkg)) {
      console.log(`✅ ${pkg}`);
    } else {
      console.log(`❌ ${pkg} - MISSING`);
      allFilesExist = false;
    }
  });
} catch (error) {
  console.log('❌ Could not read requirements.txt');
  allFilesExist = false;
}

// Check for icon fixes
console.log('\n🎨 Checking lucide-react icon fixes...');
try {
  const filesToCheck = [
    'frontend/src/components/ConfusionMatrix.js',
    'frontend/src/pages/ResearchMode.js'
  ];

  filesToCheck.forEach(file => {
    const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
    if (content.includes('Grid3x3')) {
      console.log(`❌ ${file} - Still contains Grid3x3`);
      allFilesExist = false;
    } else if (content.includes('Grid')) {
      console.log(`✅ ${file} - Grid3x3 fixed to Grid`);
    }
  });
} catch (error) {
  console.log('❌ Could not check icon fixes');
  allFilesExist = false;
}

// Final result
console.log('\n' + '='.repeat(50));
if (allFilesExist) {
  console.log('🎉 All checks passed! System is ready to run.');
  console.log('\n🚀 To start the application:');
  console.log('1. Run backend: cd backend && python main.py');
  console.log('2. Run frontend: cd frontend && npm start');
  console.log('3. Or use: start.bat (Windows)');
} else {
  console.log('❌ Some issues found. Please fix them before running.');
  console.log('\n📖 See TROUBLESHOOTING.md for solutions.');
}

console.log('\n📚 Additional Resources:');
console.log('- API Documentation: http://localhost:8000/docs (when backend is running)');
console.log('- Frontend Application: http://localhost:3000 (when frontend is running)');
console.log('- Troubleshooting Guide: TROUBLESHOOTING.md');
console.log('- Deployment Guide: DEPLOYMENT.md');
