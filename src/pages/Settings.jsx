
import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import "../styles/Settings.css";

const defaultSettings = {
    notifications: true,
    matchAlerts: true,
    publicProfile: true,
    soundEffects: false,
};

const settingSections = [
    {
        title: "Notifications",
        number: "01",
        description: "Choose which updates you receive.",
        options: [
            {
                name: "notifications",
                title: "General notifications",
                description: "Receive important GameStake updates.",
            },
            {
                name: "matchAlerts",
                title: "Match alerts",
                description: "Get updates about your active matches.",
            },
        ],
    },
    {
        title: "Privacy",
        number: "02",
        description: "Control your profile visibility.",
        options: [
            {
                name: "publicProfile",
                title: "Public profile",
                description: "Allow other players to view your profile.",
            },
        ],
    },
    {
        title: "App Preferences",
        number: "03",
        description: "Personalise how GameStake feels.",
        options: [
            {
                name: "soundEffects",
                title: "Sound effects",
                description: "Enable in-app sound effects when available.",
            },
        ],
    },
];

function Settings() {
    const { user } = useAuth();

    const [settings, setSettings] = useState(defaultSettings);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadSettings() {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            const { data, error } = await supabase
                .from("user_settings")
                .select("*")
                .eq("user_id", user.id)
                .maybeSingle();

            if (!active) return;

            if (error) {
                setError(error.message);
            } else if (data) {
                setSettings({
                    notifications: data.notifications,
                    matchAlerts: data.match_alerts,
                    publicProfile: data.public_profile,
                    soundEffects: data.sound_effects,
                });
            } else {
                setSettings(defaultSettings);
            }

            setLoading(false);
        }

        loadSettings();

        return () => {
            active = false;
        };
    }, [user?.id]);

    const handleChange = (name) => {
        setSettings((previous) => ({
            ...previous,
            [name]: !previous[name],
        }));

        setMessage("");
        setError("");
    };

    const handleSave = async () => {
        if (!user?.id) {
            setError("You must be logged in to save settings.");
            return;
        }

        setSaving(true);
        setMessage("");
        setError("");

        const { error } = await supabase
            .from("user_settings")
            .upsert(
                {
                    user_id: user.id,
                    notifications: settings.notifications,
                    match_alerts: settings.matchAlerts,
                    public_profile: settings.publicProfile,
                    sound_effects: settings.soundEffects,
                    updated_at: new Date().toISOString(),
                },
                { onConflict: "user_id" }
            );

        setSaving(false);

        if (error) {
            setError(error.message);
            return;
        }

        setMessage("Your settings have been saved successfully.");
    };

    if (loading) {
        return (
            <div className="settings-page">
                <p>Loading your settings...</p>
            </div>
        );
    }

    return (
        <div className="settings-page">
            <div className="settings-header">
                <div>
                    <span className="settings-eyebrow">PREFERENCES</span>
                    <h1>Settings</h1>
                    <p>Customise your GameStake experience.</p>
                </div>

                <div className="settings-header-icon">⚙</div>
            </div>

            <div className="settings-content">
                <div className="settings-intro">
                    <h2>Account preferences</h2>
                    <p>Your preferences are saved to your GameStake account.</p>
                </div>

                <div className="settings-sections">
                    {settingSections.map((section) => (
                        <section className="settings-card" key={section.number}>
                            <div className="settings-section-heading">
                                <span className="settings-section-number">
                                    {section.number}
                                </span>

                                <div>
                                    <h3>{section.title}</h3>
                                    <p>{section.description}</p>
                                </div>
                            </div>

                            <div className="settings-options">
                                {section.options.map((option) => (
                                    <div className="settings-option" key={option.name}>
                                        <div className="settings-option-info">
                                            <h4>{option.title}</h4>
                                            <p>{option.description}</p>
                                        </div>

                                        <button
                                            type="button"
                                            className={`settings-switch ${settings[option.name] ? "active" : ""
                                                }`}
                                            role="switch"
                                            aria-checked={settings[option.name]}
                                            aria-label={option.title}
                                            onClick={() => handleChange(option.name)}
                                        >
                                            <span className="settings-slider" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <div className="settings-save-area">
                    <div className="settings-save-message" aria-live="polite">
                        {message && (
                            <p className="settings-success">{message}</p>
                        )}

                        {error && (
                            <p className="settings-error">{error}</p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="settings-save-button"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;
