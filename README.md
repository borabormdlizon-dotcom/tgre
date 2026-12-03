# SMARTLINK NEXUS AI

Advanced Smart Link Management & Analytics SaaS Platform

## Project Overview

SMARTLINK NEXUS AI is a premium, full-featured SaaS platform for managing, monitoring, and optimizing smart links with AI-powered analytics and automation.

## Technology Stack

### Frontend
- React 18 with Vite
- TypeScript (planned)
- Tailwind CSS v3.4
- Framer Motion for animations
- Lucide Icons
- Recharts for data visualization
- React Router DOM for navigation

### Backend
- Firebase Authentication
- Cloud Firestore Database
- Firebase Cloud Functions (Netlify)
- Firebase App Check (security)
- Firebase Analytics

### AI
- Google Gemini API (server-side only)

### Deployment
- Netlify (primary hosting)
- Netlify Functions (server-side operations)

## Project Structure

```
src/
  components/     # Reusable UI components
  layouts/        # Page layouts
  features/       # Feature modules
    auth/         # Authentication system
    dashboard/    # Main dashboard
    links/        # Smart link manager
    workspace/    # Multi-tab workspace
    analytics/    # Advanced analytics center
    monitoring/   # Link health monitor
    automation/   # Automation scheduler
    assistant/    # AI link assistant
    security/     # Security center
    backup/       # Cloud backup and sync
    settings/     # User settings
  hooks/          # Custom React hooks
  services/       # Firebase and API services
  utils/          # Utility functions
  hooks/          # Custom React hooks
  styles/         # Global styles
  pages/          # Page components
  firebase/       # Firebase configuration

functions/
  api/            # Netlify Functions
  monitoring/     # Monitoring functions
  analytics/      # Analytics functions

public/
  assets/         # Static assets

netlify.toml      # Netlify configuration
package.json      # Project dependencies
vite.config.js    # Vite configuration
```

## Getting Started

### Prerequisites

1. Node.js (v18 or higher)
2. npm or yarn
3. Firebase project setup
4. Netlify account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Copy `env.example` to `.env`
   - Fill in your Firebase configuration values
   - Add server-side secrets to Netlify Dashboard
4. Start development server:
   ```bash
   npm run dev
   ```

## Authentication

The application uses Firebase Authentication with email/password:

- Register: `/register`
- Login: `/login`
- Password reset: `/forgot-password`
- Email verification required for full access

## Key Features

### 1. Landing Page
- Premium futuristic design with animated gradients
- Feature overview and dashboard preview
- Security section and pricing
- FAQ and footer

### 2. Authentication System
- Email and password registration
- Login with persistent sessions
- Password reset functionality
- Email verification
- Protected routes

### 3. Main Dashboard
- Overview of links, visits, and health status
- Interactive charts with Recharts
- Date filters (Today, 7d, 30d, 90d, Custom)
- Traffic overview and device/browser distribution

### 4. Smart Link Manager
- Add, edit, delete, and rename links
- Categorize and tag links
- Search and filter functionality
- URL validation and safety warnings

### 5. Multi-Tab Workspace
- Open and manage multiple URLs
- Create and rename tab groups
- Save and restore workspace sessions
- Drag-and-drop tab ordering

### 6. Device Preview Lab
- Test links across device presets
- Adjust viewport dimensions
- Portrait and landscape orientation
- Reload and reset functionality

### 7. Analytics Center
- Traffic over time charts
- Visits by device and browser
- Top performing links
- Referral breakdown
- CSV export functionality

### 8. Link Health Monitor
- Automated URL health checks
- HTTP status code detection
- SSL certificate validation
- Custom monitoring intervals
- SSRF protection (blocks localhost, private IPs, metadata endpoints)

### 9. Automation Scheduler
- Scheduled link health checks
- Analytics report scheduling
- Workspace reminders
- Data export scheduling
- Configurable repeat intervals and timezones

### 10. AI Link Assistant
- Google Gemini API integration
- URL analysis and security assessment
- Redirect behavior explanation
- Link health report summarization
- Organization suggestions
- Analytics trend explanation
- Description and tag generation
- Suspicious pattern identification

