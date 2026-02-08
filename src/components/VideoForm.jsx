// src/components/VideoForm.jsx
import { useState } from "react";
import axios from "axios";
import ProgressTracker from "./ProgressTracker";

const TOPIC_SUGGESTIONS = [
  "How do black holes form?",
  "The Pythagorean Theorem explained",
  "How does photosynthesis work?",
  "The water cycle explained",
  "How do vaccines work?"
];

const VideoForm = ({ onVideoReady }) => {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);
    setError(null);
    setJobId(null);

    try {
      const res = await axios.post("https://video-gen-api.onrender.com/api/generate/", {
        topic,
        duration,
      });

      // The API returns job_id for async processing
      if (res.data.job_id) {
        setJobId(res.data.job_id);
      } else if (res.data.firestore_doc_id) {
        // Fallback for sync processing
        onVideoReady(res.data.firestore_doc_id);
        setLoading(false);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (err) {
      console.error("Error generating video:", err);
      setError(err.response?.data?.error || "Failed to start video generation. Please try again.");
      setLoading(false);
    }
  };

  const handleComplete = (docId) => {
    setLoading(false);
    setJobId(null);
    if (docId) {
      onVideoReady(docId);
    }
  };

  const handleError = (errorMsg) => {
    setLoading(false);
    setJobId(null);
    setError(errorMsg || "Video generation failed");
  };

  const handleSuggestionClick = (suggestion) => {
    setTopic(suggestion);
    setError(null);
  };

  // Show progress tracker if job is in progress
  if (jobId) {
    return (
      <ProgressTracker
        jobId={jobId}
        onComplete={handleComplete}
        onError={handleError}
      />
    );
  }

  return (
    <div className="glass-card animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
      <h2 style={{ marginBottom: 'var(--space-lg)' }}>
        <span className="gradient-text">Create</span> Your Video
      </h2>

      {/* Topic Input */}
      <div className="input-group">
        <label className="input-label">What do you want to learn about?</label>
        <input
          type="text"
          className="input-field"
          placeholder="Enter any educational topic..."
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerate()}
        />
      </div>

      {/* Topic Suggestions */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Try these topics:
        </span>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-sm)',
          marginTop: 'var(--space-sm)'
        }}>
          {TOPIC_SUGGESTIONS.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="btn-secondary"
              style={{
                padding: '0.5rem 0.75rem',
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-full)'
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Duration Slider */}
      <div className="input-group">
        <label className="input-label">
          Duration: <span className="gradient-text" style={{ fontWeight: 600 }}>{duration} seconds</span>
        </label>
        <input
          type="range"
          className="range-slider"
          min={30}
          max={180}
          step={15}
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
        />
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          marginTop: 'var(--space-xs)'
        }}>
          <span>30s (Short)</span>
          <span>180s (Long)</span>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          padding: 'var(--space-md)',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--space-lg)',
          color: 'var(--accent-error)'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Generate Button */}
      <button
        className="btn btn-primary"
        onClick={handleGenerate}
        disabled={loading}
        style={{ width: '100%' }}
      >
        {loading ? (
          <>
            <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
            Starting Generation...
          </>
        ) : (
          <>
            🎬 Generate Video
          </>
        )}
      </button>

      {/* Info Text */}
      <p style={{
        textAlign: 'center',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        marginTop: 'var(--space-md)'
      }}>
        Videos typically take 6-13 minutes to generate
      </p>
    </div>
  );
};

export default VideoForm;
