import React, { useState, useEffect, useRef } from "react";
import "./App.css"; // Move the CSS styles into a separate file
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart,
  faStar,
  faBolt,
  faGem,
  faLeaf,
  faMoon,
  faSun,
  faCloud,
  faTree,
  faPaw,
  faRocket,
  faAnchor,
  faCar,
  faBicycle,
  faPlane,
  faShip,
  faUmbrella,
  faGraduationCap,
  faRedo,
  faTrophy,
  faTimesCircle,
  faClock,
  faCheckCircle
} from "@fortawesome/free-solid-svg-icons";

const iconList = [
  faHeart,
  faStar,
  faBolt,
  faGem,
  faLeaf,
  faMoon,
  faSun,
  faCloud,
  faTree,
  faPaw,
  faRocket,
  faAnchor,
  faCar,
  faBicycle,
  faPlane,
  faShip,
  faUmbrella,
  faGraduationCap
];


export default function App() {
  const [difficulty, setDifficulty] = useState("easy");
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [maxPairs, setMaxPairs] = useState(4);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [clickDisabled, setClickDisabled] = useState(false);
  const [history, setHistory] = useState(
    JSON.parse(localStorage.getItem("memoryHistory")) || []
  );
  const timerRef = useRef(null);

  // Map difficulty to board settings
  const difficultySettings = {
    easy: { rows: 4, cols: 2, time: 60 },
    medium: { rows: 4, cols: 4, time: 90 },
    hard: { rows: 6, cols: 4, time: 120 }
  };

  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line
  }, [difficulty]);

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft <= 0 && gameActive) {
      endGame(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, gameActive]);

  function startNewGame() {
    clearTimeout(timerRef.current);
    const { rows, cols, time } = difficultySettings[difficulty];
    const totalPairs = (rows * cols) / 2;

    setMaxPairs(totalPairs);
    setMatchedPairs(0);
    setScore(0);
    setTimeLeft(time);
    setFlipped([]);
    setMatched([]);
    setGameActive(true);
    setClickDisabled(false);

    // pick icons
    const selected = iconList.slice(0, totalPairs);
    const values = [...selected, ...selected].sort(() => Math.random() - 0.5);

    const cardData = values.map((icon, index) => ({
      id: index,
      icon,
      flipped: false,
      matched: false
    }));

    setCards(cardData);
  }

  function flipCard(index) {
    if (!gameActive || clickDisabled) return;
    if (flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      checkMatch(newFlipped);
    }
  }

  function checkMatch(pair) {
    setClickDisabled(true);
    const [i1, i2] = pair;
    if (cards[i1].icon === cards[i2].icon) {
      setMatched((prev) => [...prev, i1, i2]);
      setMatchedPairs((prev) => prev + 1);
      setScore((s) => s + 10);

      if (matchedPairs + 1 === maxPairs) {
        endGame(true);
      }
      setFlipped([]);
      setClickDisabled(false);
    } else {
      setTimeout(() => {
        setFlipped([]);
        setClickDisabled(false);
      }, 1000);
    }
  }

  function endGame(isWin) {
    clearTimeout(timerRef.current);
    setGameActive(false);
    if (isWin) {
      setScore((s) => s + Math.floor(timeLeft / 2));
    }
    addToHistory(isWin ? "Win" : "Lose");
  }

  function addToHistory(result) {
    const entry = {
      result,
      score: score + (result === "Win" ? Math.floor(timeLeft / 2) : 0),
      matches: `${matchedPairs}/${maxPairs}`,
      difficulty,
      timestamp: new Date().toLocaleString()
    };
    const newHistory = [...history, entry].slice(-10);
    setHistory(newHistory);
    localStorage.setItem("memoryHistory", JSON.stringify(newHistory));
  }

  return (
    <div>
      <h1>Memory Card Game</h1>
      <div className="container">
        <div className="game-controls">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy (4x2, 60s)</option>
            <option value="medium">Medium (4x4, 90s)</option>
            <option value="hard">Hard (6x4, 120s)</option>
          </select>
          <button className="reset-btn" onClick={startNewGame}>
            <FontAwesomeIcon icon={faRedo} className="icon" />
            Reset Game
          </button>
        </div>

        <div className="game-info">
          <span>
            <FontAwesomeIcon icon={faStar} className="icon" /> Score: {score}
          </span>
          <span>
            <FontAwesomeIcon icon={faClock} className="icon" /> Time Left:{" "}
            {timeLeft}s
          </span>
          <span>
            <FontAwesomeIcon icon={faCheckCircle} className="icon" /> Matches:{" "}
            {matchedPairs}/{maxPairs}
          </span>
        </div>

        <div
          className="board"
          style={{
            gridTemplateColumns: `repeat(${
              difficultySettings[difficulty].cols
            }, 80px)`
          }}
        >
          {cards.map((card, index) => {
            const isFlipped =
              flipped.includes(index) || matched.includes(index);
            return (
              <div
                key={card.id}
                className={`card ${isFlipped ? "flipped" : ""} ${
                  matched.includes(index) ? "matched" : ""
                }`}
                onClick={() => flipCard(index)}
              >
                <div className="card-face card-back"></div>
                <div className="card-face card-front">
                  <FontAwesomeIcon icon={card.icon} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="history">
          <h3>
            <FontAwesomeIcon icon={faClock} className="icon" />
            Game History
          </h3>
          {history.length === 0 ? (
            <div>No games played yet</div>
          ) : (
            history
              .slice()
              .reverse()
              .map((item, idx) => (
                <div
                  key={idx}
                  className={`history-item ${item.result.toLowerCase()}`}
                >
                  <FontAwesomeIcon
                    icon={item.result === "Win" ? faTrophy : faTimesCircle}
                    className="icon"
                  />
                  {item.timestamp}: {item.result} (Score: {item.score}, Matches:{" "}
                  {item.matches}, Difficulty:{" "}
                  {item.difficulty.charAt(0).toUpperCase() +
                    item.difficulty.slice(1)}
                  )
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
