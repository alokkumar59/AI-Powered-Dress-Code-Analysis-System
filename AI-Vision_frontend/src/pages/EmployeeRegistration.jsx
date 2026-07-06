import React, { useRef, useState } from 'react';
import axios from 'axios';
import * as faceapi from 'face-api.js';
import './EmployeeRegistration.css';

import {
  Camera,
  User,
  BadgeCheck,
  Briefcase,
  ShieldCheck,
  ScanFace,
  Loader2,
} from 'lucide-react';

export default function EmployeeRegistration() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [status, setStatus] = useState('Waiting for face capture');

  const [formData, setFormData] = useState({
    employeeId: '',
    employeeName: '',
    projectMapped: '',
    role: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraOpen(true);
      setStatus('Camera started successfully');
    } catch (error) {
      console.error(error);
      setStatus('Camera access denied');
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    setCameraOpen(false);
  };

  const captureImage = async () => {
    try {
      if (!cameraOpen) {
        setStatus('Please open camera first');
        return;
      }

      if (
        !formData.employeeId ||
        !formData.employeeName ||
        !formData.projectMapped ||
        !formData.role
      ) {
        setStatus('All fields are required');
        return;
      }

      setLoading(true);
      setStatus('Generating facial descriptor...');

      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');

      ctx.drawImage(video, 0, 0);

      const imageData = canvas.toDataURL('image/jpeg');

      setCapturedImage(imageData);

      const detection = await faceapi
        .detectSingleFace(
          canvas,
          new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setLoading(false);
        setStatus('No face detected');
        return;
      }

      const descriptor = Array.from(detection.descriptor);

      const payload = {
        employeeId: formData.employeeId,
        employeeName: formData.employeeName,
        projectMapped: formData.projectMapped,
        role: formData.role,
        image: imageData,
        faceDescriptor: descriptor,
      };

      const token = localStorage.getItem('access');

      await axios.post(
        'http://127.0.0.1:8000/api/employee/register/',
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStatus('Employee registered successfully');

      stopCamera();

      setFormData({
        employeeId: '',
        employeeName: '',
        projectMapped: '',
        role: '',
      });

      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setStatus('Registration failed');
    }
  };

  return (
    <div className="registration-page">

      <div className="registration-container">

        {/* LEFT SECTION */}
        <div className="registration-card">

          <div className="registration-header">

            <div className="registration-logo">
              <ShieldCheck size={40} />
            </div>

            <h1 className="registration-title">
              REGISTER
            </h1>

            <p className="registration-subtitle">
              Secure employee onboarding with AI powered
              facial identity verification.
            </p>

          </div>

          <div className="registration-form">

            {/* EMPLOYEE ID */}
            <div className="registration-field">
              <label className="registration-label">
                Employee ID
              </label>

              <div className="registration-input-wrapper">

                <BadgeCheck
                  className="registration-input-icon"
                  size={20}
                />

                <input
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="Enter employee id"
                  className="registration-input"
                />

              </div>
            </div>

            {/* EMPLOYEE NAME */}
            <div className="registration-field">
              <label className="registration-label">
                Employee Name
              </label>

              <div className="registration-input-wrapper">

                <User
                  className="registration-input-icon"
                  size={20}
                />

                <input
                  type="text"
                  name="employeeName"
                  value={formData.employeeName}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                  className="registration-input"
                />

              </div>
            </div>

            {/* PROJECT */}
            <div className="registration-field">
              <label className="registration-label">
                Project Mapped
              </label>

              <div className="registration-input-wrapper">

                <Briefcase
                  className="registration-input-icon"
                  size={20}
                />

                <input
                  type="text"
                  name="projectMapped"
                  value={formData.projectMapped}
                  onChange={handleChange}
                  placeholder="Enter project"
                  className="registration-input"
                />

              </div>
            </div>

            {/* ROLE */}
            <div className="registration-field">
              <label className="registration-label">
                Role
              </label>

              <div className="registration-input-wrapper">

                <ShieldCheck
                  className="registration-input-icon"
                  size={20}
                />

                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="Enter employee role"
                  className="registration-input"
                />

              </div>
            </div>

            {/* BUTTONS */}
            <div className="registration-button-group">

              <button
                onClick={startCamera}
                className="camera-button"
              >
                <Camera size={18} />
                Open Camera
              </button>

              <button
                onClick={captureImage}
                disabled={loading}
                className="submit-button"
              >
                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="spin-loader"
                    />
                    PROCESSING
                  </>
                ) : (
                  <>
                    <ScanFace size={18} />
                    REGISTER
                  </>
                )}
              </button>

            </div>

          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="face-card">

          <h2 className="face-title">
            Face Recognition
          </h2>

          <p className="face-subtitle">
            AI facial descriptor generation using Face API
          </p>

          <div className="camera-preview">

            {!capturedImage ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                />

                <div className="face-overlay" />
              </>
            ) : (
              <img
                src={capturedImage}
                alt="Captured"
              />
            )}

          </div>

          <div className="face-status">
            {status}
          </div>

          <canvas
            ref={canvasRef}
            style={{ display: 'none' }}
          />

        </div>

      </div>
    </div>
  );
}