import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
    },
    build: {
        chunkSizeWarningLimit: 1200,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        return undefined;
                    }
                    if (id.includes('react-router-dom') || id.includes('react-router')) {
                        return 'router';
                    }
                    if (id.includes('@tanstack/react-query')) {
                        return 'query';
                    }
                    if (id.includes('@reduxjs/toolkit') || id.includes('react-redux')) {
                        return 'state';
                    }
                    if (id.includes('axios')) {
                        return 'http';
                    }
                    if (id.includes('@stomp/stompjs')) {
                        return 'ws';
                    }
                    if (id.includes('antd') || id.includes('@ant-design') || id.includes('/rc-')) {
                        return 'antd';
                    }
                    if (id.includes('react') || id.includes('scheduler')) {
                        return 'react-vendor';
                    }
                    return undefined;
                },
            },
        },
    },
});
