import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const LANGUAGES = [
    {
        code: 'en',
        name: 'English',
        nativeName: 'English',
        flag: (
            <svg viewBox="0 0 640 480" width="22" height="22" style={{ borderRadius: '50%', objectFit: 'cover', display: 'block', flexShrink: 0 }}>
                <clipPath id="us-clip"><circle cx="320" cy="240" r="240" /></clipPath>
                <g clipPath="url(#us-clip)">
                    <path fill="#bd3d44" d="M0 0h640v480H0z"/>
                    <path stroke="#fff" strokeWidth="37" d="M0 55.4h640M0 129.2h640M0 203h640M0 276.9h640M0 350.8h640M0 424.6h640"/>
                    <path fill="#192f5d" d="M0 0h285.7v258.5H0z"/>
                    <marker id="us-a" markerHeight="30" markerWidth="30"><path fill="#fff" d="m14 0 3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z"/></marker>
                    <path fill="none" markerMid="url(#us-a)" d="m0 0 16 11h.1M0 0h.1M0 0"/>
                </g>
            </svg>
        ),
        flagEmoji: '🇺🇸',
    },
    {
        code: 'hi',
        name: 'Hindi',
        nativeName: 'हिंदी',
        flag: (
            <svg viewBox="0 0 640 480" width="22" height="22" style={{ borderRadius: '50%', objectFit: 'cover', display: 'block', flexShrink: 0 }}>
                <clipPath id="in-clip"><circle cx="320" cy="240" r="240" /></clipPath>
                <g clipPath="url(#in-clip)">
                    <path fill="#f93" d="M0 0h640v160H0z"/>
                    <path fill="#fff" d="M0 160h640v160H0z"/>
                    <path fill="#128807" d="M0 320h640v160H0z"/>
                    <circle cx="320" cy="240" r="60" fill="none" stroke="#000080" strokeWidth="6"/>
                    <circle cx="320" cy="240" r="15" fill="#000080"/>
                </g>
            </svg>
        ),
        flagEmoji: '🇮🇳',
    },
];

const LanguageDropdown = () => {
    const { lang, changeLanguage } = useLanguage();
    const { theme } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
            {/* Pill Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    height: 40,
                    padding: '0 14px 0 8px',
                    borderRadius: 9999,
                    border: '1px solid var(--glass-border)',
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.07)' : '#FFFFFF',
                    color: 'var(--text-hi)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 14,
                    fontWeight: 600,
                    fontFamily: 'Inter, system-ui, sans-serif',
                    boxShadow: isOpen
                        ? '0 0 0 2px var(--ember), 0 4px 16px rgba(0,0,0,0.12)'
                        : theme === 'dark' ? '0 2px 10px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.06)',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                onMouseEnter={e => {
                    if (!isOpen) {
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = theme === 'dark'
                            ? '0 4px 16px rgba(0,0,0,0.4)'
                            : '0 4px 16px rgba(0,0,0,0.1)';
                    }
                }}
                onMouseLeave={e => {
                    if (!isOpen) {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = theme === 'dark'
                            ? '0 2px 10px rgba(0,0,0,0.3)'
                            : '0 2px 10px rgba(0,0,0,0.06)';
                    }
                }}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
            >
                {/* Round Flag Icon Container */}
                <div style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    border: '1px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    background: 'var(--glass)',
                    fontSize: 16,
                }}>
                    {currentLang.flagEmoji}
                </div>

                {/* Language Name */}
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-hi)', letterSpacing: '-0.01em' }}>
                    {currentLang.name}
                </span>

                {/* Animated Chevron */}
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    style={{ display: 'flex', alignItems: 'center', color: 'var(--text-mid)', opacity: 0.75 }}
                >
                    <ChevronDown size={14} strokeWidth={2.2} />
                </motion.div>
            </button>

            {/* Dropdown Popover */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.95 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                            position: 'absolute',
                            top: 'calc(100% + 8px)',
                            right: 0,
                            minWidth: 170,
                            borderRadius: 20,
                            padding: 6,
                            background: theme === 'dark'
                                ? 'rgba(22, 27, 46, 0.96)'
                                : '#FFFFFF',
                            backdropFilter: 'blur(24px)',
                            WebkitBackdropFilter: 'blur(24px)',
                            border: theme === 'dark'
                                ? '1px solid rgba(255, 255, 255, 0.12)'
                                : '1px solid rgba(0, 0, 0, 0.08)',
                            boxShadow: theme === 'dark'
                                ? '0 16px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)'
                                : '0 16px 40px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
                            zIndex: 1000,
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {LANGUAGES.map((l) => {
                                const isSelected = l.code === lang;
                                return (
                                    <button
                                        key={l.code}
                                        onClick={() => {
                                            changeLanguage(l.code);
                                            setIsOpen(false);
                                        }}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: 14,
                                            border: 'none',
                                            background: isSelected
                                                ? theme === 'dark' ? 'rgba(255, 107, 74, 0.14)' : 'rgba(255, 107, 74, 0.08)'
                                                : 'transparent',
                                            color: isSelected ? 'var(--ember)' : 'var(--text-hi)',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.15s ease',
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isSelected) {
                                                e.currentTarget.style.background = theme === 'dark'
                                                    ? 'rgba(255, 255, 255, 0.06)'
                                                    : 'rgba(0, 0, 0, 0.04)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isSelected) {
                                                e.currentTarget.style.background = 'transparent';
                                            }
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{
                                                width: 24,
                                                height: 24,
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                overflow: 'hidden',
                                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                                fontSize: 15,
                                            }}>
                                                {l.flagEmoji}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: 13, fontWeight: isSelected ? 700 : 600, color: isSelected ? 'var(--ember)' : 'var(--text-hi)' }}>
                                                    {l.name}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-low)', fontWeight: 500 }}>
                                                    {l.nativeName}
                                                </div>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <Check size={16} style={{ color: 'var(--ember)', strokeWidth: 2.5 }} />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LanguageDropdown;
