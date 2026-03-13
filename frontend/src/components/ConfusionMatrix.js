import React from 'react';
import { motion } from 'framer-motion';
import { Grid, Target } from 'lucide-react';

const ConfusionMatrix = ({ data, labels }) => {
  // Generate mock confusion matrix for demonstration
  const generateMockMatrix = () => {
    const size = 5; // 5x5 matrix for demonstration
    const matrix = [];
    
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        // Higher values on diagonal (correct predictions)
        if (i === j) {
          row.push(Math.floor(Math.random() * 20) + 80); // 80-100
        } else {
          row.push(Math.floor(Math.random() * 10) + 5); // 5-15
        }
      }
      matrix.push(row);
    }
    
    return matrix;
  };

  const matrix = data || generateMockMatrix();
  const writerLabels = labels || ['Writer 1', 'Writer 2', 'Writer 3', 'Writer 4', 'Writer 5'];
  
  // Calculate statistics
  const calculateStats = () => {
    let truePositives = 0;
    let totalPredictions = 0;
    
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix[i].length; j++) {
        totalPredictions += matrix[i][j];
        if (i === j) {
          truePositives += matrix[i][j];
        }
      }
    }
    
    const accuracy = (truePositives / totalPredictions) * 100;
    
    return {
      accuracy: accuracy.toFixed(1),
      truePositives,
      totalPredictions
    };
  };

  const stats = calculateStats();
  const maxValue = Math.max(...matrix.flat());

  const getCellColor = (value, isDiagonal) => {
    const intensity = value / maxValue;
    
    if (isDiagonal) {
      // Green gradient for correct predictions
      return `rgba(16, 185, 129, ${0.3 + intensity * 0.7})`;
    } else {
      // Red gradient for incorrect predictions
      return `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-medium flex items-center gap-2">
          <Grid className="w-5 h-5 text-primary-400" />
          Confusion Matrix
        </h4>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500/50 rounded"></div>
            <span className="text-gray-400">Correct</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500/50 rounded"></div>
            <span className="text-gray-400">Incorrect</span>
          </div>
        </div>
      </div>

      {/* Matrix Grid */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid grid-cols-6 gap-1 text-xs">
            {/* Header Row */}
            <div className="p-2"></div>
            {writerLabels.map((label, index) => (
              <div key={index} className="p-2 text-center font-medium text-gray-300">
                {label}
              </div>
            ))}
            
            {/* Data Rows */}
            {matrix.map((row, rowIndex) => (
              <React.Fragment key={rowIndex}>
                {/* Row Label */}
                <div className="p-2 text-center font-medium text-gray-300">
                  {writerLabels[rowIndex]}
                </div>
                
                {/* Row Data */}
                {row.map((value, colIndex) => (
                  <motion.div
                    key={`${rowIndex}-${colIndex}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: (rowIndex * row.length + colIndex) * 0.05,
                      type: "spring",
                      stiffness: 200
                    }}
                    className="relative group"
                  >
                    <div
                      className={`p-3 text-center font-medium rounded cursor-pointer transition-all duration-300 hover:scale-110 ${
                        rowIndex === colIndex ? 'text-white' : 'text-gray-300'
                      }`}
                      style={{
                        backgroundColor: getCellColor(value, rowIndex === colIndex),
                        border: rowIndex === colIndex ? '2px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      {value}
                    </div>
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {rowIndex === colIndex ? 'Correct' : 'Incorrect'}: {value} samples
                    </div>
                  </motion.div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Target className="w-5 h-5 text-green-400" />
            <span className="text-lg font-bold text-green-400">{stats.accuracy}%</span>
          </div>
          <div className="text-sm text-gray-300">Overall Accuracy</div>
          <div className="text-xs text-gray-500 mt-1">
            {stats.truePositives}/{stats.totalPredictions} correct
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-4 text-center"
        >
          <div className="text-lg font-bold text-blue-400">{matrix.length}</div>
          <div className="text-sm text-gray-300">Writers</div>
          <div className="text-xs text-gray-500 mt-1">Classes evaluated</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 text-center"
        >
          <div className="text-lg font-bold text-purple-400">{stats.totalPredictions}</div>
          <div className="text-sm text-gray-300">Total Samples</div>
          <div className="text-xs text-gray-500 mt-1">Test predictions</div>
        </motion.div>
      </div>

      {/* Legend */}
      <div className="glass-card p-4">
        <h5 className="text-sm font-medium mb-3">Understanding the Matrix</h5>
        <div className="space-y-2 text-xs text-gray-400">
          <p>• <span className="text-green-400 font-medium">Diagonal (green)</span>: Correct predictions</p>
          <p>• <span className="text-red-400 font-medium">Off-diagonal (red)</span>: Incorrect predictions</p>
          <p>• <span className="text-gray-300 font-medium">Rows</span>: Actual writer labels</p>
          <p>• <span className="text-gray-300 font-medium">Columns</span>: Predicted writer labels</p>
        </div>
      </div>
    </div>
  );
};

export default ConfusionMatrix;
