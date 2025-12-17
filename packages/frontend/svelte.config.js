import adapter from '@sveltejs/adapter-static'

const config = {
  kit: {
    adapter: adapter({
      fallback: 'index.html'
    }),
    alias: {
      '@app/shared': '../shared/src'
    }
  }
}

export default config
