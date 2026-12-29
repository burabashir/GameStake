
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "../styles/Navbar.css";

function Navbar({ activePage, user, loading, onLogout }) {
    const navigate = useNavigate();
    const [username, setUsername] = useState("Player");

    useEffect(() => {
        if (!user?.id) {
            setUsername("Player");
            return;
        }

        let active = true;

        async function loadUsername() {
            const { data, error } = await supabase
                .from("profiles")
                .select("username")
                .eq("id", user.id)
                .maybeSingle();

            if (!active) return;

            if (!error && data?.username) {
                setUsername(data.username);
            } else {
                setUsername(
                    "Player"
                );
            }
        }

        loadUsername();

        // Listen for profile username changes.
        const channel = supabase
            .channel(`navbar-profile-${user.id}`)
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "profiles",
                    filter: `id=eq.${user.id}`,
                },
                (payload) => {
                    if (active && payload.new?.username) {
                        setUsername(payload.new.username);
                    }
                }
            )
            .subscribe();

        return () => {
            active = false;
            supabase.removeChannel(channel);
        };
    }, [user?.id, user?.email]);

    return (
        <header className="topbar">
            <div className="breadcrumb">
                GAMESTAKE <span>/</span> {activePage.toUpperCase()}
            </div>

            <div className="top-actions">
                {loading ? (
                    <div className="user-profile">
                        <strong>Loading account...</strong>
                    </div>
                ) : user ? (
                    <div className="user-profile">
                        <div className="avatar">
                            {username.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{username}</strong>
                            <small>{user.email}</small>
                        </div>

                        <button
                            onClick={onLogout}
                            style={{
                                marginLeft: "16px",
                                padding: "9px 14px",
                                borderRadius: "6px",
                                border: "1px solid #444",
                                background: "transparent",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px"
                    }}>
                        <div className="user-profile">
                            <div className="avatar">G</div>
                            <div>
                                <strong>Guest Mode</strong>
                                <small>Browsing GameStake</small>
                            </div>
                        </div>

                        <button
                            className="text-button"
                            onClick={() => navigate("/login")}
                        >
                            Sign In
                        </button>

                        <button
                            className="primary-button"
                            onClick={() => navigate("/register")}
                        >
                            Register
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}

export default Navbar;
