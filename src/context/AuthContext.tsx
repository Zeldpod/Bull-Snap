import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthService, supabase } from '../services/supabase';
import { User, AuthState } from '../types';

interface AuthContextType extends AuthState {
  signUp: (email: string, password: string, username?: string) => Promise<{ data: any; error: any }>;
  signIn: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signOut: () => Promise<{ error: any }>;
  updateProfile: (updates: Partial<User>) => Promise<{ data: User | null; error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
  });

  useEffect(() => {
    // Get initial session
    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id);
        
        if (session?.user) {
          // Get user profile
          const { data: profile } = await AuthService.getProfile(session.user.id);
          setState({
            user: profile,
            session,
            loading: false,
          });
        } else {
          setState({
            user: null,
            session: null,
            loading: false,
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const getInitialSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const { data: profile } = await AuthService.getProfile(session.user.id);
        setState({
          user: profile,
          session,
          loading: false,
        });
      } else {
        setState(prev => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('Error getting initial session:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const signUp = async (email: string, password: string, username?: string) => {
    setState(prev => ({ ...prev, loading: true }));
    
    try {
      const result = await AuthService.signUp(email, password, username);
      
      if (result.error) {
        setState(prev => ({ ...prev, loading: false }));
        return result;
      }

      // Profile creation is handled in the service
      setState(prev => ({ ...prev, loading: false }));
      return result;
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }));
      return { data: null, error };
    }
  };

  const signIn = async (email: string, password: string) => {
    setState(prev => ({ ...prev, loading: true }));
    
    try {
      const result = await AuthService.signIn(email, password);
      
      if (result.error) {
        setState(prev => ({ ...prev, loading: false }));
        return result;
      }

      // Auth state change listener will handle the rest
      return result;
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }));
      return { data: null, error };
    }
  };

  const signOut = async () => {
    setState(prev => ({ ...prev, loading: true }));
    
    try {
      const result = await AuthService.signOut();
      setState(prev => ({ ...prev, loading: false }));
      return result;
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }));
      return { error };
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user?.id) {
      return { data: null, error: new Error('No user logged in') };
    }

    try {
      const result = await AuthService.updateProfile(state.user.id, updates);
      
      if (result.data) {
        setState(prev => ({
          ...prev,
          user: result.data,
        }));
      }
      
      return result;
    } catch (error) {
      return { data: null, error };
    }
  };

  const value: AuthContextType = {
    ...state,
    signUp,
    signIn,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};