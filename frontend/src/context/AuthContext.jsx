import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('resin_jwt') || null);
    const [loading, setLoading] = useState(true);

    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Verify local JWT against backend /me on boot
    useEffect(() => {
        const verifySession = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${backendUrl}/api/auth/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                } else {
                    // Token expired or invalid
                    logout();
                }
            } catch (err) {
                console.error("Auth Session Error:", err);
                logout();
            } finally {
                setLoading(false);
            }
        };

        verifySession();
    }, [token, backendUrl]);

    const login = (jwtString, userProfile) => {
        localStorage.setItem('resin_jwt', jwtString);
        setToken(jwtString);
        setUser(userProfile);
    };

    const logout = () => {
        localStorage.removeItem('resin_jwt');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
