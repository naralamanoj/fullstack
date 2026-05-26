# Google OAuth Setup Guide

This guide explains how to set up Google OAuth authentication for your Insight Flow application.

## Prerequisites

- Supabase project (already configured)
- Google Cloud Console account

## Step 1: Google Cloud Console Setup

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create or Select a Project**
   - Create a new project or select an existing one
   - Note the project ID

3. **Enable Google+ API**
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add these authorized redirect URIs:
     ```
     https://mrbqryalljdqxwiihhvc.supabase.co/auth/v1/callback
     http://localhost:3001/auth/callback (for local development)
     ```
   - Save the Client ID and Client Secret

## Step 2: Supabase Configuration

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Select your project: `mrbqryalljdqxwiihhvc`

2. **Configure Google Provider**
   - Go to Authentication → Providers
   - Find "Google" and click to configure
   - Enable the provider
   - Enter your Google OAuth credentials:
     - **Client ID**: (from Google Cloud Console)
     - **Client Secret**: (from Google Cloud Console)
   - Save the configuration

## Step 3: Update Application Code

Once Google OAuth is configured in Supabase, update the auth page:

```typescript
// In src/routes/auth.tsx, replace the disabled button with:
<button
  onClick={google}
  disabled={busy}
  className="flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-50"
>
  <svg viewBox="0 0 24 24" className="h-4 w-4">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4-5.5 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.5 12 2.5 6.7 2.5 2.5 6.7 2.5 12S6.7 21.5 12 21.5c6.9 0 9.5-4.8 9.5-7.3 0-.5-.1-.9-.1-1.3H12z"/>
  </svg>
  Continue with Google
</button>
```

## Step 4: Testing

1. **Test Local Development**
   - Make sure your app is running on http://localhost:3001
   - Try Google OAuth login
   - Should redirect to Google, then back to your app

2. **Test Production**
   - Deploy your app
   - Update redirect URIs in Google Cloud Console
   - Test Google OAuth in production

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**
   - Check that redirect URIs in Google Cloud Console match exactly
   - Include both local and production URLs

2. **"OAuth secret missing" error**
   - Verify Client ID and Secret are correctly entered in Supabase
   - Make sure Google provider is enabled in Supabase

3. **"Access blocked" error**
   - Check OAuth consent screen configuration
   - Verify app is not in testing mode (or add test users)

### Debug Steps:

1. Check Supabase logs in Authentication → Logs
2. Check browser network tab for failed requests
3. Verify environment variables are correct
4. Test with a different Google account

## Security Notes

- Keep your Client Secret secure
- Use HTTPS in production
- Regularly rotate OAuth credentials
- Monitor authentication logs for suspicious activity

## Current Status

❌ **Google OAuth is currently disabled** in the application
✅ **Email/Password authentication is working**

To enable Google OAuth, complete the setup steps above and update the application code.
