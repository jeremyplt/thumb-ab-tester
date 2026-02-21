"use client";

import { useState, useRef } from "react";

interface ThumbnailVariant {
  id: string;
  name: string;
  imageUrl: string;
  votes: number;
}

export default function Home() {
  const [variants, setVariants] = useState<ThumbnailVariant[]>([]);
  const [videoTitle, setVideoTitle] = useState("");
  const [channelName, setChannelName] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "feed">("grid");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newVariant: ThumbnailVariant = {
          id: crypto.randomUUID(),
          name: `Variant ${String.fromCharCode(65 + variants.length + index)}`,
          imageUrl: event.target?.result as string,
          votes: 0,
        };
        setVariants((prev) => [...prev, newVariant]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const vote = (id: string) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, votes: v.votes + 1 } : v))
    );
  };

  const removeVariant = (id: string) => {
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  const resetVotes = () => {
    setVariants((prev) => prev.map((v) => ({ ...v, votes: 0 })));
  };

  const totalVotes = variants.reduce((sum, v) => sum + v.votes, 0);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: 24 }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, margin: 0 }}>🎨 Thumbnail A/B Tester</h1>
        <p style={{ color: "#aaa", marginTop: 8 }}>
          Compare YouTube thumbnail variants side by side
        </p>
      </div>

      {/* Setup */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Video title (optional)"
          value={videoTitle}
          onChange={(e) => setVideoTitle(e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Channel name (optional)"
          value={channelName}
          onChange={(e) => setChannelName(e.target.value)}
          style={inputStyle}
        />
        <label style={uploadButtonStyle}>
          📁 Upload Thumbnails
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
        </label>
      </div>

      {/* View mode toggle */}
      {variants.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 24, alignItems: "center" }}>
          <button
            onClick={() => setViewMode("grid")}
            style={viewMode === "grid" ? activeTabStyle : tabStyle}
          >
            Grid View
          </button>
          <button
            onClick={() => setViewMode("feed")}
            style={viewMode === "feed" ? activeTabStyle : tabStyle}
          >
            YouTube Feed
          </button>
          <div style={{ flex: 1 }} />
          <button onClick={resetVotes} style={resetButtonStyle}>
            Reset Votes
          </button>
          <span style={{ color: "#aaa", fontSize: 14 }}>
            {totalVotes} total vote{totalVotes !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Grid View */}
      {viewMode === "grid" && variants.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360, 1fr))", gap: 24 }}>
          {variants.map((variant) => (
            <div key={variant.id} style={cardStyle}>
              <div style={{ position: "relative" }}>
                <img
                  src={variant.imageUrl}
                  alt={variant.name}
                  style={{ width: "100%", borderRadius: 12, aspectRatio: "16/9", objectFit: "cover" }}
                />
                <button
                  onClick={() => removeVariant(variant.id)}
                  style={removeButtonStyle}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: "12px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600, fontSize: 16 }}>{variant.name}</span>
                  <span style={{ color: "#aaa", fontSize: 14 }}>
                    {variant.votes} vote{variant.votes !== 1 ? "s" : ""}
                    {totalVotes > 0 && ` (${Math.round((variant.votes / totalVotes) * 100)}%)`}
                  </span>
                </div>
                {/* Vote bar */}
                <div style={{ background: "#333", borderRadius: 4, height: 8, marginTop: 8 }}>
                  <div
                    style={{
                      background: "#ff0000",
                      borderRadius: 4,
                      height: 8,
                      width: totalVotes > 0 ? `${(variant.votes / totalVotes) * 100}%` : "0%",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
                <button onClick={() => vote(variant.id)} style={voteButtonStyle}>
                  👍 Vote for this one
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* YouTube Feed View */}
      {viewMode === "feed" && variants.length > 0 && (
        <div style={{ maxWidth: 400, margin: "0 auto" }}>
          {variants.map((variant) => (
            <div key={variant.id} style={{ marginBottom: 24, cursor: "pointer" }} onClick={() => vote(variant.id)}>
              <img
                src={variant.imageUrl}
                alt={variant.name}
                style={{ width: "100%", borderRadius: 12, aspectRatio: "16/9", objectFit: "cover" }}
              />
              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#333", flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14, lineHeight: "20px" }}>
                    {videoTitle || "Video Title Goes Here"}
                  </div>
                  <div style={{ color: "#aaa", fontSize: 12, marginTop: 2 }}>
                    {channelName || "Channel Name"}
                  </div>
                  <div style={{ color: "#aaa", fontSize: 12 }}>
                    123K views · 2 hours ago
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: 8, color: "#aaa", fontSize: 12 }}>
                {variant.name} — {variant.votes} votes
                {totalVotes > 0 && ` (${Math.round((variant.votes / totalVotes) * 100)}%)`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {variants.length === 0 && (
        <div style={{ textAlign: "center", padding: 80, color: "#666" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🖼️</div>
          <h2>Upload thumbnail variants to compare</h2>
          <p>Drag & drop or click the upload button to get started.</p>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 200,
  padding: "10px 14px",
  borderRadius: 8,
  border: "1px solid #333",
  background: "#1a1a1a",
  color: "#fff",
  fontSize: 14,
  outline: "none",
};

const uploadButtonStyle: React.CSSProperties = {
  padding: "10px 20px",
  borderRadius: 8,
  background: "#ff0000",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 14,
  border: "none",
};

const tabStyle: React.CSSProperties = {
  padding: "8px 16px",
  borderRadius: 8,
  background: "#1a1a1a",
  color: "#aaa",
  border: "1px solid #333",
  cursor: "pointer",
  fontSize: 13,
};

const activeTabStyle: React.CSSProperties = {
  ...tabStyle,
  background: "#333",
  color: "#fff",
  border: "1px solid #555",
};

const cardStyle: React.CSSProperties = {
  background: "#1a1a1a",
  borderRadius: 16,
  padding: 16,
};

const voteButtonStyle: React.CSSProperties = {
  width: "100%",
  marginTop: 12,
  padding: "10px 0",
  borderRadius: 8,
  background: "#333",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 500,
};

const removeButtonStyle: React.CSSProperties = {
  position: "absolute",
  top: 8,
  right: 8,
  width: 28,
  height: 28,
  borderRadius: "50%",
  background: "rgba(0,0,0,0.7)",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  fontSize: 14,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const resetButtonStyle: React.CSSProperties = {
  padding: "6px 12px",
  borderRadius: 6,
  background: "transparent",
  color: "#aaa",
  border: "1px solid #333",
  cursor: "pointer",
  fontSize: 12,
};
