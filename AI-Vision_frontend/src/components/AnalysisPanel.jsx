import { useTranslation } from "react-i18next";
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import "./AnalysisPanel.css";

const AnalysisPanel = ({
  analysis,
  isAnalyzing,
  sessionCountdown,
  streamedText,
}) => {
  const { t } = useTranslation();

  const contentRef = useRef(null);

  const [showScrollArrow, setShowScrollArrow] =
    useState(false);

  const autoScrollRef = useRef(null);

  const isUserInteractingRef =
    useRef(false);

  // ===== FIXED =====
  const result = analysis?.result || {};

  useEffect(() => {
    if (analysis) {
      isUserInteractingRef.current =
        false;

      setTimeout(() => {
        checkScroll();
        startAutoScroll();
      }, 600);
    }

    return stopAutoScroll;
  }, [analysis]);

  // ===== AUTO SCROLL =====
  const startAutoScroll = () => {
    stopAutoScroll();

    if (
      !contentRef.current ||
      isUserInteractingRef.current
    )
      return;

    let lastTime = performance.now();

    const scrollSpeed = 0.30;

    const scrollLoop = (time) => {
      if (
        !contentRef.current ||
        isUserInteractingRef.current
      )
        return;

      const delta = time - lastTime;

      lastTime = time;

      const {
        scrollTop,
        scrollHeight,
        clientHeight,
      } = contentRef.current;

      if (
        scrollTop + clientHeight >=
        scrollHeight - 1
      ) {
        stopAutoScroll();

        return;
      }

      contentRef.current.scrollTop +=
        delta * scrollSpeed;

      autoScrollRef.current =
        requestAnimationFrame(scrollLoop);
    };

    autoScrollRef.current =
      requestAnimationFrame(scrollLoop);
  };

  const stopAutoScroll = () => {
    if (autoScrollRef.current) {
      cancelAnimationFrame(
        autoScrollRef.current
      );

      autoScrollRef.current = null;
    }
  };

  const handleUserInteraction = () => {
    isUserInteractingRef.current = true;

    stopAutoScroll();
  };

  const checkScroll = () => {
    if (!contentRef.current) return;

    const {
      scrollTop,
      scrollHeight,
      clientHeight,
    } = contentRef.current;

    setShowScrollArrow(
      scrollHeight > clientHeight &&
        scrollTop + clientHeight <
          scrollHeight - 10
    );
  };

  const handleScrollDown = () => {
    handleUserInteraction();

    contentRef.current?.scrollBy({
      top:
        contentRef.current.clientHeight *
        0.8,
      behavior: "smooth",
    });
  };

  const formatTime = (seconds) => {
    if (seconds == null) return "";

    const m = Math.floor(seconds / 60);

    const s = seconds % 60;

    return `${m}:${s
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <section className="glass-card right-panel">
      {/* HEADER */}
      <div className="section-header">
        <h2>{t("AI Outfit Report")}</h2>

        <span className="sub-badge">
          Analysis Output
        </span>
      </div>

      {/* EMPTY */}
      {!analysis && !isAnalyzing && (
        <div className="empty-state">
          <div className="empty-icon">
            📷
          </div>

          <h3>Waiting for capture</h3>

          <p>
            Capture or upload an image to
            begin outfit analysis.
          </p>
        </div>
      )}

      {/* LOADING */}
      {isAnalyzing && (
        <div className="loading-box">
          <div className="spinner" />

          <h3>Analyzing outfit...</h3>

          <div className="streamed-text-container">
            <p>
              {streamedText ||
                "Analyzing outfit with AI..."}

              <span className="typing-cursor">
                &nbsp;
              </span>
            </p>
          </div>
        </div>
      )}

      {/* RESULT */}
      {analysis && (
        <>
          <div
            className="analysis-content"
            ref={contentRef}
            onScroll={checkScroll}
            onWheel={
              handleUserInteraction
            }
            onTouchMove={
              handleUserInteraction
            }
            onMouseDown={
              handleUserInteraction
            }
          >
            {/* TIMER */}
            {sessionCountdown !==
              null && (
              <div className="session-timer">
                Session expires in:{" "}
                {formatTime(
                  sessionCountdown
                )}
              </div>
            )}

            {/* TOP SUMMARY */}
            <div className="top-summary">
              <div className="score-card">
                <h3>
                  Professional Score
                </h3>

                <span>
                  {result.scores ?? 0}/10
                </span>
              </div>

              <div className="highlight-card">
                <h4>Outfit Type</h4>

                <p>
                  {result.type ||
                    "Unknown"}
                </p>
              </div>

              <div className="highlight-card">
                <h4>
                  Office Appropriate
                </h4>

                <p>
                  {result.office_fit ||
                    "Unknown"}
                </p>
              </div>
            </div>

            {/* INFO GRID */}
            <div className="info-grid">
              <Info
                title="Gender"
                value={result.gender}
              />

              <Info
                title="Upper Wear"
                value={result.upper}
              />

              <Info
                title="Lower Wear"
                value={
                  result.lower ||
                  "Not detected"
                }
              />

              <Info
                title="Footwear"
                value={result.footwear}
              />

              <Info
                title="Accessories"
                value={
                  result.accessories
                }
              />
            </div>

            {/* FEEDBACK */}
            <div className="reason-box">
              <h4>Feedback</h4>

              <ul>
                {result.feedback
                  ?.length ? (
                  result.feedback.map(
                    (item, i) => (
                      <li key={i}>
                        {item}
                      </li>
                    )
                  )
                ) : (
                  <li>
                    No feedback available.
                  </li>
                )}
              </ul>
            </div>

            {/* SUGGESTIONS */}
            <div className="suggestion-box">
              <h4>Suggestions</h4>

              <ul>
                {result.suggestions
                  ?.length ? (
                  result.suggestions.map(
                    (item, i) => (
                      <li key={i}>
                        {item}
                      </li>
                    )
                  )
                ) : (
                  <li>
                    No suggestions
                    available.
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* SCROLL BUTTON */}
          {showScrollArrow && (
            <button
              className="scroll-down-arrow"
              onClick={handleScrollDown}
            >
              ⌄
            </button>
          )}
        </>
      )}
    </section>
  );
};

const Info = ({ title, value }) => (
  <div className="info-card">
    <h4>{title}</h4>

    <p>{value || "Not available"}</p>
  </div>
);

export default AnalysisPanel;