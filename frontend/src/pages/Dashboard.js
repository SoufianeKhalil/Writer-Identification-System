import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Upload, 
  Brain, 
  BarChart3, 
  Settings, 
  FileText, 
  Zap,
  ArrowRight,
  CheckCircle,
  Clock,
  Target
} from 'lucide-react';
import toast from 'react-hot-toast';
import FileUpload from '../components/FileUpload';
import ProgressStepper from '../components/ProgressStepper';
import ResultsPanel from '../components/ResultsPanel';
import { useWriterIdentification } from '../hooks/useWriterIdentification';
import { validateApiResponse } from '../utils/errorUtils';

const Dashboard = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [results, setResults] = useState(null);
  const { predictWriter, isProcessing } = useWriterIdentification();

  const handleFileUpload = (file) => {
    setUploadedFile(file);
    setActiveStep(1);
  };

  const handlePredict = async (config) => {
    if (!uploadedFile) return;
    
    console.log('Starting prediction with config:', config);
    setActiveStep(2);
    
    // Add a timeout to reset loading state if API call takes too long
    const loadingTimeout = setTimeout(() => {
      console.log('Prediction taking too long, resetting loading state');
      setActiveStep(0);
      toast.error('Prediction is taking too long. Please check if the backend is running.');
    }, 65000); // 65 seconds (slightly longer than API timeout)
    
    try {
      console.log('Calling predictWriter...');
      const prediction = await predictWriter(uploadedFile, config);
      console.log('response received:', prediction);
      
      // Clear the timeout since we got a response
      clearTimeout(loadingTimeout);
      
      // Validate prediction results using utility function
      if (validateApiResponse(prediction)) {
        console.log('Prediction result:', {
          writer_id: prediction.writer_id,
          confidence: prediction.confidence
        });
        setResults(prediction);
        setActiveStep(4);
        console.log('Prediction successful, results set');
      } else {
        console.error('Invalid prediction result:', prediction);
        setResults(null);
        setActiveStep(0);
      }
    } catch (error) {
      console.error('Prediction failed:', error);
      setResults(null); // Clear results on error
      setActiveStep(0);
      
      // Clear the timeout since we got an error
      clearTimeout(loadingTimeout);
      
      // Ensure loading state is reset even if there's an error
      console.log('Error caught, resetting loading state');
    }
  };

  const pipelineSteps = [
    { id: 1, name: 'Upload', icon: Upload, description: 'Upload handwriting sample' },
    { id: 2, name: 'Preprocessing', icon: Settings, description: 'Image enhancement & normalization' },
    { id: 3, name: 'Feature Extraction', icon: Brain, description: 'LBP feature extraction' },
    { id: 4, name: 'Classification', icon: Target, description: 'SVM writer identification' },
    { id: 5, name: 'Results', icon: CheckCircle, description: 'View prediction results' }
  ];

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Writer Identification</h1>
            <p className="text-gray-300">ML-powered handwriting analysis using LBP, PCA & SVM</p>
          </div>
          <Link
            to="/research"
            className="glass-morphism px-6 py-3 rounded-lg hover-scale hover-glow flex items-center gap-2"
          >
            <BarChart3 className="w-5 h-5" />
            Research Mode
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>

      {/* Progress Stepper */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <ProgressStepper steps={pipelineSteps} activeStep={activeStep} />
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Upload & Configuration */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* File Upload */}
          <div className="glass-morphism p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary-400" />
              Upload Handwriting Sample
            </h2>
            <FileUpload onFileUpload={handleFileUpload} />
          </div>

          {/* Configuration */}
          {uploadedFile && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-morphism p-6"
            >
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary-400" />
                Configuration
              </h2>
              <ConfigurationPanel onPredict={handlePredict} isProcessing={isProcessing} uploadedFile={uploadedFile} />
            </motion.div>
          )}
        </motion.div>

        {/* Right Panel - Results & Stats */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          {/* Quick Stats */}
          <div className="glass-morphism p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Quick Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Model Accuracy</span>
                <span className="text-green-400 font-semibold">94.2%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Writers in Database</span>
                <span className="text-blue-400 font-semibold">650</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Processing Time</span>
                <span className="text-purple-400 font-semibold">&lt; 2s</span>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          {validateApiResponse(results) && (
            <ResultsPanel results={results} />
          )}

          {/* Info Card */}
          <div className="glass-morphism p-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-400" />
              How it Works
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Upload a handwriting sample image</p>
              <p>• LBP extracts texture features</p>
              <p>• PCA reduces dimensionality</p>
              <p>• SVM classifies the writer</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const ConfigurationPanel = ({ onPredict, isProcessing, uploadedFile }) => {
  const [config, setConfig] = useState({
    radius: 1,
    n_points: 8,
    use_pca: true,
    n_components: 50
  });

  const handlePredict = () => {
    console.log('file uploaded:', uploadedFile ? uploadedFile.name : 'No file');
    if (!uploadedFile) {
      console.error('No file uploaded - cannot proceed');
      return;
    }
    console.log('request sent');
    onPredict(config);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">LBP Radius (R)</label>
          <input
            type="range"
            min="1"
            max="5"
            value={config.radius}
            onChange={(e) => setConfig({ ...config, radius: parseInt(e.target.value) })}
            className="parameter-slider"
          />
          <div className="text-center text-sm text-gray-400 mt-1">{config.radius}</div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">LBP Points (P)</label>
          <select
            value={config.n_points}
            onChange={(e) => setConfig({ ...config, n_points: parseInt(e.target.value) })}
            className="w-full bg-glass-card border border-glass-border rounded-lg px-3 py-2 text-white"
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={24}>24</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="use_pca"
          checked={config.use_pca}
          onChange={(e) => setConfig({ ...config, use_pca: e.target.checked })}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="use_pca" className="text-sm font-medium">Use PCA Dimensionality Reduction</label>
      </div>

      {config.use_pca && (
        <div>
          <label className="block text-sm font-medium mb-2">PCA Components</label>
          <input
            type="range"
            min="10"
            max="100"
            step="10"
            value={config.n_components}
            onChange={(e) => setConfig({ ...config, n_components: parseInt(e.target.value) })}
            className="parameter-slider"
          />
          <div className="text-center text-sm text-gray-400 mt-1">{config.n_components}</div>
        </div>
      )}

      <button
        onClick={handlePredict}
        disabled={isProcessing || !uploadedFile}
        className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 hover-scale"
      >
        {isProcessing ? (
          <span className="flex items-center justify-center gap-2">
            <Clock className="w-4 h-4 animate-spin" />
            Processing...
          </span>
        ) : uploadedFile ? (
          'Identify Writer'
        ) : (
          'Upload a file first'
        )}
      </button>
    </div>
  );
};

export default Dashboard;