### 11. Security Center
- Recent login activity
- Session management
- Suspicious activity alerts
- Failed authentication events
- API usage monitoring
- URL safety validation

### 12. Cloud Backup and Sync
- Manual backup creation
- Data export (JSON)
- Backup history
- Backup restoration
- Cross-user data isolation

### 13. Settings
- General: Display name, timezone, language
- Appearance: Theme, accent color, compact mode
- Notifications: Link failure, security, backup alerts
- AI Settings: Model selection, usage limits
- Privacy: Analytics consent, data export, account deletion

### 14. User Profile
- Display name and email management
- Profile image upload
- Account information
- Subscription status
- Security settings access

### 15. Help & Documentation
- Usage guides
- API documentation
- FAQ and troubleshooting

## Security

### Firebase Security Rules
All user data is protected by Firebase Security Rules that ensure:
- Users can only read/write their own data
- Admin privileges are server-assigned, not frontend-editable
- URL validation prevents SSRF attacks
- Input sanitization on all forms

### Server-Side Validation
- All URL validations occur on the server
- SSRF protection blocks localhost, private IPs, and metadata endpoints
- Request timeouts prevent hanging queries
- Response size limits prevent abuse

### API Key Management
- Firebase public config is safe for frontend use
- Admin credentials never exposed in client code
- Gemini API keys stored in Netlify environment variables only

## Performance

### Optimization Features
- Mobile-first responsive design
- Code splitting and lazy loading
- Reusable components
- Optimized images and assets
- Loading skeletons and empty states
- Toast notifications for user feedback

### Target Devices
- Mid-range Android devices
- Tablet support (iPad and Android tablets)
- Desktop browsers (Chrome, Firefox, Safari, Edge)

## Deployment

### Netlify Deployment

1. Push code to GitHub/GitLab/Bitbucket
2. Connect repository to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables in Netlify Dashboard
6. Deploy

### Netlify Functions

Server-side functions are located in the `functions/` directory:
- Monitoring health checks
- Analytics report generation
- AI assistant processing
- Backup management

Functions are automatically deployed with the site and can be accessed via:
`https://your-site.netlify.app/.netlify/functions/function-name`

## Testing Checklist

### Authentication
- [ ] Register with valid email/password
- [ ] Login with correct credentials
- [ ] Password reset flow
- [ ] Email verification
- [ ] Protected routes redirect unauthenticated users

### Link Management
- [ ] Add new link with valid HTTPS URL
- [ ] Edit existing link
- [ ] Delete link with confirmation
- [ ] Search and filter links
- [ ] Category and tag organization

### Dashboard
- [ ] Date period filters work correctly
- [ ] Charts render with data
- [ ] Metrics display correctly
- [ ] Responsive on mobile/desktop

### Workspace
- [ ] Add new tabs with URLs
- [ ] Save workspace sessions
- [ ] Restore previous sessions
- [ ] Drag-and-drop tab reordering

### Analytics
- [ ] Traffic charts display
- [ ] CSV export functionality
- [ ] Device/browser distribution
- [ ] Top links identification

### Health Monitor
- [ ] URL health checks complete
- [ ] Status badges display correctly
- [ ] Monitoring interval configures
- [ ] History logs properly

### Automation
- [ ] New automations schedule correctly
- [ ] Repeat intervals function
- [ ] Enable/disable toggles work

### AI Assistant
- [ ] URL analysis works
- [ ] Response generation
- [ ] Usage limits enforced
- [ ] Error handling

### Security
- [ ] Login activity logs
- [ ] Session management
- [ ] Alert system functioning
- [ ] API usage monitoring

### Settings
- [ ] General settings save
- [ ] Appearance changes apply
- [ ] Notification preferences
- [ ] AI settings update

### Deployment
- [ ] Netlify build succeeds
- [ ] Environment variables configured
- [ ] Custom domains working (if applicable)
- [ ] HTTPS enforced

## License

This project is proprietary and intended for SMARTLINK NEXUS AI platform use only.

Copyright © 2026 SMARTLINK NEXUS AI. All rights reserved.