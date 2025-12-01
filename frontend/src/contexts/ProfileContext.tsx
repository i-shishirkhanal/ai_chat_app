import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Profile {
    id: string;
    name: string;
    avatar_url?: string;
}

interface ProfileContextType {
    currentProfile: Profile | null;
    authToken: string | null;
    isMaster: boolean;
    login: (token: string, profile: Profile | null, isMaster: boolean) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
    const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
    const [authToken, setAuthToken] = useState<string | null>(null);
    const [isMaster, setIsMaster] = useState<boolean>(false);

    // Load from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('authToken');
        const storedProfile = localStorage.getItem('currentProfile');
        const storedIsMaster = localStorage.getItem('isMaster');

        if (storedToken) {
            setAuthToken(storedToken);
        }
        if (storedProfile) {
            setCurrentProfile(JSON.parse(storedProfile));
        }
        if (storedIsMaster) {
            setIsMaster(storedIsMaster === 'true');
        }
    }, []);

    const login = (token: string, profile: Profile | null, isMasterUser: boolean) => {
        setAuthToken(token);
        setCurrentProfile(profile);
        setIsMaster(isMasterUser);

        localStorage.setItem('authToken', token);
        if (profile) {
            localStorage.setItem('currentProfile', JSON.stringify(profile));
        }
        localStorage.setItem('isMaster', String(isMasterUser));
    };

    const logout = () => {
        setAuthToken(null);
        setCurrentProfile(null);
        setIsMaster(false);

        localStorage.removeItem('authToken');
        localStorage.removeItem('currentProfile');
        localStorage.removeItem('isMaster');
    };

    return (
        <ProfileContext.Provider
            value={{
                currentProfile,
                authToken,
                isMaster,
                login,
                logout,
                isAuthenticated: !!authToken,
            }}
        >
            {children}
        </ProfileContext.Provider>
    );
};

export const useProfile = () => {
    const context = useContext(ProfileContext);
    if (context === undefined) {
        throw new Error('useProfile must be used within a ProfileProvider');
    }
    return context;
};
