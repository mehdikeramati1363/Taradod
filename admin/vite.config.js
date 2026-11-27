/* 
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


export default defineConfig({

  plugins: [
    react(),

    tailwindcss(),
    
  ],
  server: {
    port: 5174
  },
    optimizeDeps:{
    include:[
      "react-multi-date-picker",
      "react-date-object"
    ]
  }

  
})
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],

  server: {
    port: 5174
  }
});