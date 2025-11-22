# How to Create Admin User in Supabase

## ⚠️ Important: Two Methods Available

### Method 1: Using Supabase Dashboard (RECOMMENDED - EASIEST)

This is the simplest method that works every time:

#### Step 1: Create User via Dashboard
1. Go to https://supabase.com/dashboard/project/iezrzvinegfdvmzfhvnc
2. Click **Authentication** in left sidebar
3. Click **Users** tab
4. Click **Add User** button (green button, top right)
5. Fill in the form:
   - **Email**: `admin@salihu.com`
   - **Password**: `Admin123!` (or your preferred password)
   - **Auto Confirm User**: ✅ **Check this box** (IMPORTANT!)
6. Click **Create User**
7. You'll see the user appear in the list - **COPY THE USER ID**

#### Step 2: Create Profile via SQL Editor
1. Click **SQL Editor** in left sidebar
2. Click **New Query**
3. Paste this SQL (replace USER_ID with the ID you copied):

```sql
INSERT INTO public.profiles (id, email, full_name, role, is_active)
VALUES (
  'USER_ID_HERE',  -- Replace with the actual user ID from step 1
  'admin@salihu.com',
  'Admin User',
  'admin',
  true
);
```

4. Click **Run**
5. Done! ✅

---

### Method 2: Using SQL Script (Advanced)

If you prefer SQL, follow these steps:

#### Step 1: Run the Admin Creation Script
1. Go to **SQL Editor** in Supabase Dashboard
2. Open the file `c:\salihu\create-admin-user.sql`
3. **IMPORTANT**: Change the password on line 30:
   ```sql
   crypt('Admin123!', gen_salt('bf')),  -- Change Admin123! to your password
   ```
4. Copy the entire script
5. Paste into Supabase SQL Editor
6. Click **Run**
7. You should see: "Admin user created successfully with ID: [some-uuid]"

#### Step 2: Verify User Creation
Run this query to verify:
```sql
SELECT 
  u.id,
  u.email,
  p.full_name,
  p.role,
  p.is_active
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'admin@salihu.com';
```

You should see your admin user with role = 'admin'.

---

## 🔐 Default Credentials

After creation, you can login with:
- **Email**: `admin@salihu.com`
- **Password**: `Admin123!` (or whatever you set)

## ✅ Test Your Login

1. Go to http://localhost:3000
2. Enter your admin credentials
3. You should be redirected to `/admin/dashboard`
4. You should see the admin navigation with Dashboard, Workers, Projects, and Logs

---

## 🐛 Troubleshooting

### Error: "User already exists"
If you see this error, the user might already exist. Try:

1. **Delete existing user:**
```sql
-- Find the user ID first
SELECT id FROM auth.users WHERE email = 'admin@salihu.com';

-- Delete from profiles (using the ID from above)
DELETE FROM public.profiles WHERE email = 'admin@salihu.com';

-- Delete from auth.users
DELETE FROM auth.users WHERE email = 'admin@salihu.com';
```

2. Then run the creation script again

### Error: "relation auth.users does not exist"
This means you need to use Method 1 (Dashboard method) as you don't have direct access to auth tables.

### Login fails with "Invalid credentials"
1. Make sure you're using the exact email and password you set
2. Check that the profile was created:
```sql
SELECT * FROM public.profiles WHERE email = 'admin@salihu.com';
```

### Redirected to worker page instead of admin page
1. Check the user's role:
```sql
SELECT role FROM public.profiles WHERE email = 'admin@salihu.com';
```
2. If it's not 'admin', update it:
```sql
UPDATE public.profiles 
SET role = 'admin' 
WHERE email = 'admin@salihu.com';
```

---

## 📝 Create Additional Worker Users (After Admin is Set Up)

Once you have admin access, you can create workers directly from the web app:

1. Login as admin
2. Go to **Workers** tab
3. Click **Add Worker**
4. Fill in worker details
5. Leave password empty for auto-generation
6. Click **Create Worker**

Much easier! 😊

---

## 🎯 Quick Summary

**Easiest Method:**
1. Supabase Dashboard → Authentication → Add User
2. Set email, password, check "Auto Confirm"
3. Copy the user ID
4. SQL Editor → Insert profile with that ID
5. Done!

**Login at:** http://localhost:3000

**Credentials:**
- Email: admin@salihu.com
- Password: [whatever you set]

---

Need help? The server is running at http://localhost:3000 and ready to go! 🚀
