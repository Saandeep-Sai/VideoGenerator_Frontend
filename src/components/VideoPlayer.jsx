// src/components/VideoPlayer.jsx
import { useState, useEffect, useRef } from "react";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

const VideoPlayer = ({ docId }) => {
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoData, setVideoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get the main video document
        const videoDoc = await getDoc(doc(db, "videos", docId));

        if (!videoDoc.exists()) {
          throw new Error("Video not found");
        }

        const data = videoDoc.data();
        setVideoData(data);

        // Check status
        if (data.status === "processing" || data.status === "pending") {
          setError("Video is still being generated. Please wait...");
          return;
        }

        if (data.status === "failed") {
          setError(`Video generation failed: ${data.error || "Unknown error"}`);
          return;
        }

        // Check if video_url exists (Oracle Object Storage)
        if (data.video_url) {
          setVideoUrl(data.video_url);
          setLoading(false);
          return;
        }

        // Fallback: Load from base64 segments (legacy support)
        const segmentsRef = collection(db, "videos", docId, "video_segments");
        const segmentsSnapshot = await getDocs(segmentsRef);

        if (segmentsSnapshot.empty) {
          throw new Error("No video found");
        }

        // Combine all segments in order
        const segments = [];
        segmentsSnapshot.forEach((doc) => {
          const data = doc.data();
          segments.push({
            index: data.segment_index,
            content: data.content,
          });
        });

        // Sort by segment_index
        segments.sort((a, b) => a.index - b.index);

        // Combine all base64 strings
        const fullBase64 = segments.map(s => s.content).join("");

        // Convert base64 to blob with proper MIME type
        const byteCharacters = atob(fullBase64);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "video/mp4" });

        // Create blob URL
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setLoading(false);

      } catch (err) {
        console.error("Error fetching video:", err);
        setError(err.message || "Failed to load video");
        setLoading(false);
      }
    };

    if (docId) {
      fetchVideo();
    }
  }, [docId]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: 'var(--space-xl)' }}>
        <div className="flex-center flex-col gap-md">
          <div className="spinner" />
          <p>Loading your video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
        <div className="flex-center flex-col gap-md">
          <span style={{ fontSize: '3rem' }}>⚠️</span>
          <p style={{ color: 'var(--accent-error)' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <h3 style={{ marginBottom: 'var(--space-xs)' }}>
          🎉 Your Video is Ready!
        </h3>
        {videoData?.topic && (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            {videoData.topic}
          </p>
        )}
      </div>

      {/* Video Container */}
      <div className="video-container" style={{ marginBottom: 'var(--space-lg)' }}>
        {videoUrl && (
          <video
            ref={videoRef}
            controls
            preload="auto"
            src={videoUrl}
            style={{ width: '100%', borderRadius: 'var(--radius-lg)' }}
          >
            Your browser does not support the video tag.
          </video>
        )}
      </div>

      {/* Video Info */}
      {videoData && (
        <div style={{
          display: 'flex',
          gap: 'var(--space-md)',
          marginBottom: 'var(--space-lg)',
          flexWrap: 'wrap'
        }}>
          {videoData.duration && (
            <span className="badge badge-processing">
              ⏱️ {videoData.duration}s
            </span>
          )}
          <span className="badge badge-success">
            ✓ Completed
          </span>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
        <a
          href={videoUrl}
          download={`${videoData?.topic || 'video'}-${docId}.mp4`}
          className="btn btn-success"
          style={{ flex: 1 }}
        >
          ⬇️ Download Video
        </a>
        <button
          onClick={handleCopyLink}
          className="btn btn-secondary"
          style={{ minWidth: 'auto' }}
        >
          {copied ? '✓ Copied!' : '🔗 Copy Link'}
        </button>
      </div>
    </div>
  );
};

export default VideoPlayer;
