import { useContext, useEffect, useState, useCallback, useMemo } from "react";
import { createContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const AppContext = createContext();

const API_URL = "http://localhost:5000/api";

export const AppContextProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

    const showToast = useCallback((message, type = 'info') => {
        toast[type](message, {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
        });
    }, []);

    const fetchUser = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setUser(null);
                return;
            }
            const response = await fetch(`${API_URL}/user/data`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setUser(data.user);
            } else {
                localStorage.removeItem('token');
                setUser(null);
            }
        } catch (error) {
            console.error("Error fetching user:", error);
            setUser(null);
        }
    }, []);

    const fetchUserChats = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch(`${API_URL}/chat/get`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setChats(data.chats);
            }
        } catch (error) {
            console.error("Error fetching chats:", error);
        }
    }, []);

    const createChat = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return null;

            const response = await fetch(`${API_URL}/chat/create`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await response.json();
            if (data.success && data.chat) {
                await fetchUserChats();
                showToast('New chat created', 'success');
                return data.chat;
            }
            showToast('Failed to create chat', 'error');
        } catch (error) {
            showToast('Error creating chat', 'error');
        }
        return null;
    }, [fetchUserChats, showToast]);

    const deleteChat = useCallback(async (chatId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;

            const response = await fetch(`${API_URL}/chat/delete`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ chatId })
            });
            const data = await response.json();
            if (data.success) {
                setChats(prev => prev.filter(c => c._id !== chatId));
                setSelectedChat(prev => prev?._id === chatId ? null : prev);
                showToast('Chat deleted', 'success');
                return true;
            }
            showToast('Failed to delete chat', 'error');
        } catch (error) {
            showToast('Error deleting chat', 'error');
        }
        return false;
    }, [showToast]);

    const renameChat = useCallback(async (chatId, chatName) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;

            const response = await fetch(`${API_URL}/chat/rename`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ chatId, chatName })
            });
            const data = await response.json();
            if (data.success) {
                setChats(prev => prev.map(c => c._id === chatId ? { ...c, chatName } : c));
                setSelectedChat(prev => prev?._id === chatId ? { ...prev, chatName } : prev);
                return true;
            }
        } catch (error) {
            showToast('Error renaming chat', 'error');
        }
        return false;
    }, [showToast]);

    const clearChatMessages = useCallback(async (chatId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;

            const response = await fetch(`${API_URL}/chat/clear`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ chatId })
            });
            const data = await response.json();
            if (data.success) {
                setSelectedChat(prev => prev?._id === chatId ? { ...prev, messages: [] } : prev);
                showToast('Chat cleared', 'success');
                return true;
            }
        } catch (error) {
            showToast('Error clearing chat', 'error');
        }
        return false;
    }, [showToast]);

    const login = useCallback(async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/user/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (data.success && data.token) {
                localStorage.setItem('token', data.token);
                await fetchUser();
                showToast('Welcome back!', 'success');
                return { success: true };
            }
            return { success: false, message: data.message || "Login failed" };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, [fetchUser, showToast]);

    const register = useCallback(async (name, email, password) => {
        try {
            const response = await fetch(`${API_URL}/user/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();
            if (data.success && data.token) {
                localStorage.setItem('token', data.token);
                await fetchUser();
                showToast('Account created successfully!', 'success');
                return { success: true };
            }
            return { success: false, message: data.message || "Registration failed" };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, [fetchUser, showToast]);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setUser(null);
        setChats([]);
        setSelectedChat(null);
        showToast('Logged out successfully', 'info');
        navigate('/login');
    }, [navigate, showToast]);

    const getPublishedImages = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/user/published-images`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                return data.images;
            }
        } catch (error) {
            console.error("Error fetching published images:", error);
        }
        return [];
    }, []);

    const purchaseCredits = useCallback(async (planId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/credit/purchase`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ planId })
            });
            const data = await response.json();
            if (data.success && data.url) {
                showToast('Redirecting to payment...', 'info');
                window.location.href = data.url;
                return { success: true };
            }
            return { success: false, message: data.message || "Purchase failed" };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }, [showToast]);

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        if (user) {
            fetchUserChats();
        } else {
            setChats([]);
            setSelectedChat(null);
        }
    }, [user, fetchUserChats]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const value = useMemo(() => ({
        API_URL,
        navigate,
        user,
        setUser,
        fetchUser,
        chats,
        setChats,
        selectedChat,
        setSelectedChat,
        theme,
        setTheme,
        createChat,
        deleteChat,
        renameChat,
        clearChatMessages,
        login,
        register,
        logout,
        getPublishedImages,
        purchaseCredits,
        fetchUserChats,
        showToast
    }), [
        navigate, user, chats, selectedChat, theme,
        fetchUser, createChat, deleteChat, renameChat, clearChatMessages,
        login, register, logout, getPublishedImages, purchaseCredits,
        fetchUserChats, showToast
    ]);

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);
