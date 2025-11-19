// https://vitejs.dev/config/
export default defineConfig(() => ({
  define: {
    __APP_VERSION__: Date.now() + Math.random() // Force new build with random suffix
  },
  server: {
    host: "::",
    port: 8080,
    headers: {
      // Cache control for development (lower duration)
      'Cache-Control': 'public, max-age=0, no-cache', // No caching for development
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Force version-based filenames
        entryFileNames: `assets/[name]-[version].js`,
        chunkFileNames: `assets/[name]-[version].js`,
        assetFileNames: `assets/[name]-[version].[ext]`,
      },
    },
  },
  plugins: [
    react(),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    onConsoleLog(log) {
      return !log.includes("React Router Future Flag Warning");
    },
    env: {
      DEBUG_PRINT_LIMIT: '0', // Suppress DOM output that exceeds AI context windows
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});