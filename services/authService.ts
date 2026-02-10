
import { createClient } from '@supabase/supabase-js';

export interface User {
  fullName: string;
  identifier: string; // Mobile or Email
}

const USERS_KEY = 'bizmitra_users_v2';

// Supabase Configuration
// These should ideally be set in your environment
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY) 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;

interface StoredUser extends User {
  password: string;
}

/**
 * Handles Signup flow
 */
export const signUp = async (fullName: string, identifier: string, password: string): Promise<{ success: boolean; message: string; user?: User }> => {
  if (supabase) {
    try {
      // First check if user exists in our custom 'users' table
      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .eq('identifier', identifier)
        .single();

      if (existing) {
        return { success: false, message: 'An account with this mobile/email already exists.' };
      }

      const { error } = await supabase
        .from('users')
        .insert([{ full_name: fullName, identifier, password }]);

      if (error) throw error;

      return { 
        success: true, 
        message: 'Account created successfully!', 
        user: { fullName, identifier } 
      };
    } catch (err: any) {
      console.error('Supabase SignUp Error:', err);
      return { success: false, message: 'Could not connect to database. Please try again later.' };
    }
  }

  // Fallback to LocalStorage if Supabase is not configured
  const usersJson = localStorage.getItem(USERS_KEY);
  const users: Record<string, StoredUser> = usersJson ? JSON.parse(usersJson) : {};

  if (users[identifier]) {
    return { success: false, message: 'An account with this mobile/email already exists.' };
  }

  const newUser: StoredUser = { fullName, identifier, password };
  users[identifier] = newUser;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  return { 
    success: true, 
    message: 'Account created successfully (Local Storage)!', 
    user: { fullName, identifier } 
  };
};

/**
 * Handles Login flow
 */
export const login = async (identifier: string, password: string): Promise<{ success: boolean; message: string; user?: User }> => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('identifier', identifier)
        .eq('password', password)
        .single();

      if (error || !data) {
        return { success: false, message: 'Invalid credentials or user not found.' };
      }

      return { 
        success: true, 
        message: 'Welcome back!', 
        user: { fullName: data.full_name, identifier: data.identifier } 
      };
    } catch (err: any) {
      console.error('Supabase Login Error:', err);
      return { success: false, message: 'Database error. Please try again.' };
    }
  }

  // Fallback to LocalStorage
  const usersJson = localStorage.getItem(USERS_KEY);
  const users: Record<string, StoredUser> = usersJson ? JSON.parse(usersJson) : {};

  if (users[identifier] && users[identifier].password === password) {
    return { 
      success: true, 
      message: 'Welcome back!', 
      user: { fullName: users[identifier].fullName, identifier } 
    };
  }

  return { success: false, message: 'Incorrect mobile/email or password.' };
};

export const updateUserProfile = async (identifier: string, newFullName: string): Promise<{ success: boolean; message: string; user?: User }> => {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('users')
        .update({ full_name: newFullName })
        .eq('identifier', identifier);

      if (error) throw error;
      return { success: true, message: 'Profile updated!', user: { fullName: newFullName, identifier } };
    } catch (err) {
      console.error('Update Error:', err);
    }
  }

  const usersJson = localStorage.getItem(USERS_KEY);
  if (!usersJson) return { success: false, message: 'User database not found.' };
  
  const users: Record<string, StoredUser> = JSON.parse(usersJson);
  
  if (users[identifier]) {
    users[identifier].fullName = newFullName;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return { 
      success: true, 
      message: 'Profile updated!', 
      user: { fullName: newFullName, identifier } 
    };
  }
  
  return { success: false, message: 'User not found.' };
};
