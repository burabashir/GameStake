
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import "../styles/Profile.css";

const defaultProfile = {
    username: "",
    email: "",
    country: "Kenya",
    favouriteGame: "eFootball",
    bio: "",
};

function getSavedProfile() {
    try {
        const saved = localStorage.getItem("gamestake_profile");
        return saved
            ? { ...defaultProfile, ...JSON.parse(saved) }
            : defaultProfile;
    } catch {
        return defaultProfile;
    }
}

function countWords(text) {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function Profile() {
    const { user, loading: authLoading } = useAuth();

    const [profile, setProfile] = useState(defaultProfile);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setLoadingProfile(false);
            return;
        }

        let active = true;

        async function loadProfile() {
            setLoadingProfile(true);
            setError("");

            const localProfile = getSavedProfile();

            const { data, error: fetchError } = await supabase
                .from("profiles")
                .select("id, username, country, favourite_game, bio")
                .eq("id", user.id)
                .maybeSingle();

            if (!active) return;

            if (fetchError) {
                setError(fetchError.message);
                setLoadingProfile(false);
                return;
            }

            if (data) {
                setProfile({
                    username: data.username ?? localProfile.username,
                    email: user.email ?? "",
                    country: data.country ?? localProfile.country,
                    favouriteGame: data.favourite_game ?? localProfile.favouriteGame,
                    bio: data.bio ?? localProfile.bio,
                });

                // Keep the private database email synchronized
                // with the currently verified Auth email.
                await supabase
                    .from("profiles")
                    .update({ email: user.email })
                    .eq("id", user.id);
            } else {
                setProfile({
                    ...defaultProfile,
                    ...localProfile,
                    email: user.email ?? "",
                });
            }

            if (active) setLoadingProfile(false);
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, [user?.id, user?.email, authLoading]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        if (name === "bio" && countWords(value) > 200) {
            setError("About Me cannot contain more than 200 words.");
            return;
        }

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSaved(false);
        setMessage("");
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!user) return;

        const username = profile.username.trim();
        const country = profile.country.trim();
        const bio = profile.bio.trim();
        const email = profile.email.trim();

        if (!username) {
            setError("Please enter a username.");
            return;
        }

        if (username.length > 20 || country.length > 20 ||
            profile.favouriteGame.length > 20) {
            setError("Username, country and favourite game must not exceed 20 characters.");
            return;
        }

        if (email.length > 254) {
            setError("Email cannot exceed 254 characters.");
            return;
        }

        if (countWords(bio) > 200) {
            setError("About Me cannot contain more than 200 words.");
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");
        setSaved(false);

        const profileData = {
            id: user.id,
            username,
            email: user.email,
            country,
            favourite_game: profile.favouriteGame,
            bio,
        };

        // Check whether this user's profile already exists.
        const { data: existing, error: checkError } = await supabase
            .from("profiles")
            .select("id")
            .eq("id", user.id)
            .maybeSingle();

        if (checkError) {
            setError(checkError.message);
            setSaving(false);
            return;
        }

        // Update existing profile or create a new one.
        const result = existing
            ? await supabase
                .from("profiles")
                .update(profileData)
                .eq("id", user.id)
            : await supabase
                .from("profiles")
                .insert(profileData);

        if (result.error) {
            if (result.error.code === "23505") {
                setError("That username is already taken. Try another.");
            } else if (result.error.code === "23514") {
                setError("One of your profile fields exceeds its allowed limit.");
            } else {
                setError(result.error.message);
            }

            setSaving(false);
            return;
        }

        // Migrate old browser profile data after successful saving.
        localStorage.removeItem("gamestake_profile");

        // Change email through Supabase Authentication.
        // Supabase may require confirmation before it becomes active.
        if (email && email.toLowerCase() !== (user.email || "").toLowerCase()) {
            const { error: emailError } = await supabase.auth.updateUser({
                email,
            });

            if (emailError) {
                setError(
                    `Profile saved, but email update failed: ${emailError.message}`
                );
                setSaving(false);
                return;
            }

            setMessage(
                "Profile saved. Check your email for the confirmation link to complete your email change."
            );
        } else {
            setMessage("Profile saved successfully.");
        }

        setSaved(true);
        setSaving(false);
    };

    const initial =
        profile.username.trim().charAt(0).toUpperCase() || "G";

    const wordCount = countWords(profile.bio);

    if (authLoading || loadingProfile) {
        return <div className="profile-page">Loading your profile...</div>;
    }

    if (!user) {
        return <div className="profile-page">Please log in to view your profile.</div>;
    }

    return (
        <div className="profile-page">

            <div className="profile-heading">
                <div>
                    <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
                    <h1>My Profile</h1>
                    <p>Manage your identity and gaming preferences.</p>
                </div>
                <div className="profile-heading-icon">◉</div>
            </div>

            <section className="profile-overview">
                <div className="profile-avatar">
                    {initial}
                    <span className="profile-avatar-status"></span>
                </div>

                <div className="profile-overview-info">
                    <span className="profile-player-label">
                        GAMING PROFILE
                    </span>

                    <h2>{profile.username || "GamePlayer"}</h2>
                    <p>{user.email}</p>

                    <div className="profile-tags">
                        <span>🌍 {profile.country || "Country not set"}</span>
                        <span>🎮 {profile.favouriteGame}</span>
                    </div>
                </div>

                <div className="profile-member">
                    <span className="profile-member-dot"></span>
                    PLAYER ACCOUNT
                </div>
            </section>

            <form className="profile-form" onSubmit={handleSubmit}>

                <div className="profile-section-heading">
                    <div>
                        <span className="profile-section-number">01</span>
                        <h2>Personal Information</h2>
                        <p>Keep your account details up to date.</p>
                    </div>
                    <span className="profile-section-icon">◈</span>
                </div>

                <div className="profile-fields">

                    <div className="profile-field">
                        <label htmlFor="profile-username">Username</label>
                        <input
                            id="profile-username"
                            name="username"
                            value={profile.username}
                            onChange={handleChange}
                            placeholder="Enter your username"
                            maxLength={20}
                            required
                        />
                        <small>Maximum 20 characters. Usernames are case-sensitive.</small>
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-email">Email Address</label>
                        <input
                            id="profile-email"
                            name="email"
                            type="email"
                            value={profile.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            maxLength={254}
                            required
                        />
                        <small>Email changes require confirmation.</small>
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-country">Country</label>
                        <input
                            id="profile-country"
                            name="country"
                            value={profile.country}
                            onChange={handleChange}
                            placeholder="Enter your country"
                            maxLength={20}
                        />
                        <small>Maximum 20 characters.</small>
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-game">Favourite Game</label>
                        <select
                            id="profile-game"
                            name="favouriteGame"
                            value={profile.favouriteGame}
                            onChange={handleChange}
                        >
                            <option>eFootball</option>
                            <option>EA FC</option>
                            <option>PUBG</option>
                            <option>Call of Duty</option>
                        </select>
                        <small>Maximum 20 characters.</small>
                    </div>

                    <div className="profile-field profile-bio-field">
                        <label htmlFor="profile-bio">About Me</label>
                        <textarea
                            id="profile-bio"
                            name="bio"
                            value={profile.bio}
                            onChange={handleChange}
                            placeholder="Tell other players about yourself..."
                            rows={4}
                        />
                        <small>
                            {wordCount}/200 words
                        </small>
                    </div>

                </div>

                <div className="profile-save-area">
                    <div className="profile-save-message">
                        {error ? (
                            <span style={{ color: "#ff7777" }}>{error}</span>
                        ) : saved ? (
                            <span className="profile-success">
                                ✓ {message}
                            </span>
                        ) : (
                            <span>
                                Your changes are saved when you press Save.
                            </span>
                        )}
                    </div>

                    <button
                        className="profile-save-button"
                        type="submit"
                        disabled={saving}
                    >
                        <span>{saving ? "Saving..." : "Save Changes"}</span>
                        <span>→</span>
                    </button>
                </div>

            </form>
        </div>
    );
}

export default Profile;
