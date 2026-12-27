import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = "Shubh Mehrotra. Backends, and the products on top.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function PreviewImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0a0a0a", color: "#f6f2e6" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 36 }}>
          {site.name}
          <svg width="88" height="88" viewBox="5 5 22 22">
            <path d="M18.6 6.2a10 10 0 1 0 7.2 13.5A8.4 8.4 0 0 1 18.6 6.2Z" fill="#f6f2e6" />
          </svg>
        </div>
        <div style={{ display: "flex", fontSize: 112, lineHeight: 1, letterSpacing: "-0.045em", maxWidth: 960 }}>
          Backends, and the products on top.
        </div>
        <div style={{ display: "flex", fontSize: 36 }}>10xshubh.dev</div>
      </div>
    ),
    size
  );
}
