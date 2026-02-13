// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  // Allow all hosts for development
  vite: {
    server: {
      allowedHosts: ['upz.in.th', 'localhost', '.upz.in.th']
    }
  },
  
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Server-side only
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-key-change-in-production',
    dbHost: process.env.DB_HOST || 'localhost',
    dbUser: process.env.DB_USER || 'root',
    dbPassword: process.env.DB_PASSWORD || '',
    dbName: process.env.DB_NAME || 'kingdomlikes',
    
    // SMTP Configuration
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: process.env.SMTP_PORT || '465',
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    smtpSenderEmail: process.env.SMTP_SENDER_EMAIL || '',
    smtpSenderName: process.env.SMTP_SENDER_NAME || 'KingdomLikes',
    
    // Public (available on client)
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'KingdomLikes Clone',
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000'
    }
  },

  routeRules: {
    '/admin': { redirect: '/admin/dashboard' }
  },

  app: {
    head: {
      title: 'KingdomLikes Clone',
      meta: [
        { name: 'description', content: 'Social Exchange Platform - Get likes, follows and more!' }
      ],
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap' }
      ]
    }
  }
})
