import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rpcProxyTarget = env.VITE_RPC_PROXY_TARGET || 'https://tendermint-pasg.testnet.us.nodefleet.net';
  const restProxyTarget = env.VITE_REST_PROXY_TARGET || 'https://rest-pasg.testnet.us.nodefleet.net';
  const devPort = Number(env.VITE_DEV_PORT || 5173);

  return {
    plugins: [
      react({
        jsxImportSource: 'react',
        babel: {
          plugins: []
        }
      }),
      nodePolyfills({
        // Whether to polyfill `node:` protocol imports.
        protocolImports: true,
      })
    ],
    esbuild: {
      jsx: 'automatic'
    },
    define: {
      'process.env': JSON.stringify({}),
      'process.version': JSON.stringify('v18.0.0'),
      'process.versions': JSON.stringify({}),
      global: 'globalThis',
    },
    resolve: {
      alias: {
        process: 'process/browser',
        buffer: 'buffer',
        util: 'util',
      },
    },
    optimizeDeps: {
      exclude: ['libsodium-wrappers-sumo', 'libsodium-sumo'],
    },
    server: {
      port: devPort,
      proxy: {
        '/api/rpc': {
          target: rpcProxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/rpc/, ''),
          secure: false,
        },
        '/api/rest': {
          target: restProxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/rest/, ''),
          secure: false,
        },
      }
    }
  }
})
