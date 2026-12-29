import React, { useEffect, useState } from "react";
import "../styles/Sidebar.css";
import { useLocation, useNavigate } from "react-router-dom";

function Sidebar({ user }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const menu = [
        { name: "Dashboard", path: "/dashboard", icon: "◈" },
        { name: "Challenges", path: "/challenges", icon: "⚔" },
        { name: "My Matches", path: "/matches", icon: "▣" },
        { name: "Match History", path: "/match-history", icon: "◷" },
        { name: "Leaderboard", path: "/leaderboard", icon: "♛" },
    ];

    const account = [
        { name: "My Wallet", path: "/wallet", icon: "◇" },
        { name: "Profile", path: "/profile", icon: "◉" },
        { name: "Settings", path: "/settings", icon: "⚙" },
    ];

    function handleNavigation(path) {
        navigate(path);
        setMobileOpen(false);
    }

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        function handleEscape(event) {
            if (event.key === "Escape") setMobileOpen(false);
        }

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, []);

    function renderMenu(items) {
        return items.map((item) => {
            if (item.path === "/matches" && !user) return null;

            const active = location.pathname === item.path;

            return (
                <button
                    key={item.path}
                    type="button"
                    title={item.name}
                    aria-label={item.name}
                    aria-current={active ? "page" : undefined}
                    className={`nav-item ${active ? "active" : ""}`}
                    onClick={() => handleNavigation(item.path)}
                >
                    <span className="nav-icon">{item.icon}</span>
                    <span className="nav-text">{item.name}</span>
                    <span className="nav-arrow">›</span>
                </button>
            );
        });
    }

    return (
        <>
            <button
                type="button"
                className={`mobile-menu-toggle ${mobileOpen ? "is-open" : ""}`}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileOpen}
            >
                <span></span>
                <span></span>
                <span></span>
            </button>

            {mobileOpen && (
                <div
                    className="sidebar-mobile-backdrop"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
                <div className="brand">
                    <div className="brand-icon">G</div>
                    <span>
                        GAME<span className="green">STAKE</span>
                    </span>

                    <button
                        type="button"
                        className="mobile-close-button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close navigation"
                    >
                        ×
                    </button>
                </div>

                <div className="mobile-menu-caption">
                    YOUR GAMING HUB
                </div>

                <div className="menu-label">MENU</div>
                {renderMenu(menu)}

                {user && (
                    <>
                        <div className="menu-label second-label">
                            ACCOUNT
                        </div>
                        {renderMenu(account)}
                    </>
                )}

                <div className="sidebar-bottom">
                    <div className="online-dot"></div>
                    <span>Platform online</span>
                    <div className="version">v1.0</div>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;