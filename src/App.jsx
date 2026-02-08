// src/App.jsx
import { useState } from "react";
import Header from "./components/Header";
import HowItWorks from "./components/HowItWorks";
import VideoForm from "./components/VideoForm";
import VideoPlayer from "./components/VideoPlayer";
import VideoLibrary from "./components/VideoLibrary";

function App() {
  const [docId, setDocId] = useState(null);

  return (
    <div className="app">
      <Header />

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title animate-fade-in">
            Transform Ideas into
            <br />
            <span className="gradient-text animate-gradient">Educational Videos</span>
          </h1>
          <p className="hero-subtitle animate-slide-up">
            Powered by Gemini AI, Manim animations, and natural voice synthesis.
            Create stunning educational content in minutes, not hours.
          </p>
        </div>
      </section>

      {/* Generate Section */}
      <section id="generate" className="section">
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-2xl)',
            alignItems: 'start'
          }}>
            {/* Form Column */}
            <div>
              <VideoForm onVideoReady={setDocId} />
            </div>

            {/* Result Column */}
            <div>
              {docId ? (
                <VideoPlayer docId={docId} />
              ) : (
                <div className="glass-card text-center" style={{ padding: 'var(--space-2xl)' }}>
                  <span style={{ fontSize: '4rem', display: 'block', marginBottom: 'var(--space-lg)' }}>
                    🎬
                  </span>
                  <h3 style={{ marginBottom: 'var(--space-sm)' }}>
                    Your Video Will Appear Here
                  </h3>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                    Enter a topic and generate your first AI-powered educational video
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Video Library Section */}
      <VideoLibrary />

      {/* Footer */}
      <footer style={{
        padding: 'var(--space-2xl) 0',
        borderTop: '1px solid var(--glass-border)',
        textAlign: 'center'
      }}>
        <div className="container">
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>
            Built with ❤️ using Gemini AI, Manim, and Edge TTS
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            © 2026 VideoGen AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;