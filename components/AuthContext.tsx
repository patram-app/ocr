'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Models } from 'appwrite';
import { getCurrentUser, signOut as appwriteSignOut } from '@/lib/appwrite';

interface AuthContextType {
    user: Models.User<Models.Preferences> | null;
    isLoading: boolean;
    isAdmin: boolean;
    setUser: React.Dispatch<React.SetStateAction<Models.User<Models.Preferences> | null>>;
    checkUser: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    const checkUser = async () => {
        setIsLoading(true);
        try {
            const currentUser = await getCurrentUser();
            setUser(currentUser);
            setIsAdmin(currentUser?.labels?.includes('admin') || false);
        } catch {
            setUser(null);
            setIsAdmin(false);
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {
        try {
            await appwriteSignOut();
            setUser(null);
            setIsAdmin(false);
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    useEffect(() => {
        checkUser();
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, isAdmin, setUser, checkUser, signOut }}>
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
