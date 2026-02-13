# Like-DD - AI Agent Guide

## Project Overview

Like-DD is a **Social Exchange Platform** built with Nuxt 3. Users can earn points by clicking/liking other users' social media content, and spend points to get likes/follows on their own content. The platform supports various social media types including Facebook, Instagram, Twitter/X, YouTube, TikTok, and websites.

The project uses Thai language for UI text and English for code/comments.

## Technology Stack

- **Framework**: [Nuxt 3](https://nuxt.com/) (Vue 3 + Nitro)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom purple/pink gradient theme
- **Database**: MySQL (via mysql2/promise)
- **Authentication**: JWT (jsonwebtoken) + bcryptjs for password hashing
- **Email**: Nodemailer with Gmail SMTP
- **State Management**: Pinia (@pinia/nuxt)
- **Font**: Inter (Google Fonts)

## Project Structure

```
├── app.vue                 # App root component
├── nuxt.config.ts          # Nuxt configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── package.json            # Dependencies and scripts
├── .env                    # Environment variables
├── assets/
│   └── css/
│       └── main.css        # Global styles, Tailwind directives, custom components
├── layouts/
│   ├── default.vue         # Minimal default layout
│   ├── auth.vue            # Auth pages layout (login/register) with gradient bg
│   ├── dashboard.vue       # Main app layout with sidebar navigation
│   └── admin.vue           # Admin panel layout with red/orange theme
├── pages/                  # File-based routing
│   ├── index.vue           # Dashboard (requires auth)
│   ├── login.vue           # Login page
│   ├── register.vue        # Registration page
│   ├── free-points/        # Earn points section
│   │   ├── index.vue       # Free points listing
│   │   └── top-users.vue   # Top users leaderboard
│   ├── sites/              # Site management
│   │   ├── add.vue         # Add new site
│   │   └── list.vue        # List user's sites
│   ├── payment/            # Payment section
│   │   ├── buy-points.vue  # Buy points
│   │   └── vip-benefits.vue # VIP subscription
│   └── admin/              # Admin panel
│       ├── index.vue       # Admin dashboard
│       └── files/          # File management
├── middleware/
│   ├── auth.ts             # Client-side auth middleware
│   └── admin.ts            # Admin route protection
├── stores/
│   └── auth.ts             # Pinia auth store (localStorage persistence)
└── server/                 # Nitro server
    ├── api/                # API routes
    │   ├── auth/           # Authentication endpoints
    │   ├── sites/          # Site CRUD
    │   ├── users/          # User stats & transactions
    │   ├── points/         # Points system
    │   ├── payment/        # Payment processing
    │   ├── email/          # Email sending endpoints
    │   └── admin/          # Admin endpoints
    ├── utils/
    │   ├── database.ts     # MySQL connection pool & query helpers
    │   ├── auth.ts         # JWT & password utilities
    │   └── mailer.ts       # Email/SMTP utilities
    └── database/
        └── schema.sql      # Database schema
```

## Build and Development Commands

```bash
# Install dependencies
npm install

# Development server (hot reload)
npm run dev

# Build for production
npm run build

# Generate static site
npm run generate

# Preview production build
npm run preview

# Post-install (runs automatically after npm install)
npm run postinstall   # nuxt prepare
```

## Environment Variables

Create `.env` file in project root:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=kingdomlikes

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-key

# App Name (public)
NUXT_PUBLIC_APP_NAME=KingdomLikes Clone
NUXT_PUBLIC_APP_URL=http://localhost:3000

# SMTP Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_SENDER_EMAIL=your-email@gmail.com
SMTP_SENDER_NAME=Your App Name
```

## Database Setup

1. Create MySQL database using `server/database/schema.sql`
2. The schema includes:
   - `users` - User accounts with points system + email verification
   - `site_types` - Social media platform types (Facebook, IG, Twitter, etc.)
   - `sites` - User-submitted links to promote
   - `clicks` - Click tracking with daily uniqueness constraint
   - `transactions` - Points transaction history
   - `countries` - Geographic targeting
   - `site_countries` - Many-to-many for site targeting
   - `top_users_today` - View for leaderboard
   - `email_verification_tokens` - Email verification tokens

Run the SQL file in phpMyAdmin or MySQL CLI.

## Code Style Guidelines

### Vue Components
- Use `<script setup lang="ts">` for Composition API
- Use TypeScript interfaces for data structures
- Use Tailwind utility classes for styling
- Custom components defined in `main.css` using `@layer components`

### API Routes
- Use `defineEventHandler` wrapper
- Import auth utilities: `verifyToken`, `extractToken`
- Import database helpers: `query`, `queryOne`, `insert`, `execute`
- Return format: `{ success: true, data }` or throw `createError`
- Auth header format: `Authorization: Bearer <token>`

### Database Queries
- Use parameterized queries with `?` placeholders
- Use `query<T>()` for typed SELECT results
- Use `queryOne<T>()` for single row results
- Use `insert()` for INSERT (returns insertId)
- Use `execute()` for UPDATE/DELETE (returns affectedRows)

### Authentication Flow
1. User logs in → receives JWT token
2. Token stored in localStorage via Pinia auth store
3. Token sent in `Authorization: Bearer <token>` header
4. Server verifies token and extracts userId
5. Protected routes use `middleware: 'auth'` in page meta

## Key Components & Utilities

### Custom CSS Classes (from main.css)
- `.btn-primary` - Gradient purple-pink button with hover scale
- `.btn-secondary` - Gray button
- `.card` - Glassmorphism card with border
- `.input-field` - Styled form input
- `.sidebar-link` / `.sidebar-link-active` - Navigation links
- `.badge-*` - Status badges (success, warning, purple)

### Auth Store Methods (Pinia)
- `setAuth(user, token)` - Login, persists to localStorage
- `logout()` - Clear auth state
- `updatePoints(points)` - Update user points
- `incrementHits()` - Track daily clicks
- `initAuth()` - Restore from localStorage on app load

### Database Helpers
```typescript
import { query, queryOne, insert, execute } from '~/server/utils/database'

// SELECT multiple rows
const users = await query<User>('SELECT * FROM users WHERE active = ?', [true])

// SELECT single row
const user = await queryOne<User>('SELECT * FROM users WHERE id = ?', [id])

// INSERT (returns insertId)
const id = await insert('INSERT INTO users (name) VALUES (?)', [name])

// UPDATE/DELETE (returns affectedRows)
const updated = await execute('UPDATE users SET name = ? WHERE id = ?', [name, id])
```

### Email Helpers
```typescript
import { sendEmail, sendWelcomeEmail, sendPasswordResetEmail } from '~/server/utils/mailer'

// Send custom email
await sendEmail({
  to: 'user@example.com',
  subject: 'Hello',
  html: '<p>Hello World</p>'
})

// Send welcome email (auto-sent on registration)
await sendWelcomeEmail('user@example.com', 'username')

// Send password reset email
await sendPasswordResetEmail('user@example.com', 'reset-token')
```

### Email API Endpoints
- `POST /api/email/send` - Send custom email (authenticated)
- `GET /api/email/test` - Send test email to self (authenticated)

### Email Verification
- `GET /api/auth/verify-email?token=xxx` - Verify email with token
- `POST /api/auth/resend-verification` - Resend verification email (authenticated)

### Email Verification Flow
1. User registers → receives verification email automatically
2. User clicks link in email → `/verify-email?token=xxx`
3. System validates token and marks email as verified
4. User can resend verification email if needed

## Testing

No automated test suite is currently configured. Manual testing workflow:

1. Start dev server: `npm run dev`
2. Access at `http://localhost:3000`
3. Register a new account
4. Test features:
   - Login/logout flow
   - Email verification flow
   - Adding sites
   - Clicking for points
   - Points transactions
   - VIP features

## Deployment

### Production Build
```bash
npm run build
```

Output goes to `.output/` directory.

### Environment Considerations
- Change `JWT_SECRET` to a secure random string
- Use production database credentials
- Configure proper CORS in `nuxt.config.ts` if needed
- Enable HTTPS for JWT security

### Static Generation (if needed)
```bash
npm run generate
```
Output goes to `dist/` directory.

## Security Considerations

1. **JWT Secret**: Must be changed from default in production
2. **Passwords**: Hashed with bcrypt (10 rounds)
3. **SQL Injection**: Prevented via parameterized queries
4. **CORS**: Configured in `nuxt.config.ts` for allowed hosts
5. **Daily Limits**: Database constraints prevent duplicate clicks per day
6. **Admin Access**: Currently any authenticated user can access admin (see `middleware/admin.ts`)

## Notes for AI Agents

- UI text is primarily in Thai language
- The app uses a points-based economy system
- VIP system exists but may need additional implementation
- Payment integration uses QR code generation (Thai payment systems)
- Mobile-responsive design with hamburger menu
- Dark theme only (gray-900 base)
