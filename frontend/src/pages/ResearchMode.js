import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  BarChart3, 
  Play, 
  Download, 
  Settings,
  TrendingUp,
  Activity,
  Zap,
  Grid
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ParameterControl from '../components/ParameterControl';
import AccuracyChart from '../components/AccuracyChart';
import ConfusionMatrix from '../components/ConfusionMatrix';
import { useResearchMode } from '../hooks/useWriterIdentification';
import { validateApiResponse } from '../utils/errorUtils';

const ResearchMode = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [parameters, setParameters] = useState({
    radius_values: [1, 2, 3],
    n_points_values: [8, 16, 24],
    use_pca: true,
    n_components: 50
  });
  const [results, setResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { analyzeParameters } = useResearchMode();

  const handleFilesUpload = (files) => {
    setUploadedFiles(files);
  };

  const handleAnalyze = async () => {
    if (uploadedFiles.length === 0) return;
    
    setIsAnalyzing(true);
    try {
      const analysisResults = await analyzeParameters(uploadedFiles, parameters);
      // Validate analysis results using utility function
      if (validateApiResponse(analysisResults)) {
        setResults(analysisResults);
      } else {
        console.error('Invalid analysis results:', analysisResults);
        setResults(null);
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      setResults(null); // Clear results on error
    } finally {
      setIsAnalyzing(false);
    }
  };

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
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="glass-morphism p-2 rounded-lg hover-scale"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">Research Mode</h1>
              <p className="text-gray-300">Analyze LBP parameters and their impact on accuracy</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleAnalyze}
              disabled={uploadedFiles.length === 0 || isAnalyzing}
              className="glass-morphism px-6 py-3 rounded-lg hover-scale hover-glow flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5" />
              {isAnalyzing ? 'Analyzing...' : 'Run Analysis'}
            </button>
            {results && (
              <button className="glass-morphism px-6 py-3 rounded-lg hover-scale hover-glow flex items-center gap-2">
                <Download className="w-5 h-5" />
                Export Results
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel - Upload & Parameters */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 space-y-6"
        >
          {/* File Upload */}
          <div className="glass-morphism p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Grid className="w-5 h-5 text-primary-400" />
              Test Samples
            </h2>
            <FileUpload 
              onFileUpload={handleFilesUpload} 
              multiple={true}
              accept=".jpg,.jpeg,.png,.bmp,.tiff"
            />
            <div className="mt-4 text-sm text-gray-400">
              {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} uploaded
            </div>
          </div>

          {/* Parameter Controls */}
          <div className="glass-morphism p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary-400" />
              LBP Parameters
            </h2>
            <ParameterControl 
              parameters={parameters} 
              onChange={setParameters} 
            />
          </div>
        </motion.div>

        {/* Right Panel - Results */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3 space-y-6"
        >
          {results ? (
            <>
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-morphism p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-400">
                        {Math.max(...results.results.map(r => r.accuracy)).toFixed(3)}
                      </div>
                      <div className="text-sm text-gray-400">Best Accuracy</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="glass-morphism p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <Activity className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-400">
                        {(results.results.reduce((acc, r) => acc + r.accuracy, 0) / results.results.length).toFixed(3)}
                      </div>
                      <div className="text-sm text-gray-400">Avg Accuracy</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="glass-morphism p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                      <Zap className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-400">
                        {results.results.length}
                      </div>
                      <div className="text-sm text-gray-400">Configurations</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="glass-morphism p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-400">
                        {parameters.use_pca ? 'PCA' : 'No PCA'}
                      </div>
                      <div className="text-sm text-gray-400">Dimensionality</div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="glass-morphism p-6"
                >
                  <h3 className="text-xl font-semibold mb-4">Accuracy by Configuration</h3>
                  {validateApiResponse(results) && results.results ? (
                    <AccuracyChart data={results.results} />
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      <p>No analysis results available</p>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                  className="glass-morphism p-6"
                >
                  <h3 className="text-xl font-semibold mb-4">Parameter Impact</h3>
                  {validateApiResponse(results) && results.results ? (
                    <ParameterImpactChart data={results.results} />
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      <p>No analysis results available</p>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Results Table */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="glass-morphism p-6"
              >
                <h3 className="text-xl font-semibold mb-4">Detailed Results</h3>
                {validateApiResponse(results) && results.results ? (
                  <ResultsTable results={results.results} />
                ) : (
                  <div className="text-center text-gray-400 py-8">
                    <p>No analysis results available</p>
                  </div>
                )}
              </motion.div>
            </>
          ) : (
            <div className="glass-morphism p-12 text-center">
              <BarChart3 className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Analysis Results Yet</h3>
              <p className="text-gray-400 mb-6">
                Upload test samples and configure parameters to run analysis
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const ParameterImpactChart = ({ data }) => {
  // Safety check for data
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No parameter impact data available</p>
      </div>
    );
  }

  const processData = () => {
    const radiusImpact = {};
    const pointsImpact = {};

    data.forEach(result => {
      const radiusKey = `R=${result.radius}`;
      const pointsKey = `P=${result.n_points}`;

      if (!radiusImpact[radiusKey]) {
        radiusImpact[radiusKey] = { total: 0, count: 0 };
      }
      if (!pointsImpact[pointsKey]) {
        pointsImpact[pointsKey] = { total: 0, count: 0 };
      }

      radiusImpact[radiusKey].total += result.accuracy;
      radiusImpact[radiusKey].count += 1;

      pointsImpact[pointsKey].total += result.accuracy;
      pointsImpact[pointsKey].count += 1;
    });

    return {
      radius: Object.entries(radiusImpact).map(([key, value]) => ({
        parameter: key,
        accuracy: value.total / value.count
      })),
      points: Object.entries(pointsImpact).map(([key, value]) => ({
        parameter: key,
        accuracy: value.total / value.count
      }))
    };
  };

  const chartData = processData();

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-lg font-medium mb-3 text-primary-300">Radius Impact</h4>
        <div className="space-y-2">
          {chartData.radius.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-gray-300">{item.parameter}</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-glass-border rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full"
                    style={{ width: `${item.accuracy * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium w-12 text-right">
                  {(item.accuracy * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-lg font-medium mb-3 text-primary-300">Points Impact</h4>
        <div className="space-y-2">
          {chartData.points.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-gray-300">{item.parameter}</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-glass-border rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full"
                    style={{ width: `${item.accuracy * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium w-12 text-right">
                  {(item.accuracy * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ResultsTable = ({ results }) => {
  // Safety check for results
  if (!results || !Array.isArray(results) || results.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <p>No results data available</p>
      </div>
    );
  }

  const sortedResults = [...results].sort((a, b) => b.accuracy - a.accuracy);

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-glass-border">
            <th className="text-left py-3 px-4">Rank</th>
            <th className="text-left py-3 px-4">Radius (R)</th>
            <th className="text-left py-3 px-4">Points (P)</th>
            <th className="text-left py-3 px-4">PCA</th>
            <th className="text-left py-3 px-4">Accuracy</th>
          </tr>
        </thead>
        <tbody>
          {sortedResults.map((result, index) => (
            <tr key={index} className="border-b border-glass-border/50 hover:bg-glass-white/30 transition-colors">
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded text-sm font-medium ${
                  index === 0 ? 'bg-green-500/20 text-green-400' : 
                  index === 1 ? 'bg-blue-500/20 text-blue-400' : 
                  index === 2 ? 'bg-yellow-500/20 text-yellow-400' : 
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  #{index + 1}
                </span>
              </td>
              <td className="py-3 px-4">{result.radius}</td>
              <td className="py-3 px-4">{result.n_points}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded text-xs ${
                  result.pca_used ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {result.pca_used ? 'Yes' : 'No'}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-glass-border rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full"
                      style={{ width: `${result.accuracy * 100}%` }}
                    />
                  </div>
                  <span className="font-medium">
                    {(result.accuracy * 100).toFixed(2)}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResearchMode;
