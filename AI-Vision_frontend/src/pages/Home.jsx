
// src/pages/Home.jsx

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./Home.css";

import CameraPanel from "../components/CameraPanel";
import AnalysisPanel from "../components/AnalysisPanel";
import * as faceapi from "face-api.js";

const API_URL = "http://192.168.29.39:8002/api/analyze/";

// ===== DETECTION CONFIG =====
const FACE_CHECK_INTERVAL = 500;
const FACE_STABLE_FRAMES = 4;

const MAX_MISSING_FRAMES = 3;
const MULTI_FACE_COOLDOWN_FRAMES = 3;

const MIN_FACE_RATIO = 0.045;
const MAX_FACE_RATIO = 0.18;

// NEW: Nose movement threshold
const NOSE_MOVEMENT_THRESHOLD = 8;

const ANALYSIS_TIMEOUT = 2 * 60 * 1000;
const SESSION_DURATION = 60;

function Home() {
  // ===== REFS =====
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const faceFrameCountRef = useRef(0);
  const missingFramesRef = useRef(0);

  const faceBoxRef = useRef(null);
  const lastFaceBoxRef = useRef(null);

  // FACE LANDMARKS
  const currentMeshRef = useRef(null);

  // NEW: NOSE TRACKING
  const lastNosePositionRef = useRef(null);

  const faceDescriptorRef = useRef(null);

  const captureLockRef = useRef(false);

  const multiFaceCooldownRef = useRef(0);

  const analysisTimerRef = useRef(null);
  const sessionTimerRef = useRef(null);

  const startingCameraRef = useRef(false);
  const disclaimerTimerRef = useRef(null);

  // ===== STATE =====
  const [mode, setMode] = useState("camera");

  const [capturedImage, setCapturedImage] =
    useState(null);

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [analysis, setAnalysis] =
    useState(null);

  const [isAnalyzing, setIsAnalyzing] =
    useState(false);

  const [streamedText, setStreamedText] =
    useState("");

  const [sessionCountdown, setSessionCountdown] =
    useState(null);

  const [cameraError, setCameraError] =
    useState("");

  const [cameraReady, setCameraReady] =
    useState(false);

  const [autoCaptured, setAutoCaptured] =
    useState(false);

  const [modelsLoaded, setModelsLoaded] =
    useState(false);

  const [captureCountdown, setCaptureCountdown] =
    useState(null);

  const [isPaused, setIsPaused] =
    useState(false);

  // ===== UI STATES =====
  const [multiFaceWarning, setMultiFaceWarning] =
    useState(false);

  const [positionWarning, setPositionWarning] =
    useState("");

  const [analysisError, setAnalysisError] =
    useState("");

  const [showDisclaimer, setShowDisclaimer] =
    useState(false);

  // ===== DISCLAIMER =====
  const triggerDisclaimer = () => {
    setShowDisclaimer(true);

    if (disclaimerTimerRef.current) {
      clearTimeout(disclaimerTimerRef.current);
    }

    disclaimerTimerRef.current = setTimeout(() => {
      setShowDisclaimer(false);
    }, 5000);
  };

  useEffect(() => {
    triggerDisclaimer();

    return () => {
      if (disclaimerTimerRef.current) {
        clearTimeout(disclaimerTimerRef.current);
      }
    };
  }, []);

  // ===== LOAD MODELS =====
  useEffect(() => {
    const loadModels = async () => {
      try {
        await faceapi.tf.setBackend("webgl");
        await faceapi.tf.ready();

        await faceapi.nets.tinyFaceDetector.loadFromUri(
          "/models"
        );

        await faceapi.nets.faceLandmark68Net.loadFromUri(
          "/models"
        );
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
        setModelsLoaded(true);
      } catch (err) {
        console.error(
          "Face API Load Error:",
          err
        );
      }
    };

    loadModels();
  }, []);

  // ===== CAMERA =====
  useEffect(() => {
    startCamera();

    return stopCamera;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    if (startingCameraRef.current) return;

    startingCameraRef.current = true;

    try {
      stopCamera();

      setCameraError("");

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

      streamRef.current = stream;

      let attempts = 0;

      while (!videoRef.current && attempts < 20) {
        await new Promise((r) =>
          setTimeout(r, 50)
        );

        attempts++;
      }

      if (!videoRef.current) {
        stream
          .getTracks()
          .forEach((t) => t.stop());

        streamRef.current = null;

        return;
      }

      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      setCameraReady(true);
      setCameraError("");
    } catch (err) {
      console.error(err);

      setCameraError(
        "Unable to access camera"
      );

      setCameraReady(false);
    } finally {
      startingCameraRef.current = false;
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) =>
      t.stop()
    );

    streamRef.current = null;

    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch {}
    }

    setCameraReady(false);
  };

  // ===== FACE DETECTION =====
  useEffect(() => {
    if (
      !cameraReady ||
      !modelsLoaded ||
      capturedImage ||
      isPaused ||
      captureLockRef.current
    ) {
      setCaptureCountdown(null);
      setMultiFaceWarning(false);
      setPositionWarning("");

      return;
    }

    let cancelled = false;

    const interval = setInterval(async () => {
      if (
        !videoRef.current ||
        videoRef.current.readyState !== 4 ||
        cancelled ||
        captureLockRef.current
      ) {
        return;
      }

      let detections = [];

      try {
        // ===== FIXED: WITH LANDMARKS =====
        detections = await faceapi
  .detectAllFaces(
    videoRef.current,
    new faceapi.TinyFaceDetectorOptions({
      inputSize: 864,
      scoreThreshold: 0.4,
    })
  )
  .withFaceLandmarks()
  .withFaceDescriptors();   // face descriptor
      } catch {
        return;
      }

      if (cancelled) return;

      const detectedCount =
        detections.length;

      // ===== MULTIPLE FACES =====
      if (detectedCount > 1) {
        multiFaceCooldownRef.current =
          MULTI_FACE_COOLDOWN_FRAMES;
      }

      if (multiFaceCooldownRef.current > 0) {
        setMultiFaceWarning(true);

        setPositionWarning("");

        setCaptureCountdown(null);

        faceFrameCountRef.current = 0;

        missingFramesRef.current = 0;

        lastFaceBoxRef.current = null;

        lastNosePositionRef.current =
          null;

        if (detectedCount <= 1) {
          multiFaceCooldownRef.current -= 1;
        }

        return;
      }

      setMultiFaceWarning(false);

      // ===== SINGLE FACE =====
      if (detectedCount === 1) {
        missingFramesRef.current = 0;

        const primaryFace =
          detections[0];
        faceDescriptorRef.current = primaryFace.descriptor;
        currentMeshRef.current =
          primaryFace.landmarks.positions;

        const box =
          primaryFace.detection.box;

        const videoH =
          videoRef.current.videoHeight;

        const faceHeightRatio =
          box.height / videoH;

        // ===== DISTANCE CHECK =====
        if (
          faceHeightRatio <
          MIN_FACE_RATIO
        ) {
          setPositionWarning(
            "Step slightly closer"
          );

          faceFrameCountRef.current = 0;
        } else if (
          faceHeightRatio >
          MAX_FACE_RATIO
        ) {
          setPositionWarning(
            "Step back to show full outfit"
          );

          faceFrameCountRef.current = 0;
        } else if (box.y < 15) {
          setPositionWarning(
            "Adjust camera position"
          );

          faceFrameCountRef.current = 0;
        } else {
          setPositionWarning(
            "Perfect! Hold still."
          );

          // ===== NOSE STABILITY TRACKING =====
          const nose =
            primaryFace.landmarks
              .positions[30];

          if (
            lastNosePositionRef.current
          ) {
            const dx =
              nose.x -
              lastNosePositionRef.current
                .x;

            const dy =
              nose.y -
              lastNosePositionRef.current
                .y;

            const noseMovement =
              Math.sqrt(
                dx * dx + dy * dy
              );

            if (
              noseMovement >
              NOSE_MOVEMENT_THRESHOLD
            ) {
              faceFrameCountRef.current =
                1;
            } else {
              faceFrameCountRef.current++;
            }
          } else {
            faceFrameCountRef.current =
              1;
          }

          lastNosePositionRef.current =
            nose;
        }

        faceBoxRef.current = box;

        lastFaceBoxRef.current = box;

        const framesLeft =
          FACE_STABLE_FRAMES -
          faceFrameCountRef.current;

        const secondsLeft = Math.ceil(
          framesLeft *
            (FACE_CHECK_INTERVAL /
              1000)
        );

        setCaptureCountdown(
          secondsLeft > 0
            ? secondsLeft
            : null
        );

        // ===== AUTO CAPTURE =====
        if (
          faceFrameCountRef.current >=
          FACE_STABLE_FRAMES
        ) {
          cancelled = true;

          captureLockRef.current =
            true;

          captureImage(true);
        }
      }

      // ===== NO FACE =====
      else {
        missingFramesRef.current++;

        if (
          missingFramesRef.current >=
          MAX_MISSING_FRAMES
        ) {
          setPositionWarning("");

          faceBoxRef.current = null;

          lastFaceBoxRef.current = null;

          lastNosePositionRef.current =
            null;

          faceFrameCountRef.current = 0;

          setCaptureCountdown(null);
        }
      }
    }, FACE_CHECK_INTERVAL);

    return () => {
      cancelled = true;

      clearInterval(interval);
    };
  }, [
    cameraReady,
    modelsLoaded,
    capturedImage,
    isPaused,
  ]);

  // ===== CAPTURE =====
  const captureImage = (
    isAuto = false
  ) => {
    if (
      !videoRef.current ||
      videoRef.current.readyState !== 4
    ) {
      return;
    }

    captureLockRef.current = true;

    const canvas = canvasRef.current;

    const video = videoRef.current;

    canvas.width = video.videoWidth;

    canvas.height = video.videoHeight;

    const ctx =
      canvas.getContext("2d");

    ctx.drawImage(video, 0, 0);

    const dataUrl =
      canvas.toDataURL("image/jpeg");

    setCapturedImage(dataUrl);

    setCaptureCountdown(null);

    setPositionWarning("");

    setShowDisclaimer(false);

    canvas.toBlob((blob) => {
      if (!blob) {
        captureLockRef.current = false;

        return;
      }

      const file = new File(
        [blob],
        "outfit.jpg",
        {
          type: "image/jpeg",
        }
      );

      setSelectedFile(file);

      validateAndAnalyze(file);

      if (isAuto) {
        setAutoCaptured(true);

        setMode("manual");
      }
    });
  };

  // ===== VALIDATE =====
  const validateAndAnalyze = async (
    file
  ) => {
    setIsAnalyzing(true);

    setAnalysisError("");

    try {
      const img =
        document.createElement("img");

      img.src =
        URL.createObjectURL(file);

      await new Promise((resolve) => {
        img.onload = resolve;
      });

      // ===== FIXED: WITH LANDMARKS =====
      const detections =
        await faceapi
          .detectAllFaces(
            img,
            new faceapi.TinyFaceDetectorOptions(
              {
                inputSize: 864,
                scoreThreshold: 0.4,
              }
            )
          )
          .withFaceLandmarks();

      // ===== MULTI PERSON CHECK =====
      if (detections.length > 1) {
        setIsAnalyzing(false);

        setAnalysisError(
          "Multiple persons detected. Resetting camera..."
        );

        setTimeout(() => {
          resetToLandingPage();
        }, 3000);

        return;
      }

      // ===== STORE LANDMARKS =====
      if (
        detections[0]?.landmarks
      ) {
        currentMeshRef.current =
          detections[0].landmarks
            .positions;
      }

      analyzeOutfit(file);
    } catch (err) {
      console.error(
        "Validation Error:",
        err
      );

      analyzeOutfit(file);
    }
  };

  // ===== HTTP ANALYZE =====
  const analyzeOutfit = async (
    file
  ) => {
    if (!file) return;

    setIsAnalyzing(true);

    setAnalysisError("");

    setStreamedText("");

    setAnalysis(null);

    analysisTimerRef.current =
      setTimeout(() => {
        resetToLandingPage();
      }, ANALYSIS_TIMEOUT);

    try {
      const formData =
        new FormData();

      formData.append(
        "image",
        file
      );
      if (faceDescriptorRef.current) {
  formData.append(
    "faceDescriptor",
    JSON.stringify(faceDescriptorRef.current)
  );
}
      // // ===== SEND FACE MESH =====
      // if (currentMeshRef.current) {
      //   formData.append(
      //     "faceMesh",
      //     JSON.stringify(
      //       currentMeshRef.current
      //     )
      //   );
      // }

      const response =
        await axios.post(
          API_URL,
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
            timeout:
              ANALYSIS_TIMEOUT,
          }
        );

      clearTimeout(
        analysisTimerRef.current
      );

      console.log(
        "FULL API RESPONSE:",
        response.data
      );

      setAnalysis(response.data);

      setStreamedText(
        JSON.stringify(
          response.data.result,
          null,
          2
        )
      );

      setIsAnalyzing(false);

      startSessionTimer();
    } catch (error) {
      console.error(
        "Analysis Error:",
        error
      );

      clearTimeout(
        analysisTimerRef.current
      );

      setIsAnalyzing(false);

     if (error.response) {
  setAnalysisError(
    error.response.data?.message ||
      "Server error occurred. Resetting camera..."
  );
} else if (error.request) {
  setAnalysisError(
    "Cannot connect to backend server. Resetting camera..."
  );
} else {
  setAnalysisError(
    "Something went wrong during analysis. Resetting camera..."
  );
}

// ===== AUTO RESET AFTER ERROR =====
setTimeout(() => {
  resetToLandingPage();
}, 2000);
    }
  };

  // ===== SESSION TIMER =====
  const startSessionTimer = () => {
    let time = SESSION_DURATION;

    setSessionCountdown(time);

    sessionTimerRef.current =
      setInterval(() => {
        time--;

        setSessionCountdown(time);

        if (time <= 0) {
          clearInterval(
            sessionTimerRef.current
          );

          resetToLandingPage();
        }
      }, 1000);
  };

  // ===== RESET =====
  const resetToLandingPage = () => {
    clearTimeout(
      analysisTimerRef.current
    );

    clearInterval(
      sessionTimerRef.current
    );

    setCapturedImage(null);

    setSelectedFile(null);

    setAnalysis(null);

    setIsAnalyzing(false);

    setStreamedText("");

    setSessionCountdown(null);

    setAutoCaptured(false);

    setCaptureCountdown(null);

    setIsPaused(false);

    setCameraError("");

    setMultiFaceWarning(false);

    setPositionWarning("");

    setAnalysisError("");

    faceFrameCountRef.current = 0;

    missingFramesRef.current = 0;

    faceBoxRef.current = null;

    lastFaceBoxRef.current = null;

    lastNosePositionRef.current =
      null;

    currentMeshRef.current = null;

    captureLockRef.current = false;

    multiFaceCooldownRef.current = 0;

    setMode("camera");

    triggerDisclaimer();

    setTimeout(startCamera, 150);
  };

  return (
    <div
      className={`app ${
        capturedImage
          ? "capture-mode"
          : ""
      }`}
    >
      {/* ===== DISCLAIMER ===== */}
      {showDisclaimer &&
        !capturedImage && (
          <div className="floating-disclaimer">
            <span className="disclaimer-icon">
              ℹ️
            </span>

            <p>
              Disclaimer:
              AI-powered outfit
              analysis may be
              inaccurate. No
              personal data is
              stored.
            </p>
          </div>
        )}

      <main className="dashboard">
        <CameraPanel
          videoRef={videoRef}
          canvasRef={canvasRef}
          fileInputRef={fileInputRef}
          capturedImage={
            capturedImage
          }
          cameraError={cameraError}
          isAnalyzing={isAnalyzing}
          captureCountdown={
            captureCountdown
          }
          faceBoxRef={faceBoxRef}
          multiFaceWarning={
            multiFaceWarning
          }
          positionWarning={
            positionWarning
          }
          analysisError={
            analysisError
          }
          onUploadClick={() => {
            setIsPaused(true);

            fileInputRef.current.click();
          }}
          onFileUpload={(e) => {
            const file =
              e.target.files?.[0];

            if (!file) {
              setIsPaused(false);

              return;
            }

            stopCamera();

            setCapturedImage(
              URL.createObjectURL(
                file
              )
            );

            validateAndAnalyze(file);
          }}
          onCapture={() =>
            captureImage(false)
          }
          onRetake={
            resetToLandingPage
          }
          onAnalyze={() =>
            analyzeOutfit(
              selectedFile
            )
          }
        />

        <AnalysisPanel
          analysis={analysis}
          isAnalyzing={isAnalyzing}
          sessionCountdown={
            sessionCountdown
          }
          onRestart={
            resetToLandingPage
          }
          streamedText={
            streamedText
          }
        />
      </main>
    </div>
  );
}

export default Home;