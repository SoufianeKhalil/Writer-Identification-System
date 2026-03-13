import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, ArrowRight } from 'lucide-react';

const ProgressStepper = ({ steps, activeStep }) => {
  const getStepStatus = (index) => {
    if (index < activeStep) return 'completed';
    if (index === activeStep) return 'active';
    return 'pending';
  };

  const getStepIcon = (step, status) => {
    const Icon = step.icon;
    
    if (status === 'completed') {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <Check className="w-5 h-5" />
        </div>
      );
    }
    
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
    );
  };

  return (
    <div className="relative">
      {/* Progress Line */}
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-glass-border">
        <motion.div
          className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
          initial={{ width: 0 }}
          animate={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </div>

      {/* Steps */}
      <div className="relative flex justify-between">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex flex-col items-center">
              {/* Step Circle */}
              <motion.div
                className={`progress-step ${status} relative z-10`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: status === 'active' ? 1.1 : 1, 
                  opacity: 1 
                }}
                transition={{ 
                  delay: index * 0.1,
                  scale: { type: "spring", stiffness: 300, damping: 20 }
                }}
              >
                {getStepIcon(step, status)}
                
                {/* Pulse effect for active step */}
                {status === 'active' && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-primary-400"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [1, 0, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}
              </motion.div>

              {/* Step Label */}
              <motion.div
                className="mt-3 text-center max-w-xs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.2 }}
              >
                <h3 className={`text-sm font-medium ${
                  status === 'active' ? 'text-primary-400' : 
                  status === 'completed' ? 'text-green-400' : 
                  'text-gray-400'
                }`}>
                  {step.name}
                </h3>
                <p className={`text-xs mt-1 ${
                  status === 'active' ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {step.description}
                </p>
              </motion.div>

              {/* Arrow for non-last steps */}
              {!isLast && (
                <motion.div
                  className="absolute top-5 left-full transform -translate-y-1/2 ml-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: status === 'completed' ? 1 : 0.3 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                >
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>

      {/* Step Details */}
      {activeStep < steps.length && (
        <motion.div
          className="mt-8 glass-morphism p-4 rounded-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          key={activeStep}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              getStepStatus(activeStep) === 'active' 
                ? 'bg-primary-500/20' 
                : 'bg-green-500/20'
            }`}>
              {getStepIcon(steps[activeStep], getStepStatus(activeStep))}
            </div>
            <div>
              <h4 className="font-semibold text-lg">
                {steps[activeStep].name}
              </h4>
              <p className="text-sm text-gray-300">
                {steps[activeStep].description}
              </p>
            </div>
            {getStepStatus(activeStep) === 'active' && (
              <motion.div
                className="ml-auto"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Clock className="w-5 h-5 text-primary-400" />
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ProgressStepper;
