import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileImage, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const FileUpload = ({ onFileUpload, multiple = false, accept = 'image/*' }) => {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error('Please upload valid image files');
      return;
    }

    const newFiles = multiple ? [...files, ...acceptedFiles] : acceptedFiles;
    setFiles(newFiles);
    
    if (multiple) {
      onFileUpload(newFiles);
    } else if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [files, multiple, onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.split(',').reduce((acc, type) => {
      if (type.includes('image')) {
        acc['image/*'] = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.webp'];
      }
      return acc;
    }, {}),
    multiple,
    maxSize: 10 * 1024 * 1024, // 10MB
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onFileUpload(multiple ? newFiles : (newFiles.length > 0 ? newFiles[0] : null));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`upload-zone cursor-pointer transition-all duration-300 ${
          isDragActive || dragActive 
            ? 'border-primary-500 bg-glass-white scale-105' 
            : 'border-glass-border hover:border-primary-400'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center space-y-4">
          <motion.div
            animate={{
              scale: isDragActive ? 1.2 : 1,
              rotate: isDragActive ? 180 : 0,
            }}
            transition={{ duration: 0.3 }}
          >
            <Upload className={`w-12 h-12 ${isDragActive ? 'text-primary-400' : 'text-gray-400'}`} />
          </motion.div>
          <div className="text-center">
            <p className="text-lg font-medium mb-2">
              {isDragActive 
                ? 'Drop your images here' 
                : multiple 
                  ? 'Drag & drop your images here'
                  : 'Drag & drop your image here'
              }
            </p>
            <p className="text-sm text-gray-400">
              or click to browse files
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Supports: JPG, PNG, GIF, BMP, TIFF (Max 10MB)
            </p>
          </div>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h4 className="text-sm font-medium text-gray-300">
            {multiple ? 'Uploaded Files' : 'Uploaded File'}
          </h4>
          {files.map((file, index) => (
            <motion.div
              key={`${file.name}-${index}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-3 flex items-center gap-3"
            >
              <div className="p-2 bg-primary-500/20 rounded-lg">
                <FileImage className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
                className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-red-400" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Validation Message */}
      {!multiple && files.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg"
        >
          <AlertCircle className="w-4 h-4 text-green-400" />
          <p className="text-sm text-green-400">
            Image ready for analysis
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;
