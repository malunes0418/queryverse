import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#f7f4ee",
          color: "#1c1d24",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#b6421f",
            marginBottom: 24,
          }}
        >
          QUERYVERSE
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginBottom: 28 }}>
          <span>One book.</span>
          <span>Six ways to store it.</span>
        </div>
        <div style={{ fontSize: 30, color: "#4b4d59", maxWidth: 900 }}>
          An interactive atlas of SQL, NoSQL, and vector databases.
        </div>
      </div>
    ),
    { ...size },
  );
}
