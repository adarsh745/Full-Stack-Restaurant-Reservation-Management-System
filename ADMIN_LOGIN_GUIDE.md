# Admin Login Guide

## How Admin Access Works

Your system uses **email-based admin authentication**. The admin role is automatically assigned during registration based on the email address.

---

## 🔑 Admin Email Configuration

The admin email is defined in your `.env` file:

```
ADMIN_EMAIL=admin@tableharmony.com
```

**Important:** Only users who register with this exact email address will get admin privileges.

---

## 📝 How to Create an Admin Account

### Method 1: Register Through the Frontend (Recommended)

1. **Open your application** in the browser (http://localhost:5173)

2. **Click "Register" or "Sign Up"**

3. **Fill in the registration form:**
   - **Name**: Admin (or any name you prefer)
   - **Email**: `admin@tableharmony.com` (must match ADMIN_EMAIL in .env)
   - **Password**: Choose a secure password

4. **Submit the form**

5. **You're now an admin!** The system automatically detects the email and assigns admin role.

---

## 🔐 How to Login as Admin

### Step 1: Navigate to Login Page
- Open http://localhost:5173
- Click "Login" or "Sign In"

### Step 2: Enter Admin Credentials
- **Email**: `admin@tableharmony.com`
- **Password**: (the password you set during registration)

### Step 3: Click "Login"
- You'll be redirected to the **Admin Dashboard**
- You'll have access to admin-only features

---

## 🎯 Admin vs User Differences

### Regular User Can:
- ✅ View their own reservations
- ✅ Create new reservations
- ✅ Cancel their own reservations
- ❌ Cannot see other users' reservations
- ❌ Cannot manage tables
- ❌ Cannot view analytics

### Admin Can:
- ✅ View ALL reservations (from all users)
- ✅ Filter reservations by date
- ✅ Update reservation status
- ✅ Manage tables (add, edit, delete)
- ✅ View comprehensive analytics
- ✅ Access admin dashboard
- ✅ Everything a regular user can do

---

## 🛠️ Changing the Admin Email

If you want to use a different email for admin access:

1. **Open** `backend/.env`

2. **Change the ADMIN_EMAIL:**
   ```
   ADMIN_EMAIL=youremail@example.com
   ```

3. **Restart the backend server:**
   - Press `Ctrl+C` in the backend terminal
   - Run `nodemon server.js` again

4. **Register a new account** with the new admin email

---

## 🔍 Verify Admin Status

### Method 1: Check the Response After Login
When you login, the response includes your role:

```json
{
  "_id": "...",
  "name": "Admin",
  "email": "admin@reserva.com",
  "role": "admin",  // ← This should say "admin"
  "token": "..."
}
```

### Method 2: Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Type: `localStorage.getItem('userInfo')`
4. Look for `"role":"admin"`

### Method 3: Check Available Routes
- If you see "All Reservations" or "Manage Tables" in the navigation, you're an admin
- If you only see "My Reservations", you're a regular user

---

## 🚨 Troubleshooting

### Problem: "I registered with admin email but I'm still a regular user"

**Solution:**
1. Make sure the email **exactly matches** the ADMIN_EMAIL in .env
2. Check for typos (e.g., `admin@reserva.com` vs `admin@reserve.com`)
3. Email comparison is case-sensitive in some systems
4. Restart the backend server after changing .env

### Problem: "I forgot my admin password"

**Solution 1 - Reset via Database:**
```javascript
// Connect to MongoDB and run:
db.users.deleteOne({ email: "admin@reserva.com" })
// Then register again with the same email
```

**Solution 2 - Create New Admin:**
1. Change ADMIN_EMAIL in .env to a new email
2. Restart backend
3. Register with the new email

### Problem: "Admin routes are not showing"

**Solution:**
1. Clear browser cache and localStorage
2. Logout and login again
3. Check browser console for errors
4. Verify the token includes role: "admin"

---

## 📊 Admin Dashboard Features

Once logged in as admin, you'll have access to:

### 1. All Reservations Page
- View reservations from all users
- Filter by date
- See customer details (name, email)
- Update reservation status
- Cancel any reservation

### 2. Manage Tables (if implemented)
- Add new tables
- Edit table capacity
- Change table status (available/maintained)
- Delete tables

### 3. Analytics Dashboard (if implemented)
- Total reservations
- Revenue statistics
- Popular time slots
- Occupancy rates

---

## 🔐 Security Notes

### Current Security Features:
✅ Passwords are hashed with bcrypt
✅ JWT tokens for authentication
✅ Admin role assigned only to specific email
✅ Protected routes require authentication

### Best Practices:
1. **Use a strong password** for admin account
2. **Don't share** the admin email/password
3. **Keep .env file secure** (never commit to git)
4. **Change JWT_SECRET** in production
5. **Use environment variables** for sensitive data

---

## 🧪 Quick Test

### Test Admin Access:

1. **Register as admin:**
   ```
   Name: Admin User
   Email: admin@reserva.com
   Password: Admin@123
   ```

2. **Login:**
   ```
   Email: admin@reserva.com
   Password: Admin@123
   ```

3. **Verify admin access:**
   - Check if you can see "All Reservations"
   - Try to view reservations from other users
   - Check if you have additional menu options

---

## 📱 API Endpoints

### Register (Auto-assigns admin role if email matches)
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@reserva.com",
  "password": "YourPassword123"
}
```

**Response:**
```json
{
  "_id": "...",
  "name": "Admin User",
  "email": "admin@reserva.com",
  "role": "admin",  // ← Automatically set
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@reserva.com",
  "password": "YourPassword123"
}
```

**Response:**
```json
{
  "_id": "...",
  "name": "Admin User",
  "email": "admin@reserva.com",
  "role": "admin",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 🎯 Summary

**To login as admin:**

1. ✅ Make sure `ADMIN_EMAIL=admin@reserva.com` is in your `.env` file
2. ✅ Register a new account with email: `admin@reserva.com`
3. ✅ Login with that email and password
4. ✅ You now have admin access!

**The system automatically:**
- Detects the admin email during registration
- Assigns `role: "admin"` to that user
- Grants access to admin-only routes and features

---

## 💡 Pro Tips

1. **Create admin first:** Register the admin account before creating regular user accounts

2. **Test with multiple users:** Create one admin and one regular user to test different access levels

3. **Check the role:** Always verify the role in the login response to confirm admin status

4. **Secure the .env:** Never commit your `.env` file to version control

5. **Use strong passwords:** Especially for admin accounts

---

## 📞 Need Help?

If you're still having issues:
1. Check the backend console for errors
2. Check the browser console for frontend errors
3. Verify the ADMIN_EMAIL in .env matches your registration email exactly
4. Make sure the backend server restarted after changing .env
5. Clear browser cache and localStorage

---

**You're all set! Register with `admin@reserva.com` and you'll have full admin access.** 🎉
