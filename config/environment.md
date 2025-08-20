# Environment Variables Required

Create a `.env` file in the root directory with the following variables:

```
JWT_SECRET=your_jwt_secret_key_here
EMAIL_PASSWORD=your_gmail_app_password_here
```

## Email Configuration

To use the email functionality, you need to:

1. **Enable 2-Factor Authentication** on your Gmail account (deepakkumawat1751@gmail.com)

2. **Generate an App Password**:
   - Go to Google Account settings
   - Navigate to Security
   - Under "2-Step Verification", click on "App passwords"
   - Generate a new app password for "Mail"
   - Use this password in the EMAIL_PASSWORD environment variable

3. **Set the EMAIL_PASSWORD** in your `.env` file with the generated app password

## Important Notes

- Never commit your `.env` file to version control
- The app password is different from your regular Gmail password
- Make sure your Gmail account has "Less secure app access" enabled or use app passwords 