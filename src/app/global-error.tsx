"use client";

import { useEffect, type CSSProperties } from "react";

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px",
  background: "#fafaf9",
  color: "#57534e",
  direction: "rtl",
  fontFamily:
    "Vazirmatn, system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif",
  textAlign: "center",
};

const cardStyle: CSSProperties = {
  width: "100%",
  maxWidth: "420px",
  border: "1px solid #e7e5e4",
  borderRadius: "24px",
  background: "#ffffff",
  padding: "40px 28px",
  boxShadow: "0 20px 45px rgba(28, 25, 23, 0.08)",
};

const buttonStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  height: "44px",
  padding: "0 22px",
  borderRadius: "12px",
  border: "none",
  background: "#c2410c",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: 700,
  cursor: "pointer",
};

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0 }}>
        <div style={pageStyle}>
          <div style={cardStyle}>
            <h1 style={{ margin: 0, fontSize: "22px", color: "#1c1917" }}>
              خطای غیرمنتظره
            </h1>
            <p style={{ margin: "12px 0 0", fontSize: "14px", lineHeight: 1.9 }}>
              متأسفانه برنامه با خطای غیرمنتظره‌ای مواجه شد. صفحه را دوباره
              بارگذاری کنید؛ اگر مشکل ادامه داشت کمی بعد دوباره سر بزنید.
            </p>
            {error.digest ? (
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: "11px",
                  color: "#a8a29e",
                }}
                dir="ltr"
              >
                {error.digest}
              </p>
            ) : null}
            <div style={{ marginTop: "26px" }}>
              <button type="button" onClick={reset} style={buttonStyle}>
                تلاش دوباره
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
