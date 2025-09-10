// import React, { createContext, useContext, useEffect, useState } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { authAPI, dbAPI } from '../config/supabase';

// const AuthContext = createContext({
//   user: null,
//   session: null,
//   userProfile: null,
//   loading: true,
//   signIn: async () => {},
//   signUp: async () => {},
//   signOut: async () => {},
//   resetPassword: async () => {},
//   updateUserProfile: async () => {},
//   refreshSession: async () => {},
// });

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

// // Session management constants
// const SESSION_KEY = 'user_session';
// const SESSION_EXPIRY_KEY = 'session_expiry';
// const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [session, setSession] = useState(null);
//   const [userProfile, setUserProfile] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Session management helpers
//   const saveSessionToStorage = async (sessionData) => {
//     try {
//       const expiryTime = Date.now() + SESSION_DURATION;
//       await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
//       await AsyncStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
//     } catch (error) {
//       console.error('Error saving session to storage:', error);
//     }
//   };

//   const getSessionFromStorage = async () => {
//     try {
//       const sessionData = await AsyncStorage.getItem(SESSION_KEY);
//       const expiryTime = await AsyncStorage.getItem(SESSION_EXPIRY_KEY);

//       if (!sessionData || !expiryTime) {
//         return null;
//       }

//       // Check if session has expired
//       if (Date.now() > parseInt(expiryTime)) {
//         // Session expired, clear storage
//         await clearSessionFromStorage();
//         return null;
//       }

//       return JSON.parse(sessionData);
//     } catch (error) {
//       console.error('Error getting session from storage:', error);
//       return null;
//     }
//   };

//   const clearSessionFromStorage = async () => {
//     try {
//       await AsyncStorage.multiRemove([SESSION_KEY, SESSION_EXPIRY_KEY]);
//     } catch (error) {
//       console.error('Error clearing session from storage:', error);
//     }
//   };

//   const updateSessionExpiry = async () => {
//     try {
//       const expiryTime = Date.now() + SESSION_DURATION;
//       await AsyncStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
//     } catch (error) {
//       console.error('Error updating session expiry:', error);
//     }
//   };

//   // Load user profile
//   const loadUserProfile = async (userId) => {
//     try {
//       const { data: profile, error } = await dbAPI.getUserProfile(userId);
      
//       if (error) {
//         console.log('No user profile found, this is normal for new users');
//         return null;
//       }
      
//       setUserProfile(profile);
//       return profile;
//     } catch (error) {
//       console.error('Error loading user profile:', error);
//       return null;
//     }
//   };

//   // Create user profile for new users
//   const createUserProfile = async (userId, userData) => {
//     try {
//       const profileData = {
//         full_name: userData.full_name || '',
//         display_name: userData.display_name || userData.full_name?.split(' ')[0] || '',
//         avatar_url: userData.avatar_url || null,
//         bio: userData.bio || null,
//         phone: userData.phone || null,
//         date_of_birth: userData.date_of_birth || null,
//         location: userData.location || null,
//         preferences: userData.preferences || {},
//       };

//       const { data: profile, error } = await dbAPI.createUserProfile(userId, profileData);
      
//       if (!error && profile) {
//         setUserProfile(profile);
//         return profile;
//       }
//     } catch (error) {
//       console.error('Error creating user profile:', error);
//     }
//     return null;
//   };

//   // Initialize auth state
//   useEffect(() => {
//     let mounted = true;

//     const initializeAuth = async () => {
//       try {
//         setLoading(true);

//         // First, try to get session from local storage
//         const storedSession = await getSessionFromStorage();
        
//         if (storedSession) {
//           // Verify stored session is still valid with Supabase
//           const { session: currentSession, error } = await authAPI.getSession();
          
