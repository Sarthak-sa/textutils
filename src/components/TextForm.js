import React, { useState, useEffect, useRef } from "react";

// Sample prompts for copy-typing mode (advanced typing helper)
const TYPING_PROMPTS = [
  "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!",
  "Programming is the art of telling another human what one wants the computer to do. Clean code is code that is easy to understand and change.",
  "Typography is the craft of endowing human language with a durable visual form. Good typography helps readers focus on the meaning of the text.",
];

export default function TextForm(props) {
  // Typing helper state
  const [typingHelperMode, setTypingHelperMode] = useState("off"); // 'off' | 'free' | 'timed' | 'copy'
  const [isTypingHelperActive, setIsTypingHelperActive] = useState(false);
  const [typingStartTime, setTypingStartTime] = useState(null);
  const [typingBaseLength, setTypingBaseLength] = useState(0);
  const [typingEndTime, setTypingEndTime] = useState(null); // for timed tests
  const [typingTestComplete, setTypingTestComplete] = useState(false);
  const [typingFinalStats, setTypingFinalStats] = useState(null); // frozen stats when timed test ends
  const [copyPromptIndex, setCopyPromptIndex] = useState(0);
  const textLengthAtEndRef = useRef(0);

  // Uppercase Function
  const handelUpClick = () => {
    let newText = text.toUpperCase();
    setText(newText);
  };
  // Lowercase Function
  const handelLoClick = () => {
    let newText = text.toLowerCase();
    setText(newText);
  };
  // ClearText Function
  const handelClearClick = () => {
    let newText = "";
    setText(newText);
  };
  // Copy Function
  const handelCopyClick = () => {
    // let myBox = document.getElementById("myBox");
    navigator.clipboard.writeText(text);
  };
  // ExtraSpaces Function
  const handleExtraSpaces = () => {
    let newText = text.split(/[ ]+/);
    setText(newText.join(" "));
  };
  //
  const handelOnChange = (event) => {
    setText(event.target.value);
  };

  const [text, setText] = useState("");

  // Typing helper: start free practice
  const handleStartFreeHelper = () => {
    setTypingHelperMode("free");
    setIsTypingHelperActive(true);
    setTypingStartTime(Date.now());
    setTypingBaseLength(text.length);
    setTypingEndTime(null);
    setTypingTestComplete(false);
    setTypingFinalStats(null);
  };

  // Typing helper: start timed test (duration in seconds)
  const handleStartTimedTest = (durationSeconds) => {
    setTypingHelperMode("timed");
    setIsTypingHelperActive(true);
    const now = Date.now();
    setTypingStartTime(now);
    setTypingEndTime(now + durationSeconds * 1000);
    setTypingBaseLength(text.length);
    setTypingTestComplete(false);
    setTypingFinalStats(null);
  };

  // Typing helper: start copy-typing test
  const handleStartCopyTest = () => {
    setTypingHelperMode("copy");
    setIsTypingHelperActive(true);
    setTypingStartTime(Date.now());
    setTypingBaseLength(0);
    setTypingEndTime(null);
    setTypingTestComplete(false);
    setTypingFinalStats(null);
    setText(""); // start with empty input for copy test
  };

  const handleResetTypingHelper = () => {
    setTypingHelperMode("off");
    setIsTypingHelperActive(false);
    setTypingStartTime(null);
    setTypingEndTime(null);
    setTypingTestComplete(false);
    setTypingFinalStats(null);
    setTypingBaseLength(text.length);
  };

  // Keep ref updated so we can read latest length when timer ends
  textLengthAtEndRef.current = text.length;

  // When timed test ends, freeze final stats
  useEffect(() => {
    if (!isTypingHelperActive || !typingEndTime || typingTestComplete) return;
    const check = () => {
      const now = Date.now();
      if (now >= typingEndTime) {
        setTypingTestComplete(true);
        const elapsedMs = typingEndTime - typingStartTime;
        const elapsedMinutes = elapsedMs / 60000;
        const charsTyped = Math.max(0, textLengthAtEndRef.current - typingBaseLength);
        const wordsTyped = charsTyped / 5;
        const wpm = elapsedMinutes > 0 ? wordsTyped / elapsedMinutes : 0;
        const cpm = elapsedMinutes > 0 ? charsTyped / elapsedMinutes : 0;
        setTypingFinalStats({
          wpm,
          cpm,
          charsTyped,
          elapsedMinutes: elapsedMs / 60000,
        });
      }
    };
    const id = setInterval(check, 100);
    return () => clearInterval(id);
  }, [
    isTypingHelperActive,
    typingEndTime,
    typingStartTime,
    typingBaseLength,
    typingTestComplete,
  ]);

  // Typing helper: live stats and frozen (final) stats
  const now = Date.now();
  const isTimedRunning = isTypingHelperActive && typingHelperMode === "timed" && typingEndTime && !typingTestComplete;
  const effectiveEnd = typingEndTime && isTimedRunning ? Math.min(now, typingEndTime) : typingEndTime;
  const elapsedMs = typingStartTime && effectiveEnd ? effectiveEnd - typingStartTime : (typingStartTime ? now - typingStartTime : 0);
  const elapsedMinutes = elapsedMs / 60000;

  let charsTyped = 0;
  let correctChars = 0;
  let accuracy = 100;

  if (typingHelperMode === "copy" && isTypingHelperActive && typingStartTime) {
    const prompt = TYPING_PROMPTS[copyPromptIndex] || "";
    const len = Math.min(text.length, prompt.length);
    for (let i = 0; i < len; i++) {
      if (text[i] === prompt[i]) correctChars++;
    }
    charsTyped = text.length;
    accuracy = len > 0 ? (correctChars / len) * 100 : 100;
  } else {
    charsTyped = Math.max(0, text.length - typingBaseLength);
  }

  const wordsTyped = typingHelperMode === "copy" ? correctChars / 5 : charsTyped / 5;
  const wpm = elapsedMinutes > 0.01 && (charsTyped > 0 || correctChars > 0)
    ? wordsTyped / elapsedMinutes
    : 0;
  const cpm = elapsedMinutes > 0.01 && (charsTyped > 0 || correctChars > 0)
    ? (typingHelperMode === "copy" ? correctChars : charsTyped) / elapsedMinutes
    : 0;

  const typingStats = typingTestComplete && typingFinalStats
    ? { ...typingFinalStats, accuracy: typingHelperMode === "copy" ? accuracy : 100 }
    : { wpm, cpm, charsTyped: typingHelperMode === "copy" ? text.length : charsTyped, elapsedMinutes, accuracy: typingHelperMode === "copy" ? accuracy : 100 };

  const countdownSeconds = isTimedRunning && typingEndTime
    ? Math.max(0, Math.ceil((typingEndTime - now) / 1000))
    : null;

  return (
    <>
      <div
        className="container textform-container"
        style={{
          color: props.mode === "dark" ? "white" : "black",
        }}
      >
        <div className="textform-header">
          <div>
            <h1 className="textform-heading">{props.heading}</h1>
            <p className="textform-subtitle">
              Clean, transform, and analyze your text in seconds.
            </p>
          </div>
        </div>
        <div className="mb-3">
          <textarea
            className="form-control textform-textarea"
            id="myBox"
            rows="5"
            value={text}
            onChange={handelOnChange}
            style={{
              backgroundColor: props.mode === "dark" ? "#111827" : "white",
              color: props.mode === "dark" ? "white" : "black",
            }}
          ></textarea>
        </div>
        <div className="textform-actions">
          <button
            disabled={text.length === 0}
            className="btn btn-primary"
            onClick={handelUpClick}
          >
            Convert to uppercase
          </button>
          <button
            disabled={text.length === 0}
            className="btn btn-primary"
            onClick={handelLoClick}
          >
            Convert to lowercase
          </button>
          <button
            disabled={text.length === 0}
            className="btn btn-primary"
            onClick={handelClearClick}
          >
            Clear text
          </button>
          <button
            disabled={text.length === 0}
            className="btn btn-primary"
            onClick={handelCopyClick}
          >
            Copy text
          </button>
          <button
            disabled={text.length === 0}
            className="btn btn-primary"
            onClick={handleExtraSpaces}
          >
            Remove extra spaces
          </button>
          <button
            className="btn btn-success"
            onClick={handleStartFreeHelper}
            disabled={isTypingHelperActive}
          >
            Typing speed: free practice
          </button>
          <button
            className="btn btn-outline-success"
            onClick={() => handleStartTimedTest(30)}
            disabled={isTypingHelperActive}
          >
            30s test
          </button>
          <button
            className="btn btn-outline-success"
            onClick={() => handleStartTimedTest(60)}
            disabled={isTypingHelperActive}
          >
            1 min test
          </button>
          <button
            className="btn btn-outline-success"
            onClick={() => handleStartTimedTest(120)}
            disabled={isTypingHelperActive}
          >
            2 min test
          </button>
          <span className="typing-helper-prompt-select">
            <span className="me-2" style={{ fontSize: "0.9rem", opacity: 0.9 }}>
              Copy test prompt:
            </span>
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                className={`btn btn-sm ${i === copyPromptIndex ? "btn-success" : "btn-outline-success"}`}
                onClick={() => setCopyPromptIndex(i)}
                disabled={isTypingHelperActive}
                title={TYPING_PROMPTS[i].slice(0, 40) + "…"}
              >
                {i + 1}
              </button>
            ))}
          </span>
          <button
            className="btn btn-outline-success"
            onClick={handleStartCopyTest}
            disabled={isTypingHelperActive}
          >
            Copy-typing test
          </button>
          <button
            className="btn btn-outline-secondary"
            onClick={handleResetTypingHelper}
            disabled={!isTypingHelperActive}
          >
            Reset typing helper
          </button>
        </div>
      </div>
      <div
        className="container text-summary-container"
        style={{
          color: props.mode === "dark" ? "white" : "black",
        }}
      >
        <h2 className="my-3">Your text summary</h2>

        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-label">Words</div>
            <div className="summary-value">
              {
                text.split(/\s+/).filter((element) => {
                  return element.length !== 0;
                }).length
              }
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Characters</div>
            <div className="summary-value">{text.length}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Estimated read time</div>
            <div className="summary-value">
              {(
                0.008 *
                text.split(" ").filter((element) => {
                  return element.length !== 0;
                }).length
              ).toFixed(2)}{" "}
              min
            </div>
          </div>
        </div>

        <h3 className="my-3">Preview</h3>
        <div className="preview-box">
          {text.length > 0 ? (
            <p>{text}</p>
          ) : (
            <p className="preview-placeholder">
              Start typing above to see a live preview of your text here.
            </p>
          )}
        </div>

        <div className="typing-helper">
          <h3 className="my-3">Typing speed helper</h3>
          {!isTypingHelperActive || !typingStartTime ? (
            <>
              <p className="textform-subtitle mb-3">
                <strong>Free practice</strong> — type anything; see live WPM.{" "}
                <strong>Timed test</strong> — 30s / 1m / 2m; get final WPM when time ends.{" "}
                <strong>Copy test</strong> — type the sample prompt; see WPM and accuracy.
              </p>
              <p>Pick a mode above and click its button to start.</p>
            </>
          ) : typingHelperMode === "copy" ? (
            <>
              <div className="typing-prompt-box mb-3">
                <div className="summary-label mb-2">Type this (prompt {copyPromptIndex + 1} of {TYPING_PROMPTS.length})</div>
                <p className="typing-prompt-text">
                  {TYPING_PROMPTS[copyPromptIndex]}
                </p>
                <div className="typing-prompt-actions mt-2">
                  {TYPING_PROMPTS.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`btn btn-sm ${i === copyPromptIndex ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => setCopyPromptIndex(i)}
                      disabled={isTypingHelperActive && typingStartTime}
                    >
                      Prompt {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              {(typingStats.charsTyped > 0 || typingStats.accuracy < 100) && (
                <div className="summary-grid">
                  <div className="summary-card">
                    <div className="summary-label">Accuracy</div>
                    <div className="summary-value">{typingStats.accuracy.toFixed(1)}%</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">Characters typed</div>
                    <div className="summary-value">{typingStats.charsTyped}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">Elapsed time</div>
                    <div className="summary-value">
                      {typingStats.elapsedMinutes.toFixed(2)} min
                    </div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">Speed (net WPM)</div>
                    <div className="summary-value">
                      {typingStats.wpm.toFixed(1)} WPM
                    </div>
                  </div>
                </div>
              )}
              {typingStats.charsTyped === 0 && typingStats.accuracy === 100 && (
                <p>Start typing the prompt above in the text area to see your accuracy and speed.</p>
              )}
            </>
          ) : typingHelperMode === "timed" && countdownSeconds !== null && !typingTestComplete ? (
            <>
              <div className="typing-countdown mb-3">
                <span className="typing-countdown-label">Time left</span>
                <span className="typing-countdown-value">{countdownSeconds}s</span>
              </div>
              <div className="summary-grid">
                <div className="summary-card">
                  <div className="summary-label">Characters so far</div>
                  <div className="summary-value">{typingStats.charsTyped}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-label">Current speed</div>
                  <div className="summary-value">
                    {typingStats.wpm.toFixed(1)} WPM
                  </div>
                </div>
              </div>
            </>
          ) : typingTestComplete && typingFinalStats ? (
            <>
              <div className="typing-complete-banner mb-3">Test complete!</div>
              <div className="summary-grid">
                <div className="summary-card">
                  <div className="summary-label">Final WPM</div>
                  <div className="summary-value">{typingFinalStats.wpm.toFixed(1)}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-label">Characters typed</div>
                  <div className="summary-value">{typingFinalStats.charsTyped}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-label">Time</div>
                  <div className="summary-value">
                    {(typingFinalStats.elapsedMinutes * 60).toFixed(0)}s
                  </div>
                </div>
              </div>
            </>
          ) : typingStats.charsTyped === 0 && typingHelperMode !== "copy" ? (
            <p>Start typing to see your live typing speed.</p>
          ) : (
            <div className="summary-grid">
              <div className="summary-card">
                <div className="summary-label">Characters typed</div>
                <div className="summary-value">{typingStats.charsTyped}</div>
              </div>
              <div className="summary-card">
                <div className="summary-label">Elapsed time</div>
                <div className="summary-value">
                  {typingStats.elapsedMinutes.toFixed(2)} min
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-label">Current speed</div>
                <div className="summary-value">
                  {typingStats.wpm.toFixed(1)} WPM (
                  {Math.round(typingStats.cpm)} chars/min)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
