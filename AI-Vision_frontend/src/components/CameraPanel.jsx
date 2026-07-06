import React, { useEffect, useRef } from "react";
import "./CameraPanel.css";

const CameraPanel = ({
  videoRef,
  canvasRef,
  fileInputRef,
  capturedImage,
  cameraError,
  isAnalyzing,
  processExpired,
  captureCountdown,
  faceBoxRef,
  multiFaceWarning,
  positionWarning,
  analysisError,
  onUploadClick,
  onFileUpload,
  onCapture,
  onRetake,
  onAnalyze,
}) => {
  const overlayRef = useRef(null);

  // ===== FACE BRACKET DRAWING =====
  useEffect(() => {
    let raf;

    const draw = () => {
      const canvas = overlayRef.current;
      const video = videoRef.current;

      if (!canvas || !video) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const ctx = canvas.getContext("2d");

      canvas.width = video.clientWidth;
      canvas.height = video.clientHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const box = faceBoxRef?.current;

      if (box && video.videoWidth) {
        const scaleX = canvas.width / video.videoWidth;
        const scaleY = canvas.height / video.videoHeight;

        const x = box.x * scaleX;
        const y = box.y * scaleY;
        const w = box.width * scaleX;
        const h = box.height * scaleY;

        const isLocking = captureCountdown === 1;

        ctx.strokeStyle = isLocking ? "#22c55e" : "#00ffc3";
        ctx.lineWidth = isLocking ? 3 : 2;

        const c = 22;

        ctx.beginPath();
        ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
        ctx.moveTo(x + w - c, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + c);
        ctx.moveTo(x, y + h - c); ctx.lineTo(x, y + h); ctx.lineTo(x + c, y + h);
        ctx.moveTo(x + w - c, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - c);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(raf);
  }, [videoRef, faceBoxRef, captureCountdown]);

  return (
    <section className="glass-card left-panel">
      <div className="section-header">
        <h2>Live Camera</h2>
        <span className="sub-badge">Webcam Preview</span>
      </div>

      <div className={`camera-frame ${capturedImage ? "captured-mode" : ""}`}>

        {/* FACE BRACKET OVERLAY */}
        {!capturedImage && (
          <canvas ref={overlayRef} className="face-overlay" />
        )}

        {/* 1. MULTIPLE PERSONS WARNING */}
        {multiFaceWarning && !capturedImage && (
          <div className="live-warning multi-face">
            ⚠️ Multiple persons detected. Please stand alone.
          </div>
        )}

        {/* 2. POSITION/STEP BACK WARNING */}
        {positionWarning && !capturedImage && !multiFaceWarning && (
          <div className={`live-warning position-tip ${positionWarning.includes("Perfect") ? "perfect-tip" : ""}`}>
            {positionWarning.includes("Perfect") ? "✅" : "💡"} {positionWarning}
          </div>
        )}

        {/* 3. ANALYSIS ERROR (Post-Capture) */}
        {analysisError && capturedImage && (
          <div className="analysis-error-overlay">
            <span className="error-icon">❌</span>
            <p>{analysisError}</p>
          </div>
        )}

        {/* COUNTDOWN */}
        {captureCountdown !== null && captureCountdown > 0 && !capturedImage && !multiFaceWarning && (
          <div className="countdown">{captureCountdown}</div>
        )}

        {/* ERROR */}
        {processExpired && (
          <div className="camera-error-overlay">
            <p>Session expired. Please restart.</p>
          </div>
        )}

        {/* VIDEO / IMAGE */}
        {!capturedImage ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="video-feed"
            />

            {cameraError && (
              <div className="camera-error-overlay">
                <p>{cameraError}</p>
              </div>
            )}
          </>
        ) : (
          <div className="capture-wrapper">
            <img src={capturedImage} alt="Captured" className="video-feed captured" />

            {!analysisError && <div className="scanner-line" />}
          </div>
        )}

        {/* CONTROLS */}
        <div className="camera-controls">
          {!capturedImage ? (
            <>
              <button className="btn upload-btn" onClick={onUploadClick}>
                Upload
              </button>
              <button className="btn capture-btn" onClick={onCapture} disabled={multiFaceWarning}>
                Capture
              </button>
            </>
          ) : (
            <>
              <button
                className={`btn retake-btn ${analysisError ? "full-width-error" : ""}`}
                onClick={onRetake}
                disabled={isAnalyzing && !analysisError}
              >
                Retake
              </button>

              {!analysisError && (
                <button
                  className="btn analyze-btn"
                  onClick={onAnalyze}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? "Analyzing..." : "Analyze"}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: "none" }} />

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={onFileUpload}
      />
    </section>
  );
};

export default CameraPanel;
