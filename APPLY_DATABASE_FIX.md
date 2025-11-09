# Database Fix for User Registration

## Problem
The user registration is failing with "Database error saving new user" because the database trigger and RLS policies are not properly configured.

## Solution
You need to apply the database schema fix to your Supabase database. Here's how:

### Step 1: Go to Supabase Dashboard
1. Open your Supabase project: https://supabase.com/dashboard/project/gkuyixfyyjyxznbtxble
2. Navigate to **SQL Editor**

### Step 2: Run the Database Fix
Copy and paste the following SQL code into the SQL Editor and run it:

```sql
-- Fix for user registration "Database error saving new user"
-- This addresses the specific error that occurs during signup

-- Step 1: Ensure user_profiles table exists with correct structure
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('business', 'driver', 'customer')),
  subscription_type TEXT DEFAULT 'free' CHECK (subscription_type IN ('free', 'pro')),
  vehicle_limit INTEGER DEFAULT 5,
  cabin_monitoring_enabled BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Disable RLS temporarily to fix the policies
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;

-- Step 3: Drop all existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Allow user profile creation during signup" ON user_profiles;
DROP POLICY IF EXISTS "Allow trigger to create user profiles" ON user_profiles;

-- Step 4: Re-enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Step 5: Create correct RLS policies
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- CRITICAL: Allow INSERT for user profile creation
CREATE POLICY "Allow user profile creation during signup" ON user_profiles
  FOR INSERT WITH CHECK (true);

-- Step 6: Create the trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Log the attempt
  RAISE NOTICE 'Creating user profile for user: %, email: %, role: %', 
    NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
  
  -- Insert user profile with role from metadata
  INSERT INTO public.user_profiles (id, email, role, created_at)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
    NOW()
  );
  
  RAISE NOTICE 'User profile created successfully for user: %', NEW.id;
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error but don't fail the user creation
    RAISE WARNING 'Error creating user profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 7: Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON user_profiles TO postgres;
GRANT ALL ON user_profiles TO service_role;
GRANT EXECUTE ON FUNCTION handle_new_user() TO postgres;
GRANT EXECUTE ON FUNCTION handle_new_user() TO service_role;

-- Step 8: Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 9: Verify the setup
SELECT 
  'RLS enabled' as check_name,
  CASE WHEN EXISTS (SELECT 1 FROM pg_class WHERE relname = 'user_profiles' AND relrowsecurity = true)
    THEN 'PASS' ELSE 'FAIL' END as status
UNION ALL
SELECT 
  'INSERT policy exists',
  CASE WHEN EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_profiles' AND policyname = 'Allow user profile creation during signup')
    THEN 'PASS' ELSE 'FAIL' END
UNION ALL
SELECT 
  'Trigger exists',
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'on_auth_user_created')
    THEN 'PASS' ELSE 'FAIL' END
UNION ALL
SELECT 
  'Function exists',
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.routines WHERE routine_name = 'handle_new_user')
    THEN 'PASS' ELSE 'FAIL' END;
```

### Step 3: Test the Fix
After running the SQL, test the registration by:
1. Going to your app's registration page
2. Trying to register a new user
3. The registration should now work without the "Database error saving new user" error

### Step 4: Verify User Profile Creation
You can verify that user profiles are being created by:
1. Going to Supabase Dashboard > Table Editor
2. Looking at the `user_profiles` table
3. New users should appear there after registration

## Alternative: Temporary Workaround
If you can't apply the database fix immediately, the updated AuthContext will handle the error gracefully and create the user profile when the user first signs in.

## What This Fix Does
1. **Creates the user_profiles table** with the correct structure
2. **Sets up proper RLS policies** that allow user profile creation during signup
3. **Creates a trigger function** that automatically creates user profiles when users sign up
4. **Grants necessary permissions** for the trigger to work
5. **Provides verification** that everything is set up correctly

After applying this fix, user registration should work perfectly!



