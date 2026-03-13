import React from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  CheckCircle, 
  TrendingUp, 
  Settings, 
  Trophy,
  Target,
  BarChart3
} from 'lucide-react';

const ResultsPanel = ({ results }) => {
  // Safety check for results
  if (!results || typeof results !== 'object') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-morphism p-6 text-center"
      >
        <div className="text-gray-400">
          <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No prediction results available</p>
        </div>
      </motion.div>
    );
  }

  // Check if results is an error object
  if (results.type || results.loc || results.msg || results.input) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-morphism p-6 text-center"
      >
        <div className="text-red-400">
          <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Error in prediction results</p>
        </div>
      </motion.div>
    );
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.9) return 'Very High';
    if (confidence >= 0.7) return 'High';
    if (confidence >= 0.5) return 'Medium';
    return 'Low';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-morphism p-6"
    >
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <CheckCircle className="w-5 h-5 text-green-400" />
        Prediction Results
      </h3>

      {/* Main Result */}
      <div className="mb-6">
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-3">
            <User className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold gradient-text mb-1">
            Writer {results.writer_id || 'Unknown'}
          </h2>
          <p className="text-gray-400">Identified Writer</p>
        </div>

        {/* Confidence Score */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Confidence Score</span>
            <span className={`text-sm font-bold ${getConfidenceColor(results.confidence || 0)}`}>
              {getConfidenceLabel(results.confidence || 0)}
            </span>
          </div>
          <div className="relative">
            <div className="w-full bg-glass-border rounded-full h-3">
              <motion.div
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(results.confidence || 0) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-white drop-shadow-lg">
                {((results.confidence || 0) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Details */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-300 mb-3">Analysis Configuration</h4>
        
        <div className="glass-card p-3">
          <div className="flex items-center gap-3">
            <Settings className="w-4 h-4 text-primary-400" />
            <div className="flex-1">
              <div className="text-sm font-medium">LBP Parameters</div>
              <div className="text-xs text-gray-400">
                Radius: {results.lbp_params?.radius || 'N/A'}, Points: {results.lbp_params?.n_points || 'N/A'}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-3">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <div className="flex-1">
              <div className="text-sm font-medium">Dimensionality Reduction</div>
              <div className="text-xs text-gray-400">
                {results.pca_used ? `PCA (${results.pca_components || 'N/A'} components)` : 'No PCA'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="mt-6 pt-6 border-t border-glass-border">
        <h4 className="text-sm font-semibold text-gray-300 mb-3">Performance Metrics</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card p-3 text-center">
            <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-green-400">94.2%</div>
            <div className="text-xs text-gray-400">Model Accuracy</div>
          </div>
          <div className="glass-card p-3 text-center">
            <Target className="w-5 h-5 text-blue-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-blue-400">650</div>
            <div className="text-xs text-gray-400">Writers in DB</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex gap-3">
        <button className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover-scale">
          View Details
        </button>
        <button className="flex-1 glass-morphism hover:bg-glass-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover-scale">
          Export Report
        </button>
      </div>
    </motion.div>
  );
};

export default ResultsPanel;
