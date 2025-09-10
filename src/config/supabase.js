import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace these with your actual Supabase project URL and anon key
const SUPABASE_URL = 'https://bmjzgdxhkitpbimbcyvn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJtanpnZHhoa2l0cGJpbWJjeXZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MTQxOTgsImV4cCI6MjA3MjQ5MDE5OH0.QvBLn0ts50NOeHLHezGrCWXQMjljv0bZ7rJstXKCrt4';

// Create Supabase client with React Native specific configuration
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Set custom session refresh intervals
    flowType: 'pkce',
  },
  global: {
    headers: {
      'x-application-name': 'wall-nyc-mobile',
    },
  },
});

// Auth helper functions
export const authAPI = {
  // Sign in with email and password
  signIn: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });
      
      if (error) {
        // Handle specific error messages
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('Please verify your email address before signing in. Check your inbox for a confirmation email.');
        } else if (error.message.includes('Too many requests')) {
          throw new Error('Too many login attempts. Please wait a few minutes before trying again.');
        } else {
          throw error;
        }
      }
      
      return { user: data.user, session: data.session, error: null };
    } catch (error) {
      return { user: null, session: null, error: error.message };
    }
  },

  // Sign up with email and password
  signUp: async (email, password, userData = {}) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          data: {
            full_name: userData.full_name || '',
            display_name: userData.display_name || userData.full_name?.split(' ')[0] || '',
            ...userData,
          },
          // Optional: Redirect URL for email confirmation
          // emailRedirectTo: 'your-app://email-confirmed',
        },
      });
      
      if (error) {
        // Handle specific error messages
        if (error.message.includes('User already registered')) {
          throw new Error('An account with this email already exists. Please sign in instead.');
        } else if (error.message.includes('Password should be at least')) {
          throw new Error('Password must be at least 6 characters long.');
        } else if (error.message.includes('Signup requires a valid password')) {
          throw new Error('Please enter a valid password.');
        } else if (error.message.includes('Unable to validate email address')) {
          throw new Error('Please enter a valid email address.');
        } else {
          throw error;
        }
      }
      
      return { user: data.user, session: data.session, error: null };
    } catch (error) {
      return { user: null, session: null, error: error.message };
    }
  },

  // Sign out
  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        throw error;
      }
      
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // Get current session
  getSession: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        throw error;
      }
      
      return { session, error: null };
    } catch (error) {
      return { session: null, error: error.message };
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        throw error;
      }
      
      return { user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  },

  // Reset password
  resetPassword: async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.toLowerCase().trim(),
        {
          redirectTo: 'wallnyc://reset-password', // Deep link for your app
        }
      );
      
      if (error) {
        if (error.message.includes('Unable to validate email address')) {
          throw new Error('Please enter a valid email address.');
        } else if (error.message.includes('User not found')) {
          throw new Error('No account found with this email address.');
        } else {
          throw error;
        }
      }
      
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // Update user profile
  updateProfile: async (updates) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: updates,
      });
      
      if (error) {
        throw error;
      }
      
      return { user: data.user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  },

  // Resend confirmation email
  resendConfirmation: async (email) => {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.toLowerCase().trim(),
      });
      
      if (error) {
        throw error;
      }
      
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // Listen to auth state changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
  },

  // Refresh session
  refreshSession: async () => {
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        throw error;
      }
      
      return { session: data.session, user: data.user, error: null };
    } catch (error) {
      return { session: null, user: null, error: error.message };
    }
  },
};

// Database helper functions
export const dbAPI = {
  // Create user profile
  createUserProfile: async (userId, profileData) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert([
          {
            id: userId,
            full_name: profileData.full_name || '',
            display_name: profileData.display_name || '',
            avatar_url: profileData.avatar_url || null,
            bio: profileData.bio || null,
            phone: profileData.phone || null,
            date_of_birth: profileData.date_of_birth || null,
            location: profileData.location || null,
            preferences: profileData.preferences || {},
            is_verified: false,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();
      
      if (error) {
        // Handle duplicate user profile (user already exists)
        if (error.code === '23505') {
          console.log('User profile already exists, fetching existing profile');
          return await dbAPI.getUserProfile(userId);
        }
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Get user profile
  getUserProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          // No profile found
          return { data: null, error: 'Profile not found' };
        }
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Update user profile
  updateUserProfile: async (userId, updates) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Delete user profile
  deleteUserProfile: async (userId) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);
      
      if (error) {
        throw error;
      }
      
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // Get user activity logs (optional)
  getUserActivity: async (userId, limit = 50) => {
    try {
      const { data, error } = await supabase
        .from('user_activity')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) {
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Log user activity (optional)
  logUserActivity: async (userId, activityType, metadata = {}) => {
    try {
      const { data, error } = await supabase
        .from('user_activity')
        .insert([
          {
            user_id: userId,
            activity_type: activityType,
            metadata: metadata,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },
};