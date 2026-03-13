module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
  },
  plugins: [
    'react',
  ],
  rules: {
    // React settings
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    
    // Allow @tailwind directives (if using stylelint)
    'no-unused-vars': 'warn',
    'no-console': 'off', // Allow console logs for debugging
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
};
