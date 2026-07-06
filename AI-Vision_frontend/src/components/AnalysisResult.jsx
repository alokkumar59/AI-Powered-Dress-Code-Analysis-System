import React from "react";
import "./ShareReport.css";

import {
  Shirt,
  User,
  Footprints,
  CalendarDays,
  Link2,
  Copy,
  Clock3,
  CheckCircle2,
  Lightbulb,
  BadgeCheck,
  Sparkles,
} from "lucide-react";

export default function ShareReport() {
  return (
    <div className="share-page">

      {/* HEADER */}
      <div className="share-header">

        <div>
          <h1 className="share-title">
            Share Your AI Outfit Report
          </h1>

          <p className="share-subtitle">
            Get your unique link or QR code to share your professional outfit analysis
          </p>
        </div>

        <button className="new-analysis-btn">
          <Sparkles size={18} />
          New Analysis
        </button>

      </div>

      {/* MAIN GRID */}
      <div className="share-grid">

        {/* LEFT CARD */}
        <div className="summary-card">

          <h2 className="card-heading">
            <Shirt size={22} />
            Outfit Summary
          </h2>

          <div className="summary-top">

            {/* IMAGE */}
            <div className="summary-image">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop"
                alt="user"
              />
            </div>

            {/* SCORE */}
            <div className="score-section">

              <div className="score-circle">
                <div className="score-inner">
                  <h1>8.7</h1>
                  <span>/10</span>
                </div>
              </div>

              <p className="great-choice">
                Great Choice!
              </p>

            </div>

            {/* DETAILS */}
            <div className="score-details">

              <div className="score-line">
                <h3>Professional Score:</h3>
                <p>8.7/10</p>
              </div>

              <div className="score-line">
                <h3>Confidence Level</h3>
                <span className="confidence-badge">
                  High
                </span>
              </div>

              <div className="score-line">
                <h3>Outfit Type</h3>
                <p className="highlight-text">
                  Smart Casual
                </p>
              </div>

            </div>

          </div>

          {/* DETAILS GRID */}
          <div className="details-grid">

            <div className="detail-box">
              <User size={18} />
              <div>
                <h4>Gender</h4>
                <p>Male</p>
              </div>
            </div>

            <div className="detail-box">
              <Shirt size={18} />
              <div>
                <h4>Upper Wear</h4>
                <p>rshirt (tanks/bikinis)</p>
              </div>
            </div>

            <div className="detail-box">
              <Shirt size={18} />
              <div>
                <h4>Lower Wear</h4>
                <p>Solid white trousers (compliant)</p>
              </div>
            </div>

            <div className="detail-box">
              <Footprints size={18} />
              <div>
                <h4>Footwear</h4>
                <p>Sneakers</p>
              </div>
            </div>

            <div className="detail-box">
              <BadgeCheck size={18} />
              <div>
                <h4>Accessories</h4>
                <p>simple necklace</p>
              </div>
            </div>

            <div className="detail-box">
              <CalendarDays size={18} />
              <div>
                <h4>Date</h4>
                <p>May 20, 2025</p>
              </div>
            </div>

          </div>

          {/* FEEDBACK */}
          <div className="feedback-grid">

            <div className="feedback-box">

              <h3>
                <CheckCircle2 size={18} />
                Feedback
              </h3>

              <ul>
                <li>Great color coordination</li>
                <li>Chinos look clean</li>
                <li>Sneakers are balanced</li>
                <li>Modern and well put together look</li>
              </ul>

            </div>

            <div className="feedback-box">

              <h3>
                <Lightbulb size={18} />
                Suggestions
              </h3>

              <ul>
                <li>Tank top with formal pants is not recommended</li>
                <li>Shirt is tucked in which is good</li>
                <li>Solid-colored fitted trousers are ideal</li>
                <li>Wear a tie to enhance formality</li>
                <li>Avoid overly casual footwear for formal events</li>
              </ul>

            </div>

          </div>

          {/* CLARITY */}
          <div className="clarity-section">

            <div className="clarity-top">
              <span>Clarity Score</span>
              <span>85/100</span>
            </div>

            <div className="clarity-track">
              <div className="clarity-fill" />
            </div>

          </div>

          {/* FOOTER */}
          <div className="summary-footer">

            <p>
              Analyzed on May 20, 2025 at 02:45 PM
            </p>

            <p>
              Analyzed by AI Outfit Analyzer
            </p>

          </div>

        </div>

        {/* RIGHT SECTION */}
        <div className="right-column">

          {/* SHARE CARD */}
          <div className="share-card">

            <h2 className="card-heading">
              <Link2 size={22} />
              Share This Report
            </h2>

            <p className="qr-subtitle">
              Scan to view your report
            </p>

            <div className="qr-box">

              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https://dresscodepro.com"
                alt="qr"
              />

            </div>

            <div className="link-section">

              <label>Your Unique Link</label>

              <div className="link-box">

                <span>
                  https://dresscodepro.com/report/abcd123
                </span>

                <Copy size={18} />

              </div>

              <button className="copy-btn">
                Copy Link
              </button>

            </div>

          </div>

          {/* TIMER CARD */}
          <div className="timer-card">

            <div className="timer-header">

              <Clock3 size={22} />

              <div>
                <h3>Link Expires In</h3>
                <h1>6 Days 23 Hours</h1>
              </div>

            </div>

            <p className="timer-date">
              May 27, 2025 at 02:45 PM
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}