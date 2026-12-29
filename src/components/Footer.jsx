
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Footer.css";

function Footer() {
    const navigate = useNavigate();

    const platformLinks = [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Challenges", path: "/challenges" },
        { label: "Leaderboard", path: "/leaderboard" },
        { label: "Match History", path: "/match-history" },
    ];

    const supportLinks = [
        { label: "About Us", path: "/about" },
        { label: "Contact", path: "/contact" },
        { label: "Help Center", path: "/help" },
        { label: "Report a Problem", path: "/support" },
    ];

    const legalLinks = [
        { label: "Terms of Service", path: "/terms" },
        { label: "Privacy Policy", path: "/privacy" },
        { label: "Fair Play Rules", path: "/fair-play" },
    ];

    const renderLinks = (title, links) => (
        <div className="footer-column">
            <h3>{title}</h3>

            {links.map((link) => (
                <button
                    key={link.label}
                    onClick={() => navigate(link.path)}
                >
                    {link.label}
                </button>
            ))}
        </div>
    );

    return (
        <footer className="gamestake-footer">
            <div className="footer-main">
                <div className="footer-brand">
                    <h2>
                        GAME<span>STAKE</span>
                    </h2>

                    <p>
                        Compete with skill. Challenge players.
                        Prove yourself.
                    </p>
                </div>

                {renderLinks("PLATFORM", platformLinks)}
                {renderLinks("SUPPORT", supportLinks)}
                {renderLinks("LEGAL", legalLinks)}

                <div className="footer-column">
                    <h3>COMMUNITY</h3>
                    <p>Join the GameStake community.</p>

                    <div className="footer-socials">
                        <a
                            href="#"
                            aria-label="Instagram"
                            onClick={(e) => e.preventDefault()}
                        >
                            Instagram
                        </a>

                        <a
                            href="#"
                            aria-label="Discord"
                            onClick={(e) => e.preventDefault()}
                        >
                            Discord
                        </a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} GameStake.
                    All rights reserved.
                </p>

                <span>Built for competitive gamers.</span>
            </div>
        </footer>
    );
}

export default Footer;
