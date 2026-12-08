import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { Bell, MessageSquare, RefreshCw, CheckCircle2, CreditCard, Sparkles, ChevronRight, Check } from 'lucide-react';
import { getAvatarUrl } from '../utils/imageHelpers';

// Format relative time helper
const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 45) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay === 1) return 'Yesterday';
    return `${diffDay}d ago`;
};

const NotificationDropdown = ({ currentUser }) => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'swap', 'message'
    const dropdownRef = useRef(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    const fetchNotifications = async () => {
        if (!currentUser) return;
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const res = await axios.get(`${API_URL}/api/requests/notifications`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data) {
                setNotifications(res.data.notifications || []);
                setUnreadCount(res.data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
    };

    // Initial load + periodic polling every 12 seconds
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 12000);
        return () => clearInterval(interval);
    }, [currentUser]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleNotificationClick = async (item) => {
        setIsOpen(false);

        // Mark as read in backend if it's a message
        if (item.type === 'message' && item.requestId) {
            try {
                const token = localStorage.getItem('token');
                await axios.post(`${API_URL}/api/requests/${item.requestId}/read`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } catch (_) {}
        }

        // Optimistically update local notification read status
        setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, isUnread: false } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));

        // Direct navigation to chat session or swaps dashboard
        if (item.requestId) {
            if (item.type === 'swap' && item.status === 'Pending') {
                navigate('/my-swaps');
            } else {
                navigate(`/requests/${item.requestId}`);
            }
        } else {
            navigate('/my-swaps');
        }
    };

    const handleMarkAllAsRead = () => {
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, isUnread: false })));
    };

    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'swap') return n.type === 'swap' || n.type === 'status' || n.type === 'payment';
        if (activeFilter === 'message') return n.type === 'message';
        return true;
    });

    const getIcon = (type) => {
        switch (type) {
            case 'message':
                return <MessageSquare size={14} color="#38bdf8" />;
            case 'swap':
                return <RefreshCw size={14} color="#f59e0b" />;
            case 'payment':
                return <CreditCard size={14} color="#10b981" />;
            case 'status':
                return <CheckCircle2 size={14} color="#a855f7" />;
            default:
                return <Sparkles size={14} color="#ec4899" />;
        }
    };

    if (!currentUser) return null;

    return (
        <div style={{ position: 'relative' }} ref={dropdownRef}>
            {/* Bell Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (!isOpen) fetchNotifications();
                }}
                title="Notifications"
                aria-label="View notifications"
                style={{
                    position: 'relative',
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    border: isOpen ? '1px solid var(--ember)' : '1px solid var(--glass-border)',
                    background: isOpen ? 'var(--glass-hover)' : 'var(--glass)',
                    color: isOpen ? 'var(--ember)' : 'var(--text-mid)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease',
                    boxShadow: isOpen ? '0 0 14px var(--ember-dim)' : 'none',
                }}
            >
                <Bell size={17} />

                {/* Animated Unread Badge */}
                {unreadCount > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        style={{
                            position: 'absolute',
                            top: -4,
                            right: -4,
                            minWidth: 18,
                            height: 18,
                            padding: '0 5px',
                            borderRadius: 9,
                            background: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
                            color: '#ffffff',
                            fontSize: 10,
                            fontWeight: 800,
                            fontFamily: 'Space Mono, monospace',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: theme === 'dark' ? '2px solid #0A0E1F' : '2px solid #F4F5FB',
                            boxShadow: '0 0 10px rgba(239,68,68,0.7)',
                        }}
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                )}
            </motion.button>

            {/* Dropdown Menu Popover */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        style={{
                            position: 'absolute',
                            top: 'calc(100% + 12px)',
                            right: 0,
                            width: 380,
                            maxWidth: 'calc(100vw - 32px)',
                            background: theme === 'dark' ? 'rgba(17, 22, 43, 0.97)' : 'rgba(255, 255, 255, 0.98)',
                            backdropFilter: 'blur(28px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(28px)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 16,
                            boxShadow: theme === 'dark'
                                ? '0 20px 40px -8px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08)'
                                : '0 20px 40px -8px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.08)',
                            zIndex: 200,
                            overflow: 'hidden',
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            padding: '16px 20px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderBottom: '1px solid var(--glass-border)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <h3 style={{
                                    fontFamily: 'Cabinet Grotesk, sans-serif',
                                    fontWeight: 700,
                                    fontSize: 16,
                                    color: 'var(--text-hi)',
                                    margin: 0,
                                }}>
                                    Activity & Chats
                                </h3>
                                {unreadCount > 0 && (
                                    <span style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        padding: '2px 8px',
                                        borderRadius: 99,
                                        background: 'rgba(239, 68, 68, 0.15)',
                                        color: '#f87171',
                                        border: '1px solid rgba(239, 68, 68, 0.3)',
                                    }}>
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>

                            {unreadCount > 0 && (
                                <button
                                    onClick={handleMarkAllAsRead}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: 'var(--text-mid)',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        padding: '4px 8px',
                                        borderRadius: 6,
                                        transition: 'color 0.2s',
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = 'var(--text-hi)'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-mid)'}
                                >
                                    <Check size={13} /> Mark read
                                </button>
                            )}
                        </div>

                        {/* Filter Tabs */}
                        <div style={{
                            display: 'flex',
                            gap: 6,
                            padding: '10px 16px',
                            background: theme === 'dark' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(15, 23, 42, 0.04)',
                            borderBottom: '1px solid var(--glass-border)',
                        }}>
                            {[
                                { id: 'all', label: 'All' },
                                { id: 'swap', label: 'Swaps' },
                                { id: 'message', label: 'Messages' },
                            ].map(tab => {
                                const active = activeFilter === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveFilter(tab.id)}
                                        style={{
                                            padding: '5px 12px',
                                            borderRadius: 8,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            border: 'none',
                                            background: active
                                                ? 'var(--ember)'
                                                : (theme === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.04)'),
                                            color: active ? '#ffffff' : 'var(--text-mid)',
                                            transition: 'all 0.18s ease',
                                        }}
                                        onMouseEnter={e => {
                                            if (!active) e.currentTarget.style.color = 'var(--text-hi)';
                                        }}
                                        onMouseLeave={e => {
                                            if (!active) e.currentTarget.style.color = 'var(--text-mid)';
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Notifications List */}
                        <div style={{
                            maxHeight: 340,
                            overflowY: 'auto',
                            padding: '8px 0',
                        }}>
                            {filteredNotifications.length === 0 ? (
                                <div style={{
                                    padding: '36px 20px',
                                    textAlign: 'center',
                                    color: 'var(--text-low)',
                                }}>
                                    <Sparkles size={28} style={{ opacity: 0.3, margin: '0 auto 10px' }} />
                                    <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>
                                        {activeFilter === 'all'
                                            ? "You're all caught up! No recent activity."
                                            : `No ${activeFilter} notifications right now.`}
                                    </p>
                                </div>
                            ) : (
                                filteredNotifications.map((item) => {
                                    const isUnread = item.isUnread || (item.type === 'swap' && item.status === 'Pending');
                                    const unreadBg = theme === 'dark' ? 'rgba(249, 115, 22, 0.10)' : 'rgba(244, 115, 64, 0.08)';
                                    const hoverBg = isUnread
                                        ? (theme === 'dark' ? 'rgba(249, 115, 22, 0.16)' : 'rgba(244, 115, 64, 0.14)')
                                        : (theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.04)');

                                    return (
                                        <div
                                            key={item.id}
                                            onClick={() => handleNotificationClick(item)}
                                            style={{
                                                padding: '12px 16px',
                                                display: 'flex',
                                                gap: 12,
                                                alignItems: 'flex-start',
                                                cursor: 'pointer',
                                                background: isUnread ? unreadBg : 'transparent',
                                                borderLeft: isUnread ? '3px solid var(--ember)' : '3px solid transparent',
                                                transition: 'background 0.2s ease',
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = hoverBg}
                                            onMouseLeave={e => e.currentTarget.style.background = isUnread ? unreadBg : 'transparent'}
                                        >
                                            {/* User Avatar with Type Badge */}
                                            <div style={{ position: 'relative', flexShrink: 0 }}>
                                                <img
                                                    src={getAvatarUrl(item.user?.avatar, item.user?.name || 'User')}
                                                    alt={item.user?.name || 'Avatar'}
                                                    style={{
                                                        width: 36,
                                                        height: 36,
                                                        borderRadius: '50%',
                                                        objectFit: 'cover',
                                                        border: '1.5px solid var(--glass-border)',
                                                    }}
                                                />
                                                <div style={{
                                                    position: 'absolute',
                                                    bottom: -2,
                                                    right: -2,
                                                    width: 18,
                                                    height: 18,
                                                    borderRadius: '50%',
                                                    background: theme === 'dark' ? '#11162B' : '#ffffff',
                                                    border: '1px solid var(--glass-border)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                                                }}>
                                                    {getIcon(item.type)}
                                                </div>
                                            </div>

                                            {/* Text Details */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
                                                    <span style={{
                                                        fontSize: 13,
                                                        fontWeight: 700,
                                                        color: 'var(--text-hi)',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                    }}>
                                                        {item.title}
                                                    </span>
                                                    <span style={{
                                                        fontSize: 11,
                                                        color: 'var(--text-low)',
                                                        whiteSpace: 'nowrap',
                                                        flexShrink: 0,
                                                    }}>
                                                        {formatRelativeTime(item.timestamp)}
                                                    </span>
                                                </div>
                                                <p style={{
                                                    fontSize: 12,
                                                    color: 'var(--text-mid)',
                                                    margin: 0,
                                                    lineHeight: 1.4,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                }}>
                                                    {item.message}
                                                </p>
                                            </div>

                                            <ChevronRight size={14} color="var(--text-low)" style={{ flexShrink: 0, marginTop: 10 }} />
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer Link */}
                        <div style={{
                            padding: '10px 16px',
                            borderTop: '1px solid var(--glass-border)',
                            background: theme === 'dark' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(15, 23, 42, 0.03)',
                            display: 'flex',
                            justifyContent: 'center',
                        }}>
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    navigate('/my-swaps');
                                }}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--ember)',
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    padding: '4px 10px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                }}
                            >
                                Open My Swaps Dashboard →
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationDropdown;
