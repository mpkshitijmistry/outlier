import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { route } from './src/data/revenue.js'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const assets = ['executive-overview.webp', 'executive-overview-full.webp', 'social-preview.webp', 'walkthrough.mp4']
    .filter(file => existsSync(`public${route}/${file}`))
  const ready = assets.includes('executive-overview.webp')
  const studyImage = assets.includes('social-preview.webp') ? route + '/social-preview.webp' : '/outlier-social.png'
  const entry = route.slice(1) + '.html'
  return {
    define: {
      'import.meta.env.STUDY_ENABLED': command === 'serve' || ready,
      'import.meta.env.STUDY_ASSETS': JSON.stringify(assets),
      'import.meta.env.VITE_STUDY_TITLE': JSON.stringify('Beyond Revenue \u2014 E-commerce Profitability Analysis | OUTLIER'),
      'import.meta.env.VITE_STUDY_DESCRIPTION': JSON.stringify('An OUTLIER investigation into e-commerce profitability, exploring revenue, discounts, returns, marketing costs and operating profit through Power BI.'),
      'import.meta.env.VITE_STUDY_IMAGE': JSON.stringify('https://outlier-data.vercel.app' + studyImage),
    },
    build: { rolldownOptions: { input: ready ? ['index.html', entry] : 'index.html' } },
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), {
      name: 'investigation-sitemap',
      writeBundle({ dir }) {
        if (!ready) return
        const file = join(dir, 'sitemap.xml')
        const item = `  <url><loc>https://outlier-data.vercel.app${route}</loc></url>`
        writeFileSync(file, readFileSync('public/sitemap.xml', 'utf8').replace('</urlset>', item + '\n</urlset>'))
      },
    }],
  }
})
