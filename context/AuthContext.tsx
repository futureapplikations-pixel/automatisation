import React, { createContext, useContext, useState, useEffect } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { deriveKey } from '../lib/crypto';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  encryptionKey: string | null;
  setEncryptionKeyFromPassword: (password: string) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [encryptionKey, setEncryptionKey] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) {
        setEncryptionKey(null);
      }
    });
  }, []);

  const setEncryptionKeyFromPassword = (password: string) => {
    if (user?.email) {
      // Using email as salt for this prototype.
      // In production, use a random salt stored in the user's profile.
      const key = deriveKey(password, user.email);
      setEncryptionKey(key);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setEncryptionKey(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, encryptionKey, setEncryptionKeyFromPassword, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
