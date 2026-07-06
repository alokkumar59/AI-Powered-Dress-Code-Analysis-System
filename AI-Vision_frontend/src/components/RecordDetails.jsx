import React from 'react';
import { X, Shield, Info, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const getNormalizedScore = (rawScore) => {
  const score = Number(rawScore) || 0;
  if (score > 100) return Math.min((score / 1000) * 100, 100);
  return Math.min(score, 100);
};

export function RecordDetails({ record, onClose }) {
  const safeScoreWidth = getNormalizedScore(record.score);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000
      }}
    >
      {/* Overlay click */}
      <div
        style={{ position: "absolute", inset: 0 }}
        onClick={onClose}
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        style={{
          width: "500px",
          maxHeight: "90vh",
          background: "#ffffff",
          borderRadius: "16px",
          padding: "24px",
          overflowY: "auto",
          position: "relative",
          boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
        }}
      >

        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <h3 style={{ fontSize: "18px", fontWeight: "800" }}>
            Record Details
          </h3>

          <button onClick={onClose} style={{ border: "none", background: "none", cursor: "pointer" }}>
            <X />
          </button>
        </div>

        {/* ✅ Status Card */}
        <div
          style={{
            padding: "20px",
            borderRadius: "12px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            backgroundColor: record.isOfficeAppropriate ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${record.isOfficeAppropriate ? "#10b98133" : "#ef444433"}`
          }}
        >
          <div style={{
            width: "42px",
            height: "42px",
            borderRadius: "10px",
            background: record.isOfficeAppropriate ? "#10b981" : "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff"
          }}>
            {record.isOfficeAppropriate
              ? <CheckCircle2 size={20} />
              : <Shield size={20} />}
          </div>

          <div>
            <p style={{ fontSize: "11px", fontWeight: "700", color: "#64748b" }}>
              Status
            </p>
            <p style={{ fontSize: "16px", fontWeight: "800" }}>
              {record.isOfficeAppropriate ? "Compliant" : "Needs Review"}
            </p>
          </div>
        </div>

        {/* ✅ Score Section */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
              Clarity Score
            </span>
            <span style={{ fontWeight: "800" }}>{record.score}</span>
          </div>

          <div style={{
            height: "8px",
            background: "#f1f5f9",
            borderRadius: "999px",
            overflow: "hidden"
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${safeScoreWidth}%` }}
              style={{
                height: "100%",
                background:
                  safeScoreWidth >= 80
                    ? "#10b981"
                    : safeScoreWidth >= 60
                    ? "#f59e0b"
                    : "#ef4444"
              }}
            />
          </div>
        </div>

        {/* ✅ Details Section */}
        <div style={{
          padding: "16px",
          borderRadius: "10px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          marginBottom: "20px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#64748b", fontSize: "13px" }}>Category</span>
            <span style={{ fontWeight: "700" }}>{record.category}</span>
          </div>
        </div>

        {/* ✅ Feedback Section */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
            <Info size={16} color="#3b82f6" />
            <span style={{ fontWeight: "700" }}>AI Feedback</span>
          </div>

          <div
            style={{
              background: "#eff6ff",
              border: "1px solid #dbeafe",
              borderRadius: "10px",
              padding: "14px",
              fontSize: "14px",
              lineHeight: "1.5",
              color: "#334155"
            }}
          >
            {Array.isArray(record.feedback)
              ? record.feedback.join(" ")
              : record.feedback || "No feedback available"}
          </div>
        </div>

      </motion.div>
    </motion.div>
  );
}
