import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import { useAuth } from "../context/AuthContext";
import "../styles/Pages.css";
import "../styles/Challenges.css";

function Challenges() {
    const { challenges, loadingChallenges } = useChallenges();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [selectedGame, setSelectedGame] = useState("All");

    const openChallenges = challenges.filter(
        challenge => challenge.status === "Open"
    );

    const games = [
        "All",
        ...new Set(
            openChallenges
                .map(challenge => challenge.game)
                .filter(Boolean)
        ),
    ];

    const displayedChallenges = useMemo(() => {
        let result = [...openChallenges];
        const searchText = search.trim().toLowerCase();

        if (searchText) {
            result = result.filter(challenge =>
                [
                    challenge.game,
                    challenge.player,
                    challenge.creatorTeam,
                ].some(value =>
                    String(value || "").toLowerCase().includes(searchText)
                )
            );
        }

        if (selectedGame !== "All") {
            result = result.filter(
                challenge => challenge.game === selectedGame
            );
        }

        result.sort((a, b) => {
            const amountA = Number(a.amount) || 0;
            const amountB = Number(b.amount) || 0;

            const timeA = a.matchScheduledAt
                ? new Date(a.matchScheduledAt).getTime()
                : Infinity;

            const timeB = b.matchScheduledAt
                ? new Date(b.matchScheduledAt).getTime()
                : Infinity;

            const createdA = a.createdAt
                ? new Date(a.createdAt).getTime()
                : 0;

            const createdB = b.createdAt
                ? new Date(b.createdAt).getTime()
                : 0;

            switch (sortBy) {
                case "price-low":
                    return amountA - amountB;
                case "price-high":
                    return amountB - amountA;
                case "time-soon":
                    return timeA - timeB;
                case "time-late":
                    return timeB - timeA;
                case "oldest":
                    return createdA - createdB;
                case "game-az":
                    return String(a.game || "").localeCompare(
                        String(b.game || "")
                    );
                case "prize-high":
                    return amountB - amountA;
                case "newest":
                default:
                    return createdB - createdA;
            }
        });

        return result;
    }, [openChallenges, search, selectedGame, sortBy]);

    const totalPrizePool = openChallenges.reduce(
        (total, challenge) => total + (Number(challenge.amount) || 0) * 2,
        0
    );

    const uniqueGames = new Set(
        openChallenges.map(challenge => challenge.game).filter(Boolean)
    ).size;

    function handleViewChallenge(id) {
        if (!user) {
            setShowAuthPrompt(true);
            return;
        }

        navigate(`/challenges/${id}`);
    }

    function formatMatchDate(date) {
        if (!date) return "Not scheduled";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "Not scheduled";

        return parsedDate.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    function formatMatchTime(date) {
        if (!date) return "Not set";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "Not set";

        return parsedDate.toLocaleTimeString("en-KE", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    }

    function getGameInitials(game) {
        if (!game) return "GS";

        const words = game.trim().split(/\s+/);

        return words.length > 1
            ? words.map(word => word[0]).join("").slice(0, 2).toUpperCase()
            : game.slice(0, 2).toUpperCase();
    }

    return (
        <div className="page-container challenges-page">

            {/* PAGE HEADER */}
            <div className="market-header">
                <div>
                    <div className="market-eyebrow">
                        <span className="market-live-dot"></span>
                        LIVE MARKETPLACE
                    </div>

                    <h1>Find your next <span>challenge.</span></h1>

                    <p>
                        Compete against other players, put your skills to the test
                        and claim the prize.
                    </p>
                </div>

                <button
                    className="market-create-button"
                    onClick={() => {
                        if (!user) {
                            setShowAuthPrompt(true);
                            return;
                        }

                        navigate("/create-challenge");
                    }}
                >
                    <span>＋</span> Create challenge
                </button>
            </div>

            {/* SUMMARY */}
            <div className="market-stats">
                <div className="market-stat">
                    <div className="market-stat-icon">⚔</div>
                    <div>
                        <span>Open challenges</span>
                        <strong>{openChallenges.length}</strong>
                    </div>
                </div>

                <div className="market-stat">
                    <div className="market-stat-icon">🎮</div>
                    <div>
                        <span>Games available</span>
                        <strong>{uniqueGames}</strong>
                    </div>
                </div>

                <div className="market-stat">
                    <div className="market-stat-icon">🏆</div>
                    <div>
                        <span>Total prize pool</span>
                        <strong>{totalPrizePool.toLocaleString()} CR</strong>
                    </div>
                </div>
            </div>

            {/* FILTERS */}
            <div className="market-section-heading">
                <div>
                    <h2>Available challenges</h2>
                    <p>Find an opponent and get in the game.</p>
                </div>

                <span className="market-results-badge">
                    {displayedChallenges.length} available
                </span>
            </div>

            <div className="market-toolbar">
                <div className="market-search">
                    <span>⌕</span>
                    <input
                        type="text"
                        placeholder="Search games, players or teams..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="market-selects">
                    <select
                        value={selectedGame}
                        onChange={e => setSelectedGame(e.target.value)}
                        aria-label="Filter by game"
                    >
                        {games.map(game => (
                            <option key={game} value={game}>
                                {game === "All" ? "All games" : game}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                        aria-label="Sort challenges"
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="price-low">Entry: Low to high</option>
                        <option value="price-high">Entry: High to low</option>
                        <option value="time-soon">Match: Soonest</option>
                        <option value="time-late">Match: Latest</option>
                        <option value="game-az">Game: A–Z</option>
                        <option value="prize-high">Highest prize pool</option>
                    </select>
                </div>
            </div>

            {/* GAME FILTER CHIPS */}
            <div className="market-game-chips">
                {games.map(game => (
                    <button
                        key={game}
                        type="button"
                        className={selectedGame === game ? "active" : ""}
                        onClick={() => setSelectedGame(game)}
                    >
                        {game === "All" ? "All games" : game}
                    </button>
                ))}
            </div>

            {/* CHALLENGE GRID */}
            {loadingChallenges ? (
                <div className="market-state">
                    <div className="market-loader"></div>
                    <h3>Finding challenges</h3>
                    <p>Loading available matches...</p>
                </div>
            ) : displayedChallenges.length === 0 ? (
                <div className="market-state">
                    <div className="market-empty-icon">⚔</div>
                    <h3>
                        {openChallenges.length === 0
                            ? "No challenges yet"
                            : "No matching challenges"}
                    </h3>
                    <p>
                        {openChallenges.length === 0
                            ? "Be the first to create a challenge and invite others to compete."
                            : "Try changing your search or filters to find a match."}
                    </p>

                    {search || selectedGame !== "All" ? (
                        <button
                            className="market-reset-button"
                            onClick={() => {
                                setSearch("");
                                setSelectedGame("All");
                                setSortBy("newest");
                            }}
                        >
                            Clear filters
                        </button>
                    ) : (
                        <button
                            className="market-reset-button"
                            onClick={() => {
                                if (!user) {
                                    setShowAuthPrompt(true);
                                    return;
                                }

                                navigate("/create-challenge");
                            }}
                        >
                            Create a challenge
                        </button>
                    )}
                </div>
            ) : (
                <div className="market-grid">
                    {displayedChallenges.map(challenge => (
                        <article className="market-card" key={challenge.id}>

                            <div className="market-card-top">
                                <div className="market-game-info">
                                    <div className="market-game-avatar">
                                        {getGameInitials(challenge.game)}
                                    </div>

                                    <div>
                                        <h3>{challenge.game || "Gaming challenge"}</h3>
                                        <span>Community challenge</span>
                                    </div>
                                </div>

                                <span className="market-open-status">
                                    <span></span> Open
                                </span>
                            </div>

                            <div className="market-entry-area">
                                <div>
                                    <span className="market-small-label">
                                        ENTRY AMOUNT
                                    </span>
                                    <strong>
                                        {Number(challenge.amount || 0).toLocaleString()}{" "}
                                        <small>CR</small>
                                    </strong>
                                </div>

                                <div className="market-prize">
                                    <span className="market-small-label">
                                        TOTAL PRIZE
                                    </span>
                                    <strong>
                                        {(Number(challenge.amount || 0) * 2).toLocaleString()}{" "}
                                        <small>CR</small>
                                    </strong>
                                </div>
                            </div>

                            <div className="market-card-divider"></div>

                            <div className="market-creator">
                                <div className="market-player-avatar">
                                    {(challenge.player || "P").charAt(0).toUpperCase()}
                                </div>

                                <div className="market-creator-details">
                                    <span>CHALLENGE CREATED BY</span>
                                    <strong>{challenge.player || "Player"}</strong>
                                </div>

                                <div className="market-team">
                                    <span>TEAM</span>
                                    <strong>{challenge.creatorTeam || "Not provided"}</strong>
                                </div>
                            </div>

                            <div className="market-match-details">
                                <div>
                                    <span>◷</span>
                                    <div>
                                        <small>MATCH DATE</small>
                                        <strong>
                                            {formatMatchDate(challenge.matchScheduledAt)}
                                        </strong>
                                    </div>
                                </div>

                                <div>
                                    <span>◴</span>
                                    <div>
                                        <small>KICK-OFF</small>
                                        <strong>
                                            {formatMatchTime(challenge.matchScheduledAt)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="market-view-button"
                                onClick={() => handleViewChallenge(challenge.id)}
                            >
                                View challenge <span>→</span>
                            </button>
                        </article>
                    ))}
                </div>
            )}

            {/* AUTH MODAL */}
            {showAuthPrompt && (
                <div
                    className="market-modal-backdrop"
                    onClick={() => setShowAuthPrompt(false)}
                >
                    <div
                        className="market-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="market-modal-close"
                            onClick={() => setShowAuthPrompt(false)}
                        >
                            ×
                        </button>

                        <div className="market-modal-icon">⚔</div>

                        <span className="market-modal-eyebrow">
                            ACCOUNT REQUIRED
                        </span>

                        <h2>Ready to compete?</h2>

                        <p>
                            Sign in or create a GameStake account to view challenge
                            details and join the competition.
                        </p>

                        <button
                            className="market-modal-primary"
                            onClick={() => navigate("/login")}
                        >
                            Sign in
                        </button>

                        <button
                            className="market-modal-secondary"
                            onClick={() => navigate("/register")}
                        >
                            Create an account
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Challenges;