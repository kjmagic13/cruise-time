export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  telemetry: false,
  css: ['@fontsource-variable/archivo/wdth.css', '~/assets/main.css'],
  // GitHub Pages serves the site under /cruise-time/; the deploy workflow sets
  // NUXT_APP_BASE_URL so local development can stay at the root.
  nitro: { preset: 'github_pages', prerender: { routes: ['/', '/compare'] } },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Cruise Time',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${process.env.NUXT_APP_BASE_URL || '/'}favicon.svg` }],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Compare August 2027 cruises from Florida by price, dates, nights and ports.' },
        { name: 'color-scheme', content: 'light dark' },
      ],
    },
  },
})
