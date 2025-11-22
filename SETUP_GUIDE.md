# Quick Setup Guide for Salihu Stuckateur Time Tracking System

## ✅ What's Already Done

1. ✅ Next.js 14 project created with TypeScript
2. ✅ All dependencies installed (Supabase, TailwindCSS, Shadcn/UI)
3. ✅ Development server running at http://localhost:3000
4. ✅ Environment variables configured
5. ✅ All pages and components created
6. ✅ Authentication system implemented
7. ✅ Server actions for both admin and worker roles

## 🔧 Next Steps - Database Setup

### Step 1: Create Database Tables in Supabase

1. Go to your Supabase project: https://supabase.com/dashboard/project/iezrzvinegfdvmzfhvnc
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire content from `c:\salihu\supabase-schema.sql`
5. Paste it into the SQL editor
6. Click **Run** to execute the SQL

This will create:
- `profiles` table (for users with roles)
- `projects` table (for work projects)
- `time_logs` table (for time tracking)
- All necessary indexes and security policies
- Triggers for auto-updating timestamps

### Step 2: Create Your First Admin User

**Option A: Via Supabase Dashboard**
1. In Supabase Dashboard, go to **Authentication** → **Users**
2. Click **Add User**
3. Enter:
   - Email: `admin@salihu.com` (or your preferred email)
   - Password: Choose a secure password
   - Auto Confirm User: ✅ Yes
4. Click **Create User**
5. Copy the User ID that appears

**Then run this SQL to create the admin profile:**
```sql
INSERT INTO public.profiles (id, email, full_name, role, is_active)
VALUES (
  'PASTE_USER_ID_HERE',
  'admin@salihu.com',
  'Admin User',
  'admin',
  true
);
```

**Option B: Quick SQL Method**
You can also use Supabase's `auth.admin.create_user` function, but the dashboard method is simpler.

### Step 3: Create Sample Projects (Optional)

To make testing easier, add some sample projects:

```sql
INSERT INTO public.projects (name, description, is_active) VALUES
  ('Building Construction', 'Main construction work', true),
  ('Renovation Work', 'Building renovation projects', true),
  ('Interior Finishing', 'Interior finishing work', true);
```

## 🚀 How to Use the Application

### Access the Application
1. Open http://localhost:3000 in your browser
2. You'll be redirected to the login page

### Login as Admin
1. Email: `admin@salihu.com` (or the email you created)
2. Password: Your admin password
3. Click **Sign in**
4. You'll be redirected to `/admin/dashboard`

### Admin Tasks

**Create Workers:**
1. Go to **Workers** tab
2. Click **Add Worker**
3. Fill in:
   - Full Name
   - Email
   - Phone (optional)
   - Password (leave empty for auto-generate)
4. Click **Create Worker**

**Create Projects:**
1. Go to **Projects** tab
2. Click **Add Project**
3. Fill in project name and description
4. Click **Create Project**

**View Time Logs:**
1. Go to **Logs** tab
2. Use filters to narrow down logs by:
   - Worker
   - Project
   - Date
3. Click **Export CSV** to download logs

### Worker Login and Usage

**Login:**
1. Use worker email and password
2. You'll be redirected to `/worker/home`

**Start Work Session:**
1. Select a project from dropdown
2. Click **Start Work**
3. Timer starts automatically

**Finish Work Session:**
1. Click **Finish Work**
2. Total hours are automatically calculated
3. Log is saved to database

**View Work History:**
1. Click **My Logs** in the navigation
2. See all completed work sessions

## 📱 Features Overview

### Worker Features
- ✅ Clock in/out with one click
- ✅ Real-time elapsed time display
- ✅ Project selection for each session
- ✅ Complete work history with hours
- ✅ Mobile-responsive design

### Admin Features
- ✅ Dashboard with statistics
- ✅ Worker management (create, edit, disable, delete)
- ✅ Project management (create, edit, disable, delete)
- ✅ View all time logs with filters
- ✅ Export logs to CSV
- ✅ Auto-generate worker passwords

## 🔒 Security Features

- ✅ Row Level Security (RLS) on all tables
- ✅ Role-based access control (admin vs worker)
- ✅ JWT authentication with HTTP-only cookies
- ✅ Server-side validation on all actions
- ✅ Secure password hashing (handled by Supabase)

## 🎨 Design Highlights

- **Professional UI**: Clean blue/gray theme
- **Responsive**: Works on desktop, tablet, and mobile
- **Accessible**: Built with Radix UI primitives
- **Modern**: Gradient backgrounds, shadows, animations
- **Intuitive**: Clear navigation and visual feedback

## 🐛 Troubleshooting

**Login Issues:**
- Verify user exists in both `auth.users` and `profiles` table
- Check that `is_active = true` for the user
- Make sure email and password are correct

**"Not authenticated" errors:**
- Ensure RLS policies are created (run the schema SQL)
- Check that user role is set correctly in `profiles` table

**Workers can't see projects:**
- Make sure projects exist and `is_active = true`
- Check that worker is authenticated properly

**Can't create workers as admin:**
- Verify admin user has `role = 'admin'` in profiles table
- Check Supabase service role key is set in `.env.local`

## 📊 Database Structure

```
auth.users (Supabase managed)
    ↓
profiles (id → auth.users.id)
    - role: 'admin' | 'worker'
    - is_active: boolean
    
projects
    - name, description
    - is_active: boolean
    
time_logs
    - worker_id → profiles.id
    - project_id → projects.id
    - start_time, end_time, total_hours
```

## 🎯 Next Steps for Production

1. **Deploy to Vercel:**
   - `npm run build`
   - Connect GitHub repo to Vercel
   - Set environment variables in Vercel

2. **Email Setup:**
   - Configure Supabase email templates
   - Set up password reset flows

3. **Add More Features:**
   - Overtime calculations
   - Break time tracking
   - Detailed reports
   - Email notifications

## 📞 Support

The application is fully functional and ready to use!

If you encounter any issues:
1. Check the terminal for error messages
2. Verify database tables are created
3. Ensure environment variables are set correctly

---

**Your application is running at: http://localhost:3000**

**Default Admin Credentials:**
- Email: admin@salihu.com (or what you created)
- Password: [Your secure password]

Enjoy your new time tracking system! 🎉
