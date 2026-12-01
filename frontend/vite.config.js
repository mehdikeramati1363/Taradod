/* import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


export default defineConfig({

  plugins: [
    react(),
    tailwindcss()
  ],

  theme: {
    extend: {
      fontFamily: {
        vazir: ["Vazir", "sans-serif"],
      },
    },
  },


    optimizeDeps:{
    include:[
      "react-multi-date-picker",
      "react-date-object"
    ]
  }

  
}) */



import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({

  plugins: [
    react(),
    tailwindcss()
  ],

  theme: {
    extend: {
      fontFamily: {
        vazir: ["Vazir", "sans-serif"],
      },
    },
  },

  optimizeDeps: {
    include: [
      "react-multi-date-picker",
      "react-date-object"
    ]
  },

  build: {
    chunkSizeWarningLimit: 10000
  }

})
