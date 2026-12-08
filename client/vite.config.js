import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure the React development server and backend API proxy.
export default defineConfig({
    plugins: [react()],

    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:9000',
                changeOrigin: true
            }
        }
    }
});
