// Global error handler to prevent error objects from being rendered

// Override console.error to prevent error objects from being logged in a way that could cause issues
const originalConsoleError = console.error;
console.error = (...args) => {
  // Check if any argument is an error object with {type, loc, msg, input}
  const safeArgs = args.map(arg => {
    if (arg && typeof arg === 'object' && (arg.type !== undefined || arg.loc !== undefined || arg.msg !== undefined || arg.input !== undefined)) {
      return '[Error Object: ' + (arg.msg || 'Unknown validation error') + ']';
    }
    return arg;
  });
  
  originalConsoleError.apply(console, safeArgs);
};

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && typeof event.reason === 'object' && 
      (event.reason.type !== undefined || event.reason.loc !== undefined || event.reason.msg !== undefined || event.reason.input !== undefined)) {
    console.warn('Prevented error object from being rendered:', event.reason.msg || 'Unknown validation error');
    event.preventDefault();
  }
});

// Global error handler for uncaught errors
window.addEventListener('error', (event) => {
  if (event.error && typeof event.error === 'object' && 
      (event.error.type !== undefined || event.error.loc !== undefined || event.error.msg !== undefined || event.error.input !== undefined)) {
    console.warn('Prevented error object from being rendered:', event.error.msg || 'Unknown validation error');
    event.preventDefault();
  }
});
