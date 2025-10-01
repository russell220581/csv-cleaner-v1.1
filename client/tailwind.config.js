/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {}, // We can keep extend empty for now
  },
  // Add the daisyui plugin
  plugins: [require('daisyui')],

  // Optional: DaisyUI configuration
  daisyui: {
    themes: ['night'], // Set the default theme to "night"
  },
};
