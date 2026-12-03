"use client";

import { useState, useEffect } from "react";

interface TalkToStudentModalProps {
  studentEmail: string;
  studentName?: string | null;
  studentRoll?: string | null;
  adminEmail?: string | null;
  messName?: string | null;
  category?: string;
  isCanteen?: boolean;
}

export default function TalkToStudentModal({
  studentEmail,
  studentName,
  studentRoll,
  adminEmail,
  messName,
  category,
  isCanteen = false,
}: TalkToStudentModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const itemType = isCanteen ? "suggestion" : "complaint";
  const subject = `Regarding your ${
    isCanteen ? "VNIT Canteen suggestion" : `${messName || "Mess"} complaint`
  }${category ? ` (${category})` : ""}`;
  const body = `Hi ${studentName || "Student"},\n\nRegarding your recent ${itemType} on the VNIT Mess & Canteen Portal, we would like to clarify a few details with you:\n\n`;

  const authUserParam = adminEmail ? `authuser=${encodeURIComponent(adminEmail)}&` : "";
  const gmailUrl = `https://mail.google.com/mail/?${authUserParam}view=cm&fs=1&to=${encodeURIComponent(
    studentEmail
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const mailtoUrl = `mailto:${encodeURIComponent(
    studentEmail
  )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          padding: "8px 16px",
          borderRadius: 10,
          border: "1.5px solid #fed7aa",
          background: "#fff7ed",
          color: "#9a3412",
          fontWeight: 700,
          fontSize: "13px",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          transition: "all 0.2s ease",
          whiteSpace: "nowrap",
        }}
        onMouseEnter={(e) => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.style.background = "#ffedd5";
          btn.style.borderColor = "#fb923c";
          btn.style.transform = "translateY(-1px)";
          btn.style.boxShadow = "0 4px 12px rgba(249,115,22,0.16)";
        }}
        onMouseLeave={(e) => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.style.background = "#fff7ed";
          btn.style.borderColor = "#fed7aa";
          btn.style.transform = "translateY(0)";
          btn.style.boxShadow = "none";
        }}
      >
        💬 Talk to Student
      </button>

      {/* Modal Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          {/* Modal Card */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fffaf5",
              border: "1.5px solid #fed7aa",
              borderRadius: 20,
              padding: "26px 26px 22px",
              width: "100%",
              maxWidth: 430,
              boxShadow:
                "0 24px 60px rgba(249,115,22,0.18), 0 4px 16px rgba(0,0,0,0.12)",
              animation: "talk-modal-pop 0.22s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            <style>{`
              @keyframes talk-modal-pop {
                from { opacity: 0; transform: scale(0.92) translateY(8px); }
                to   { opacity: 1; transform: scale(1) translateY(0); }
              }
            `}</style>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  background: "linear-gradient(135deg,#f97316,#ef4444)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  boxShadow: "0 4px 12px rgba(249,115,22,0.28)",
                  flexShrink: 0,
                }}
              >
                💬
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#431407" }}>
                  Talk to Student
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#9a3412",
                    opacity: 0.8,
                    marginTop: 2,
                    wordBreak: "break-word",
                  }}
                >
                  {studentName || "Student"}
                  {studentRoll ? ` | ${studentRoll}` : ""}
                </div>
              </div>
            </div>

            {/* Body Message */}
            <p
              style={{
                fontSize: "13.5px",
                color: "#78350f",
                lineHeight: 1.55,
                margin: "0 0 14px 0",
              }}
            >
              If you want to clarify with the student about this {itemType}, you can
              mail them and have clarification.
            </p>

            {/* Student Email Preview Box */}
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                background: "rgba(255, 237, 213, 0.55)",
                border: "1px solid #fed7aa",
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 15 }}>📧</span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#431407",
                  wordBreak: "break-all",
                }}
              >
                {studentEmail}
              </span>
            </div>

            {/* Footer Actions */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 10,
                  border: "1.5px solid #fed7aa",
                  background: "#ffffff",
                  color: "#78350f",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="btn-primary"
                style={{
                  padding: "9px 18px",
                  fontSize: "13px",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                ✉️ Proceed to Mail
              </a>
            </div>

            {/* Subtle fallback link for default mail app */}
            <div style={{ textAlign: "right", marginTop: 10 }}>
              <a
                href={mailtoUrl}
                onClick={() => setOpen(false)}
                style={{
                  fontSize: "11px",
                  color: "#9a3412",
                  opacity: 0.7,
                  textDecoration: "underline",
                }}
              >
                Or open in default mail app
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
