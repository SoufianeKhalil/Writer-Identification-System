import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Plus, X, Info } from 'lucide-react';

const ParameterControl = ({ parameters, onChange }) => {
  const handleRadiusChange = (index, value) => {
    const newRadiusValues = [...parameters.radius_values];
    newRadiusValues[index] = parseInt(value);
    onChange({ ...parameters, radius_values: newRadiusValues });
  };

  const handlePointsChange = (index, value) => {
    const newPointsValues = [...parameters.n_points_values];
    newPointsValues[index] = parseInt(value);
    onChange({ ...parameters, n_points_values: newPointsValues });
  };

  const addRadiusValue = () => {
    const newRadiusValues = [...parameters.radius_values];
    const lastValue = newRadiusValues[newRadiusValues.length - 1] || 1;
    newRadiusValues.push(lastValue + 1);
    onChange({ ...parameters, radius_values: newRadiusValues });
  };

  const removeRadiusValue = (index) => {
    if (parameters.radius_values.length > 1) {
      const newRadiusValues = parameters.radius_values.filter((_, i) => i !== index);
      onChange({ ...parameters, radius_values: newRadiusValues });
    }
  };

  const addPointsValue = () => {
    const newPointsValues = [...parameters.n_points_values];
    const lastValue = newPointsValues[newPointsValues.length - 1] || 8;
    newPointsValues.push(lastValue + 8);
    onChange({ ...parameters, n_points_values: newPointsValues });
  };

  const removePointsValue = (index) => {
    if (parameters.n_points_values.length > 1) {
      const newPointsValues = parameters.n_points_values.filter((_, i) => i !== index);
      onChange({ ...parameters, n_points_values: newPointsValues });
    }
  };

  return (
    <div className="space-y-6">
      {/* Radius Values */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h4 className="text-sm font-semibold text-primary-300">Radius (R) Values</h4>
          <div className="group relative">
            <Info className="w-4 h-4 text-gray-400 cursor-help" />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              Radius of the sampling circle for LBP
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          {parameters.radius_values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-2"
            >
              <input
                type="range"
                min="1"
                max="5"
                value={value}
                onChange={(e) => handleRadiusChange(index, e.target.value)}
                className="flex-1 parameter-slider"
              />
              <div className="w-12 text-center">
                <span className="text-sm font-medium text-primary-400">{value}</span>
              </div>
              {parameters.radius_values.length > 1 && (
                <button
                  onClick={() => removeRadiusValue(index)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
        
        <button
          onClick={addRadiusValue}
          className="mt-2 w-full py-2 px-3 bg-glass-white hover:bg-glass-card border border-glass-border rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Radius Value
        </button>
      </div>

      {/* Points Values */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h4 className="text-sm font-semibold text-primary-300">Points (P) Values</h4>
          <div className="group relative">
            <Info className="w-4 h-4 text-gray-400 cursor-help" />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              Number of sampling points on the circle
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          {parameters.n_points_values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.2 }}
              className="flex items-center gap-2"
            >
              <select
                value={value}
                onChange={(e) => handlePointsChange(index, e.target.value)}
                className="flex-1 bg-glass-card border border-glass-border rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value={8}>8 points</option>
                <option value={16}>16 points</option>
                <option value={24}>24 points</option>
              </select>
              {parameters.n_points_values.length > 1 && (
                <button
                  onClick={() => removePointsValue(index)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
        
        <button
          onClick={addPointsValue}
          className="mt-2 w-full py-2 px-3 bg-glass-white hover:bg-glass-card border border-glass-border rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Points Value
        </button>
      </div>

      {/* PCA Settings */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h4 className="text-sm font-semibold text-primary-300">Dimensionality Reduction</h4>
        </div>
        
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={parameters.use_pca}
              onChange={(e) => onChange({ ...parameters, use_pca: e.target.checked })}
              className="w-4 h-4 text-primary-500 rounded"
            />
            <span className="text-sm">Use PCA</span>
          </label>

          {parameters.use_pca && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="pl-7 space-y-2"
            >
              <label className="block text-sm text-gray-300 mb-2">PCA Components</label>
              <input
                type="range"
                min="10"
                max="100"
                step="10"
                value={parameters.n_components}
                onChange={(e) => onChange({ ...parameters, n_components: parseInt(e.target.value) })}
                className="w-full parameter-slider"
              />
              <div className="text-center text-sm text-gray-400">
                {parameters.n_components} components
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="glass-card p-3">
        <h5 className="text-sm font-medium mb-2">Analysis Summary</h5>
        <div className="text-xs text-gray-400 space-y-1">
          <p>• {parameters.radius_values.length} radius value{parameters.radius_values.length !== 1 ? 's' : ''}</p>
          <p>• {parameters.n_points_values.length} points value{parameters.n_points_values.length !== 1 ? 's' : ''}</p>
          <p>• {parameters.radius_values.length * parameters.n_points_values.length} total configurations</p>
          <p>• {parameters.use_pca ? `PCA with ${parameters.n_components} components` : 'No dimensionality reduction'}</p>
        </div>
      </div>
    </div>
  );
};

export default ParameterControl;
