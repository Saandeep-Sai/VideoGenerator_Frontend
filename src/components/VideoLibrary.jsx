// src/components/VideoLibrary.jsx
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

const VideoLibrary = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchAllVideos = async () => {
      try {
        setLoading(true);
        const videosRef = collection(db, "videos");
        const q = query(videosRef, orderBy("created_at", "desc"), limit(50));
        const snapshot = await getDocs(q);

        const allVideos = [];

        for (const videoDoc of snapshot.docs) {
          const docId = videoDoc.id;
          const videoData = videoDoc.data();

          // Skip pending/processing/failed videos
          if (videoData.status !== "completed") {
            continue;
          }

          // Check if video_url exists (Oracle Object Storage)
          if (videoData.video_url) {
            allVideos.push({
              id: docId,
              topic: videoData.topic || 'Untitled Video',
              duration: videoData.duration,
              url: videoData.video_url,
              status: videoData.status,
              createdAt: videoData.created_at,
            });
            continue;
          }

          // Fallback: Load from base64 segments (legacy support)
          const segmentsSnap = await getDocs(
            collection(db, `videos/${docId}/video_segments`)
          );

          if (!segmentsSnap.empty) {
            const orderedSegments = segmentsSnap.docs
              .sort((a, b) => a.data().segment_index - b.data().segment_index)
              .map((doc) => doc.data().content);

            const fullBase64 = orderedSegments.join("");
            const blob = base64ToBlob(fullBase64, "video/mp4");
            const url = URL.createObjectURL(blob);

            allVideos.push({
              id: docId,
              topic: videoData.topic || 'Untitled Video',
              duration: videoData.duration,
              url,
              status: videoData.status,
              createdAt: videoData.created_at,
            });
          }
        }

        setVideos(allVideos);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching videos:", error);
        setLoading(false);
      }
    };

    fetchAllVideos();
  }, []);

  const base64ToBlob = (base64, mimeType) => {
    const byteChars = atob(base64);
    const byteArrays = [];

    for (let i = 0; i < byteChars.length; i += 1024) {
      const slice = byteChars.slice(i, i + 1024);
      const byteNumbers = new Array(slice.length);
      for (let j = 0; j < slice.length; j++) {
        byteNumbers[j] = slice.charCodeAt(j);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays, { type: mimeType });
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.topic.toLowerCase().includes(searchQuery.toLowerCase());
    if (filter === 'all') return matchesSearch;
    if (filter === 'short') return matchesSearch && video.duration <= 60;
    if (filter === 'long') return matchesSearch && video.duration > 60;
    return matchesSearch;
  });

  // Skeleton loader component
  const SkeletonCard = () => (
    <div className="glass-card" style={{ overflow: 'hidden' }}>
      <div className="skeleton" style={{ aspectRatio: '16/9' }} />
      <div style={{ padding: 'var(--space-md)' }}>
        <div className="skeleton" style={{ height: '1.5rem', width: '80%', marginBottom: 'var(--space-sm)' }} />
        <div className="skeleton" style={{ height: '1rem', width: '40%' }} />
      </div>
    </div>
  );

  return (
    <section id="library" className="section">
      <div className="container">
        {/* Section Header */}
        <div style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 style={{ marginBottom: 'var(--space-md)' }}>
            Video <span className="gradient-text">Library</span>
          </h2>

          {/* Search and Filter Bar */}
          <div style={{
            display: 'flex',
            gap: 'var(--space-md)',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {/* Search Input */}
            <div style={{ flex: '1', minWidth: '200px', maxWidth: '400px' }}>
              <input
                type="text"
                className="input-field"
                placeholder="🔍 Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              {['all', 'short', 'long'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={filter === f ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.875rem',
                    textTransform: 'capitalize'
                  }}
                >
                  {f === 'all' ? 'All' : f === 'short' ? '≤60s' : '>60s'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="video-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredVideos.length === 0 && (
          <div className="glass-card text-center" style={{ padding: 'var(--space-3xl)' }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: 'var(--space-lg)' }}>
              🎥
            </span>
            <h3 style={{ marginBottom: 'var(--space-sm)' }}>
              {searchQuery ? 'No videos found' : 'No videos yet'}
            </h3>
            <p style={{ color: 'var(--text-muted)' }}>
              {searchQuery
                ? `No videos matching "${searchQuery}"`
                : 'Generate your first educational video above!'
              }
            </p>
          </div>
        )}

        {/* Video Grid */}
        {!loading && filteredVideos.length > 0 && (
          <div className="video-grid">
            {filteredVideos.map((video, index) => (
              <div
                key={video.id}
                className={`video-card glass-card animate-slide-up stagger-${(index % 5) + 1}`}
              >
                {/* Thumbnail */}
                <div className="video-card-thumbnail">
                  <video
                    src={video.url}
                    muted
                    preload="metadata"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    onMouseEnter={(e) => e.target.play()}
                    onMouseLeave={(e) => {
                      e.target.pause();
                      e.target.currentTime = 0;
                    }}
                  />
                </div>

                {/* Info */}
                <div className="video-card-info">
                  <h4 className="video-card-title" title={video.topic}>
                    {video.topic}
                  </h4>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    <span className="video-card-meta">
                      ⏱️ {video.duration}s
                    </span>
                    <span className="badge badge-success" style={{ fontSize: '0.625rem' }}>
                      ✓
                    </span>
                  </div>

                  {/* Actions */}
                  <div style={{
                    display: 'flex',
                    gap: 'var(--space-sm)',
                    marginTop: 'var(--space-md)'
                  }}>
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ flex: 1, padding: '0.5rem', fontSize: '0.875rem' }}
                    >
                      ▶️ Watch
                    </a>
                    <a
                      href={video.url}
                      download={`${video.topic}.mp4`}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '0.5rem', fontSize: '0.875rem' }}
                    >
                      ⬇️ Download
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {!loading && filteredVideos.length > 0 && (
          <p style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            marginTop: 'var(--space-xl)'
          }}>
            Showing {filteredVideos.length} of {videos.length} videos
          </p>
        )}
      </div>
    </section>
  );
};

export default VideoLibrary;
