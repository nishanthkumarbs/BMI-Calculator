import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiMoon, FiSun, FiMenu, FiX } from 'react-icons/fi';
import { useTheme } from '../../context/themeContext';
import BMI from '../../assets/BMI.png';
import './Navbar.css';

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const [menuOpen, setMenuOpen] = useState(false);
    const navRef = useRef(null);
    const menuBtnRef = useRef(null);

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        if (!menuOpen) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
            }
        };

        const handlePointerDown = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('pointerdown', handlePointerDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('pointerdown', handlePointerDown);
        };
    }, [menuOpen]);

    return (
        <header className="navbar-wrapper">
            <nav ref={navRef} className="navbar" aria-label="Primary Navigation">
                <Link to="/" className="navbar-brand" onClick={closeMenu}>
                    <img src={BMI} alt="FitMetrics Pro logo" />
                    <div className="brand-text">
                        <span className="brand-title">FitMetrics</span>
                        <span className="brand-badge">PRO</span>
                    </div>
                </Link>

                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    <ul>
                        <li>
                            <NavLink
                                to="/"
                                end
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={closeMenu}
                            >
                                Home
                            </NavLink>
                        </li>
                        <li>
                            <NavLink
                                to="/calculator"
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={closeMenu}
                            >
                                Calculator
                            </NavLink>
                        </li>
                        <li>
                            <NavLink
                                to="/about"
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={closeMenu}
                            >
                                About BMI
                            </NavLink>
                        </li>
                    </ul>
                </div>

                <div className="navbar-actions">
                    <button
                        type="button"
                        className="theme-toggle-btn"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    >
                        {theme === 'light' ? <FiMoon size={18} /> : <FiSun size={18} />}
                        <span className="theme-label">{theme === 'light' ? 'Dark' : 'Light'}</span>
                    </button>

                    <button
                        ref={menuBtnRef}
                        type="button"
                        className="mobile-menu-btn"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
                    </button>
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
