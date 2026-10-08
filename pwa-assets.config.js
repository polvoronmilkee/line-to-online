import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config'

// Regenerate icons with: npm run generate-pwa-assets
export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: '#FBF8EF' } },
    apple: { ...preset.apple, resizeOptions: { background: '#FBF8EF' } },
  },
  images: ['public/lto-logo.png'],
})
