import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

import {
  User,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

import "./GlassLogin.css";

const LOGIN_API =
  "http://192.168.29.39:8002/api/login/";

export default function GlassLogin() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const { loginAsAdmin } = useAuth();

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage(
        "Please enter username and password"
      );
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        LOGIN_API,
        {
          username: email,
          password: password,
        }
      );

      const token = response.data.token;

      if (!token) {
        setErrorMessage(
          "Authentication failed"
        );
        return;
      }

      loginAsAdmin(token);

      navigate("/admin/dashboard");
    } catch (error) {
      console.error(error);

      if (error.response) {
        setErrorMessage(
          error.response.data?.error ||
            "Invalid credentials"
        );
      } else if (error.request) {
        setErrorMessage(
          "Backend server is not running"
        );
      } else {
        setErrorMessage(
          "Something went wrong"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      {/* Background */}
      <div className="wireframe-rings rings-1"></div>
      <div className="wireframe-rings rings-2"></div>

      <div className="glow-ball ball-1"></div>
      <div className="glow-ball ball-2"></div>
      <div className="glow-ball ball-3"></div>

      {/* Glass Card */}
      <div className="login-glass-card">
        <div className="avatar-header">
          <div className="avatar-circle">
            <User
              size={45}
              color="white"
              strokeWidth={1.5}
            />
          </div>
        </div>

        <h1 className="login-header-text">
          LOGIN
        </h1>

        {/* ERROR MESSAGE */}
        {errorMessage && (
          <div className="login-error-box">
            <AlertCircle size={18} />

            <span>{errorMessage}</span>
          </div>
        )}

        <form
          onSubmit={handleLogin}
          className="login-form-main"
        >
          <div className="input-box">
            <label>
              Username / Email
            </label>

            <input
              type="text"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter username"
              required
            />
          </div>

          <div className="input-box">
            <label>Password</label>

            <div className="pass-row">
              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                placeholder="Enter password"
                required
              />

              <button
                type="button"
                className="eye-btn-main"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="blue-pill-btn"
            disabled={loading}
          >
            {loading
              ? "SIGNING IN..."
              : "SIGN IN"}
          </button>
        </form>
      </div>
    </div>
  );
}