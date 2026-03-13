import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

const AccuracyChart = ({ data }) => {
  // Safety check for data
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No accuracy data available</p>
      </div>
    );
  }

  const processData = () => {
    return data.map((result, index) => ({
      ...result,
      displayName: `R${result.radius}-P${result.n_points}`,
      accuracyPercent: result.accuracy * 100,
      index: index
    }));
  };

  const chartData = processData();
  const maxAccuracy = Math.max(...chartData.map(d => d.accuracyPercent));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-morphism p-3 rounded-lg border border-glass-border">
          <p className="text-sm font-medium mb-2">
            R={data.radius}, P={data.n_points}
          </p>
          <p className="text-xs text-gray-300">
            Accuracy: <span className="text-primary-400 font-medium">
              {data.accuracyPercent.toFixed(2)}%
            </span>
          </p>
          <p className="text-xs text-gray-300">
            PCA: <span className={data.pca_used ? 'text-green-400' : 'text-red-400'}>
              {data.pca_used ? 'Yes' : 'No'}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  const getBarColor = (accuracy) => {
    const percentage = accuracy * 100;
    if (percentage >= 90) return '#10b981'; // green-500
    if (percentage >= 80) return '#3b82f6'; // blue-500
    if (percentage >= 70) return '#f59e0b'; // yellow-500
    return '#ef4444'; // red-500
  };

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div>
        <h4 className="text-lg font-medium mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary-400" />
          Accuracy Comparison
        </h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="displayName" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              domain={[0, 100]}
              label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="accuracyPercent" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.accuracy)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart for Trends */}
      <div>
        <h4 className="text-lg font-medium mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          Accuracy Trend
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="index" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              label={{ value: 'Configuration', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
            />
            <YAxis 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="accuracyPercent" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', r: 6 }}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-3 text-center"
        >
          <div className="text-2xl font-bold text-green-400">
            {maxAccuracy.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400">Best Accuracy</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-3 text-center"
        >
          <div className="text-2xl font-bold text-blue-400">
            {(chartData.reduce((acc, d) => acc + d.accuracyPercent, 0) / chartData.length).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400">Average</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-3 text-center"
        >
          <div className="text-2xl font-bold text-yellow-400">
            {Math.min(...chartData.map(d => d.accuracyPercent)).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400">Lowest</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-3 text-center"
        >
          <div className="text-2xl font-bold text-purple-400">
            {(Math.max(...chartData.map(d => d.accuracyPercent)) - Math.min(...chartData.map(d => d.accuracyPercent))).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400">Range</div>
        </motion.div>
      </div>
    </div>
  );
};

export default AccuracyChart;
