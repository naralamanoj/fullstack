# Authentication Testing Guide

## ✅ Current Working Features

### Email/Password Authentication

- ✅ **Sign Up**: Create new accounts with email and password
- ✅ **Sign In**: Login with existing credentials
- ✅ **Error Handling**: Clear error messages for invalid inputs
- ✅ **Validation**: Email format and password length validation
- ✅ **Redirect**: Automatic redirect to dashboard after successful auth

### ❌ Currently Disabled

- ❌ **Google OAuth**: Requires Supabase configuration (see GOOGLE_OAUTH_SETUP.md)

## Testing Instructions

### 1. Test Sign Up (New Account)

1. **Navigate to**: http://localhost:3001/auth
2. **Click**: "Create account"
3. **Fill in**:
   - Full Name: "Test User"
   - Email: "test@yourdomain.com" (use a real email you can access)
   - Password: "password123" (minimum 6 characters)
4. **Click**: "Create account"
5. **Expected Result**:
   - Success message appears
   - May need to check email for confirmation link
   - Should redirect to dashboard or show confirmation message

### 2. Test Sign In (Existing Account)

1. **Navigate to**: http://localhost:3001/auth
2. **Make sure** you're in "Sign in" mode
3. **Fill in**:
   - Email: (same as used for sign up)
   - Password: (same as used for sign up)
4. **Click**: "Sign in"
5. **Expected Result**:
   - Success message appears
   - Redirects to dashboard at http://localhost:3001/dashboard

### 3. Test Error Handling

1. **Try invalid email**: "notanemail"
   - Should show validation error
2. **Try short password**: "123"
   - Should show "minimum 6 characters" error
3. **Try wrong credentials**:
   - Should show "Invalid login credentials" or similar

### 4. Test Dashboard Access

After successful login:

1. **Should redirect to**: http://localhost:3001/dashboard
2. **Should see**:
   - Analytics dashboard with charts
   - KPI cards showing metrics
   - Navigation sidebar
   - User profile/logout options

## Debug Pages

If authentication isn't working:

1. **Debug Info**: http://localhost:3001/debug
   - Shows environment variables
   - Tests Supabase connection
   - Displays connection status

2. **Test Auth**: http://localhost:3001/test-auth
   - Simple authentication testing interface
   - Shows detailed error messages
   - Useful for troubleshooting

## Common Issues & Solutions

### Issue: "Email not confirmed"

- **Solution**: Check your email for confirmation link
- **Alternative**: Check Supabase dashboard settings for email confirmation requirements

### Issue: "Invalid login credentials"

- **Solution**: Make sure you're using the exact email/password from sign up
- **Check**: Case sensitivity in email address

### Issue: "Network error" or "Failed to fetch"

- **Solution**: Check that Supabase URL and keys are correct in .env file
- **Check**: Internet connection and Supabase service status

### Issue: Stuck on auth page after successful login

- **Solution**: Check browser console for JavaScript errors
- **Check**: Network tab for failed API calls

## Environment Variables

Make sure these are set in your `.env` file:

```
VITE_SUPABASE_URL="https://mrbqryalljdqxwiihhvc.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Next Steps

1. **Test email/password authentication** using the steps above
2. **If working**: You have a fully functional app!
3. **If not working**: Use debug pages to identify issues
4. **For Google OAuth**: Follow GOOGLE_OAUTH_SETUP.md guide

## Support

If you encounter issues:

1. Check browser console for errors
2. Check network tab for failed requests
3. Visit debug pages for diagnostic information
4. Check Supabase dashboard for authentication logs