//           if (!error && currentSession && currentSession.user.id === storedSession.user.id) {
//             // Session is valid, use it
//             if (mounted) {
//               setSession(currentSession);
//               setUser(currentSession.user);
//               await loadUserProfile(currentSession.user.id);
//               // Update session expiry since user is active
//               await updateSessionExpiry();
//             }
//           } else {
//             // Stored session is invalid, clear it
//             await clearSessionFromStorage();
//           }
//         } else {
//           // No stored session, check Supabase directly
//           const { session: currentSession, error } = await authAPI.getSession();
          
//           if (!error && currentSession) {
//             if (mounted) {
//               setSession(currentSession);
//               setUser(currentSession.user);
//               await loadUserProfile(currentSession.user.id);
//               // Save valid session to storage
//               await saveSessionToStorage(currentSession);
//             }
//           }
//         }
//       } catch (error) {
//         console.error('Error initializing auth:', error);
//       } finally {
//         if (mounted) {
//           setLoading(false);
//         }
//       }
//     };

//     initializeAuth();

//     // Listen for auth changes from Supabase
//     const { data: { subscription } } = authAPI.onAuthStateChange(
//       async (event, session) => {
//         console.log('Auth event:', event, session?.user?.email);
        
//         if (mounted) {
//           if (session) {
//             setSession(session);
//             setUser(session.user);
//             await loadUserProfile(session.user.id);
//             await saveSessionToStorage(session);
//           } else {
//             setSession(null);
//             setUser(null);
//             setUserProfile(null);
//             await clearSessionFromStorage();
//           }
//           setLoading(false);
//         }
//       }
//     );

//     return () => {
//       mounted = false;
//       subscription?.unsubscribe();
//     };
//   }, []);

//   // Check session validity periodically
//   useEffect(() => {
//     if (!user || !session) return;

//     const checkSessionValidity = async () => {
//       const expiryTime = await AsyncStorage.getItem(SESSION_EXPIRY_KEY);
      
//       if (expiryTime && Date.now() > parseInt(expiryTime)) {
//         // Session expired, sign out user
//         console.log('Session expired, signing out user');
//         await signOut();
//       }
//     };

//     // Check session every 5 minutes
//     const interval = setInterval(checkSessionValidity, 5 * 60 * 1000);
    
//     return () => clearInterval(interval);
//   }, [user, session]);

//   const signIn = async (email, password) => {
//     try {
//       setLoading(true);
//       const { user, session, error } = await authAPI.signIn(email, password);
      
//       if (error) {
//         throw new Error(error);
//       }

//       if (user && session) {
//         setUser(user);
//         setSession(session);
        
//         // Load or create user profile
//         let profile = await loadUserProfile(user.id);
        
//         // Save session to local storage
//         await saveSessionToStorage(session);
        
//         return { user, session, profile, error: null };
//       }

//       return { user: null, session: null, profile: null, error: 'Authentication failed' };
//     } catch (error) {
//       console.error('Sign in error:', error.message);
//       return { user: null, session: null, profile: null, error: error.message };
//     } finally {
//       setLoading(false);
//     }
//   };

//   const signUp = async (email, password, userData = {}) => {
//     try {
//       setLoading(true);
//       const { user, session, error } = await authAPI.signUp(email, password, userData);
      
//       if (error) {
//         throw new Error(error);
//       }

//       // Handle the case where email confirmation is required
//       if (user && !session) {
//         // Email confirmation required, user will be null until confirmed
//         return { user, session: null, profile: null, error: null };
//       }

//       if (user && session) {
//         setUser(user);
//         setSession(session);
        
//         // Create user profile for new user
//         const profile = await createUserProfile(user.id, userData);
        
//         // Save session to local storage
//         await saveSessionToStorage(session);
        
//         return { user, session, profile, error: null };
//       }

//       return { user: null, session: null, profile: null, error: null };
//     } catch (error) {
//       console.error('Sign up error:', error.message);
//       return { user: null, session: null, profile: null, error: error.message };
//     } finally {
//       setLoading(false);
//     }
//   };

//   const signOut = async () => {
//     try {
//       setLoading(true);
//       const { error } = await authAPI.signOut();
      
