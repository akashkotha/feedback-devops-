# MongoDB Atlas Setup Guide

## ⚠️ Important: IP Whitelist Configuration Required

If you're seeing connection errors like:
```
MongoServerError: connection error
https://www.mongodb.com/docs/atlas/security-whitelist/
```

This means your current IP address needs to be whitelisted in MongoDB Atlas.

## How to Fix the Connection Issue

### Option 1: Whitelist Your Current IP (Recommended for Development)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Log in to your account
3. Select your project: **student-feedback**
4. Click on **"Network Access"** in the left sidebar
5. Click **"Add IP Address"**
6. Choose one of these options:
   - **Add Current IP Address** (recommended for development)
   - **Allow Access from Anywhere** (0.0.0.0/0) - use with caution, only for testing

### Option 2: Allow Access from Anywhere (For Testing Only)

1. Go to MongoDB Atlas → Network Access
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere"
4. Click "Confirm"

> **⚠️ Security Warning**: Allowing access from anywhere (0.0.0.0/0) is convenient for development but not recommended for production. Always restrict access to specific IP addresses in production environments.

## Verify the Connection String

Your connection string in `.env` should look like this:

```
MONGODB_URI=mongodb+srv://akashkotha9_db_user:45h6dmO2MuRDACFM@student-feedback.bcsyay5.mongodb.net/student-feedback?retryWrites=true&w=majority
```

Make sure:
- ✅ Username is correct: `akashkotha9_db_user`
- ✅ Password is correct (no special characters need escaping)
- ✅ Cluster name is correct: `student-feedback.bcsyay5.mongodb.net`
- ✅ Database name is specified: `student-feedback`

## Testing the Connection

After whitelisting your IP, restart the server:

```bash
cd backend
npm start
```

You should see:
```
✅ Connected to MongoDB Atlas successfully!
📊 Database: student-feedback
🔗 Mongoose connected to MongoDB Atlas
```

## Troubleshooting

### Connection Timeout
- **Cause**: IP not whitelisted or firewall blocking connection
- **Solution**: Add your IP to MongoDB Atlas Network Access

### Authentication Failed
- **Cause**: Incorrect username or password
- **Solution**: Verify credentials in MongoDB Atlas → Database Access

### Database Not Found
- **Cause**: Database name not specified in connection string
- **Solution**: Add `/student-feedback` before the query parameters

## Next Steps

Once connected successfully:
1. Test POST endpoint to create feedback
2. Test GET endpoint to retrieve feedback
3. Verify data persists in MongoDB Atlas dashboard
4. Check the Collections tab to see your feedback documents

## MongoDB Atlas Dashboard

To view your data in MongoDB Atlas:
1. Go to your cluster
2. Click "Browse Collections"
3. Select database: `student-feedback`
4. Select collection: `feedbacks`
5. View all stored feedback documents
