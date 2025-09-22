/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config, { isServer }) => {
    // Prevent webpack from trying to bundle native node binaries for client bundles.
    if (!isServer) {
      config.resolve = config.resolve || {}
      config.resolve.alias = Object.assign({}, config.resolve.alias, {
        // `onnxruntime-node` contains native binaries and must not be bundled for the browser.
        'onnxruntime-node': false,
        // Also alias common onnx runtime helpers and transformers runtime on the client
        'onnxruntime-common': false,
        'onnxruntime-web': false,
        '@xenova/transformers': false,
        // Some packages may attempt to require `bindings` or native bindings; alias to false.
        bindings: false,
      })

      // Avoid parsing native .node files in client build (they are binary and will error if parsed)
      config.module = config.module || {}
      // Add noParse for .node files to prevent webpack from trying to parse them
      const noParse = config.module.noParse || []
      noParse.push(/\.node$/)
      config.module.noParse = noParse
    }

    // For server builds, treat native/model runtimes as externals so webpack
    // won't try to bundle or parse their native artifacts (.node files).
    if (isServer) {
      const externals = config.externals || []
      const toMark = ['@xenova/transformers', 'onnxruntime-node', 'onnxruntime-web', 'onnxruntime-common']
      // If externals is a function, wrap it; if array, concat.
      if (typeof externals === 'function') {
        const original = externals
        config.externals = async (context, request, callback) => {
          if (toMark.includes(request)) return callback(null, `commonjs ${request}`)
          return original(context, request, callback)
        }
      } else if (Array.isArray(externals)) {
        config.externals = [...externals, ...toMark]
      } else if (externals == null) {
        config.externals = [...toMark]
      }
    }

    return config
  },
}

export default nextConfig