//       // Clear local state and storage regardless of API call result
//       setUser(null);
//       setSession(null);
//       setUserProfile(null);
//       await clearSessionFromStorage();
      
//       if (error) {
//         console.warn('Error during sign out:', error);
//         // Don't throw error since we've already cleared local state
//       }
      
//       return { error: null };
//     } catch (error) {
//       console.error('Sign out error:', error.message);
//       return { error: error.message };
//     } finally {
//       setLoading(false);
//     }
//   };

//   const resetPassword = async (email) => {
//     try {
//       const { error } = await authAPI.resetPassword(email);
      
//       if (error) {
//         throw new Error(error);
//       }
      
//       return { error: null };
//     } catch (error) {
//       console.error('Reset password error:', error.message);
//       return { error: error.message };
//     }
//   };

//   const updateUserProfile = async (updates) => {
//     try {
//       if (!user) {
//         throw new Error('No authenticated user');
//       }

//       const { data: updatedProfile, error } = await dbAPI.updateUserProfile(
//         user.id,
//         updates
//       );
      
//       if (error) {
//         throw new Error(error);
//       }

//       if (updatedProfile) {
//         setUserProfile(updatedProfile);
//       }
      
//       return { profile: updatedProfile, error: null };
//     } catch (error) {
//       console.error('Update profile error:', error.message);
//       return { profile: null, error: error.message };
//     }
//   };

//   const refreshSession = async () => {
//     try {
//       const { session: newSession, error } = await authAPI.getSession();
      
//       if (error || !newSession) {
//         // Session is invalid, sign out
//         await signOut();
//         return { session: null, error: 'Session expired' };
//       }

//       setSession(newSession);
//       setUser(newSession.user);
//       await saveSessionToStorage(newSession);
      
//       return { session: newSession, error: null };
//     } catch (error) {
//       console.error('Refresh session error:', error.message);
//       return { session: null, error: error.message };
//     }
//   };

//   const value = {
//     user,
//     session,
//     userProfile,
//     loading,
//     signIn,
//     signUp,
//     signOut,
//     resetPassword,
//     updateUserProfile,
//     refreshSession,
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, dbAPI } from '../config/supabase';
import { AppState } from 'react-native';

