
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChallenges } from "../context/ChallengeContext";
import "../styles/Pages.css";
import "../styles/CreateChallenge.css";

const games = ["eFootball", "EA FC", "PUBG", "Call of Duty"];

function CreateChallenge() {
    const navigate = useNavigate();
    const { addChallenge } = useChallenges();

    const [game, setGame] = useState("eFootball");
    const [amount, setAmount] = useState("100");
    const [teamName, setTeamName] = useState("");
    const [efootballUsername, setEfootballUsername] = useState("");
    const [matchDate, setMatchDate] = useState("");
    const [matchTime, setMatchTime] = useState("");
    const [creating, setCreating] = useState(false);
    const [notice, setNotice] = useState(null);
    const [createdChallengeId, setCreatedChallengeId] = useState(null);

    const today = new Date();
    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    function showNotice(type, title, message) {
        setNotice({ type, title, message });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (creating) return;

        if (
            !teamName.trim() ||
            !matchDate ||
            !matchTime ||
            (game === "eFootball" && !efootballUsername.trim())
        ) {
            showNotice(
                "error",
                "Missing information",
                "Please fill in all match details before publishing."
            );
            return;
        }

        if (
            !Number.isFinite(Number(amount)) ||
            Number(amount) < 10 ||
            Number(amount) > 10000
        ) {
            showNotice(
                "error",
                "Invalid entry amount",
                "Entry amount must be between 10 and 10,000 credits."
            );
            return;
        }

        setCreating(true);

        try {
            const result = await addChallenge({
                game,
                amount,
                creatorTeam: teamName.trim(),
                creatorEfootballUsername:
                    game === "eFootball"
                        ? efootballUsername.trim()
                        : null,
                matchDate,
                matchTime,
            });

            if (!result?.success) {
                showNotice(
                    "error",
                    "Challenge not created",
                    result?.message || "Something went wrong. Please try again."
                );
                return;
            }

            const challengeId =
                result.data?.id ??
                result.challenge?.id ??
                result.id;

            if (!challengeId) {
                showNotice(
                    "error",
                    "Challenge created",
                    "Your challenge was created, but its ID was not returned. Please check your challenges."
                );
                return;
            }

            setCreatedChallengeId(challengeId);

            showNotice(
                "success",
                "Challenge created successfully!",
                "Your challenge is ready. View its details now."
            );
        } catch (error) {
            showNotice(
                "error",
                "Something went wrong",
                error.message || "Could not create challenge."
            );
        } finally {
            setCreating(false);
        }
    }

    function closeNotice() {
        if (notice?.type === "success" && createdChallengeId) {
            navigate(`/ challenges / ${createdChallengeId} `);
            return;
        }

        setNotice(null);
    }

    return (
        <div className="page-container">
            <div className="eyebrow">ENTER THE ARENA</div>
            <h1>Create a challenge</h1>
            <p>
                Set your game, username, team and match schedule.
                Other players will see these details before joining.
            </p>

            <form
                className="challenge-modal create-challenge-form"
                onSubmit={handleSubmit}
            >
                <label>Game</label>
                <select
                    value={game}
                    onChange={(e) => setGame(e.target.value)}
                >
                    {games.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>

                {game === "eFootball" && (
                    <>
                        <label>Your eFootball username</label>
                        <input
                            type="text"
                            placeholder="Enter your exact in-game username"
                            value={efootballUsername}
                            onChange={(e) =>
                                setEfootballUsername(e.target.value)
                            }
                            maxLength={50}
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            required
                        />

                        <small className="modal-note">
                            Enter your username exactly as it appears in
                            eFootball. Capitalization matters. It will be
                            checked against your match-history screenshot.
                        </small>
                    </>
                )}

                <label>Entry amount (demo credits)</label>
                <input
                    type="number"
                    min="10"
                    max="10000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                />

                <label>Your team name</label>
                <input
                    type="text"
                    placeholder="Enter your team name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    maxLength={50}
                    required
                />

                <label>Match date</label>
                <input
                    type="date"
                    min={minimumDate}
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    required
                />

                <label>Match time</label>
                <input
                    type="time"
                    value={matchTime}
                    onChange={(e) => setMatchTime(e.target.value)}
                    required
                />

                {game === "eFootball" && (
                    <div className="prize-preview">
                        <span>Important verification notice</span>
                        <strong>Be accurate!</strong>
                        <small>
                            Your username and team must match the information
                            visible in your match-history screenshot. Incorrect
                            details may cause your result to be rejected.
                        </small>
                    </div>
                )}

                <div className="prize-preview">
                    <span>Total demo prize pool</span>
                    <strong>{Number(amount || 0) * 2} CR</strong>
                </div>

                <button
                    className="primary-button modal-submit"
                    type="submit"
                    disabled={creating}
                >
                    {creating ? "Publishing..." : "Publish challenge →"}
                </button>

                <small className="modal-note">
                    Demo credits only. No real-money wagering.
                </small>
            </form>

            {notice && (
                <div
                    className="create-feedback-backdrop"
                    onClick={() => {
                        if (notice.type !== "success") setNotice(null);
                    }}
                >
                    <div
                        className="create-feedback-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={`create - feedback - icon ${notice.type} `}>
                            {notice.type === "success" ? "✓" : "!"}
                        </div>

                        <span className="create-feedback-eyebrow">
                            {notice.type === "success" ? "SUCCESS" : "ATTENTION"}
                        </span>

                        <h2>{notice.title}</h2>
                        <p>{notice.message}</p>

                        <div className="create-feedback-actions">
                            <button
                                type="button"
                                className="create-feedback-primary"
                                onClick={closeNotice}
                            >
                                {notice.type === "success"
                                    ? "View my challenge →"
                                    : "Got it"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CreateChallenge;