const AuthContext = createContext({
  user: null,
  session: null,
  userProfile: null,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  resetPassword: async () => {},
  updateUserProfile: async () => {},
  refreshSession: async () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Session management constants
const SESSION_KEY = 'user_session';
const SESSION_EXPIRY_KEY = 'session_expiry';
const LAST_ACTIVITY_KEY = 'last_activity';
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
const INACTIVITY_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours of inactivity before logout

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Session management helpers
  const saveSessionToStorage = async (sessionData) => {
    try {
      const currentTime = Date.now();
      const expiryTime = currentTime + SESSION_DURATION;
      
      await AsyncStorage.multiSet([
        [SESSION_KEY, JSON.stringify(sessionData)],
        [SESSION_EXPIRY_KEY, expiryTime.toString()],
        [LAST_ACTIVITY_KEY, currentTime.toString()]
      ]);
    } catch (error) {
      console.error('Error saving session to storage:', error);
    }
  };

  const getSessionFromStorage = async () => {
    try {
      const [[, sessionData], [, expiryTime], [, lastActivity]] = await AsyncStorage.multiGet([
        SESSION_KEY,
        SESSION_EXPIRY_KEY,
        LAST_ACTIVITY_KEY
      ]);

      if (!sessionData || !expiryTime || !lastActivity) {
        return null;
      }

      const currentTime = Date.now();
      const expiry = parseInt(expiryTime);
      const lastActivityTime = parseInt(lastActivity);

      // Check if session has expired
      if (currentTime > expiry) {
        console.log('Session expired due to time limit');
        await clearSessionFromStorage();
        return null;
      }

      // Check if session has expired due to inactivity
      if (currentTime - lastActivityTime > INACTIVITY_TIMEOUT) {
        console.log('Session expired due to inactivity');
        await clearSessionFromStorage();
        return null;
      }

      return JSON.parse(sessionData);
    } catch (error) {
      console.error('Error getting session from storage:', error);
      return null;
    }
  };

  const clearSessionFromStorage = async () => {
    try {
      await AsyncStorage.multiRemove([SESSION_KEY, SESSION_EXPIRY_KEY, LAST_ACTIVITY_KEY]);
    } catch (error) {
      console.error('Error clearing session from storage:', error);
    }
  };

  const updateLastActivity = async () => {
    try {
      const currentTime = Date.now().toString();
      await AsyncStorage.setItem(LAST_ACTIVITY_KEY, currentTime);
    } catch (error) {
      console.error('Error updating last activity:', error);
    }
  };

  const extendSession = async () => {
    try {
      const currentTime = Date.now();
      const newExpiryTime = currentTime + SESSION_DURATION;
      
      await AsyncStorage.multiSet([
        [SESSION_EXPIRY_KEY, newExpiryTime.toString()],
        [LAST_ACTIVITY_KEY, currentTime.toString()]
      ]);
    } catch (error) {
      console.error('Error extending session:', error);
    }
  };

  // Load user profile
  const loadUserProfile = async (userId) => {
    try {
      const { data: profile, error } = await dbAPI.getUserProfile(userId);
      
      if (error) {
        console.log('No user profile found, this is normal for new users');
        return null;
      }
      
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error('Error loading user profile:', error);
      return null;
    }
  };

  // Create user profile for new users
  const createUserProfile = async (userId, userData) => {
    try {
      const profileData = {
        full_name: userData.full_name || '',
        display_name: userData.display_name || userData.full_name?.split(' ')[0] || '',
        avatar_url: userData.avatar_url || null,
        bio: userData.bio || null,
        phone: userData.phone || null,
        date_of_birth: userData.date_of_birth || null,
        location: userData.location || null,
        preferences: userData.preferences || {},
      };

      const { data: profile, error } = await dbAPI.createUserProfile(userId, profileData);
      
      if (!error && profile) {
        setUserProfile(profile);
        return profile;
      }
    } catch (error) {
      console.error('Error creating user profile:', error);
    }
    return null;
  };

  // Check session validity
  const checkSessionValidity = async () => {
    if (!user || !session) return true;

    try {
      const [[, expiryTime], [, lastActivity]] = await AsyncStorage.multiGet([
        SESSION_EXPIRY_KEY,
        LAST_ACTIVITY_KEY
      ]);

      if (!expiryTime || !lastActivity) {
        return false;
      }

      const currentTime = Date.now();
      const expiry = parseInt(expiryTime);
      const lastActivityTime = parseInt(lastActivity);

      // Check expiry and inactivity
      if (currentTime > expiry || currentTime - lastActivityTime > INACTIVITY_TIMEOUT) {
        console.log('Session invalid - signing out user');
        await signOut();
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking session validity:', error);
      return false;
    }
  };

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        setLoading(true);

        // First, try to get session from local storage
        const storedSession = await getSessionFromStorage();
        
        if (storedSession) {
          // Verify stored session is still valid with Supabase
          const { session: currentSession, error } = await authAPI.getSession();
          
          if (!error && currentSession && currentSession.user.id === storedSession.user.id) {
            // Session is valid, use it
            if (mounted) {
              setSession(currentSession);
              setUser(currentSession.user);
              await loadUserProfile(currentSession.user.id);
              // Update last activity since user opened the app
              await updateLastActivity();
            }
          } else {
            // Stored session is invalid, clear it
            await clearSessionFromStorage();
          }
        } else {
          // No stored session, check Supabase directly
          const { session: currentSession, error } = await authAPI.getSession();
          
          if (!error && currentSession) {
            if (mounted) {
              setSession(currentSession);
              setUser(currentSession.user);
              await loadUserProfile(currentSession.user.id);
              // Save valid session to storage
              await saveSessionToStorage(currentSession);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes from Supabase
    const { data: { subscription } } = authAPI.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event, session?.user?.email);
        
        if (mounted) {
          if (session) {
            setSession(session);
            setUser(session.user);
            await loadUserProfile(session.user.id);
            await saveSessionToStorage(session);
          } else {
            setSession(null);
            setUser(null);
            setUserProfile(null);
            await clearSessionFromStorage();
          }
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Handle app state changes for activity tracking
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'active' && user) {
        // App became active, update last activity and check session
        updateLastActivity();
        checkSessionValidity();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [user]);

  // Check session validity periodically
  useEffect(() => {
    if (!user || !session) return;

    // Check session every 5 minutes
    const interval = setInterval(() => {
      checkSessionValidity();
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [user, session]);

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      const { user, session, error } = await authAPI.signIn(email, password);
      
      if (error) {
        throw new Error(error);
      }

      if (user && session) {
        setUser(user);
        setSession(session);
        
        // Load or create user profile
        let profile = await loadUserProfile(user.id);
        
        // Save session to local storage
        await saveSessionToStorage(session);
        
        return { user, session, profile, error: null };
      }

      return { user: null, session: null, profile: null, error: 'Authentication failed' };
    } catch (error) {
      console.error('Sign in error:', error.message);
      return { user: null, session: null, profile: null, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email, password, userData = {}) => {
    try {
      setLoading(true);
      const { user, session, error } = await authAPI.signUp(email, password, userData);
      
      if (error) {
        throw new Error(error);
      }

      // Handle the case where email confirmation is required
      if (user && !session) {
        // Email confirmation required, user will be null until confirmed
        return { user, session: null, profile: null, error: null };
      }

      if (user && session) {
        setUser(user);
        setSession(session);
        
        // Create user profile for new user
        const profile = await createUserProfile(user.id, userData);
        
        // Save session to local storage
        await saveSessionToStorage(session);
        
        return { user, session, profile, error: null };
      }

      return { user: null, session: null, profile: null, error: null };
    } catch (error) {
      console.error('Sign up error:', error.message);
      return { user: null, session: null, profile: null, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      const { error } = await authAPI.signOut();
      
      // Clear local state and storage regardless of API call result
      setUser(null);
      setSession(null);
      setUserProfile(null);
      await clearSessionFromStorage();
      
      if (error) {
        console.warn('Error during sign out:', error);
        // Don't throw error since we've already cleared local state
      }
      
      return { error: null };
    } catch (error) {
      console.error('Sign out error:', error.message);
      return { error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    try {
      const { error } = await authAPI.resetPassword(email);
      
      if (error) {
        throw new Error(error);
      }
      
      return { error: null };
    } catch (error) {
      console.error('Reset password error:', error.message);
      return { error: error.message };
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      if (!user) {
        throw new Error('No authenticated user');
      }

      const { data: updatedProfile, error } = await dbAPI.updateUserProfile(
        user.id,
        updates
      );
      
      if (error) {
        throw new Error(error);
      }

      if (updatedProfile) {
        setUserProfile(updatedProfile);
        // Update last activity when profile is updated
        await updateLastActivity();
      }
      
      return { profile: updatedProfile, error: null };
    } catch (error) {
      console.error('Update profile error:', error.message);
      return { profile: null, error: error.message };
    }
  };

  const refreshSession = async () => {
    try {
      const { session: newSession, error } = await authAPI.getSession();
      
      if (error || !newSession) {
        // Session is invalid, sign out
        await signOut();
        return { session: null, error: 'Session expired' };
      }

      setSession(newSession);
      setUser(newSession.user);
      await saveSessionToStorage(newSession);
      
      return { session: newSession, error: null };
    } catch (error) {
      console.error('Refresh session error:', error.message);
      return { session: null, error: error.message };
    }
  };

  const value = {
    user,
    session,
    userProfile,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updateUserProfile,
    refreshSession,
    // Expose session management functions for advanced use
    extendSession,
    checkSessionValidity,
    updateLastActivity,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};