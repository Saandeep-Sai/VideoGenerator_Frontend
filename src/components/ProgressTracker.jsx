// src/components/ProgressTracker.jsx
import { useState, useEffect } from 'react';

const GENERATION_STEPS = [
    { id: 'queued', label: 'Queued', icon: '📋', description: 'Request received' },
    { id: 'scripting', label: 'AI Scripting', icon: '🤖', description: 'Generating educational content' },
    { id: 'rendering', label: 'Rendering', icon: '🎨', description: 'Creating Manim animations' },
    { id: 'audio', label: 'Voice Synthesis', icon: '🎙️', description: 'Generating narration' },
    { id: 'combining', label: 'Finalizing', icon: '🎬', description: 'Combining audio & video' },
    { id: 'uploading', label: 'Uploading', icon: '☁️', description: 'Saving to cloud' },
    { id: 'completed', label: 'Complete', icon: '✅', description: 'Ready to watch!' }
];

// Map backend progress messages to step IDs
const progressToStep = (progress) => {
    const p = progress?.toLowerCase() || '';
    if (p.includes('completed') || p.includes('complete')) return 'completed';
    if (p.includes('upload')) return 'uploading';
    if (p.includes('combin') || p.includes('sync') || p.includes('final')) return 'combining';
    if (p.includes('audio') || p.includes('voice') || p.includes('tts') || p.includes('speech')) return 'audio';
    if (p.includes('render') || p.includes('manim') || p.includes('video') || p.includes('animation')) return 'rendering';
    if (p.includes('script') || p.includes('generat') || p.includes('ai') || p.includes('gemini')) return 'scripting';
    return 'queued';
};

const ProgressTracker = ({ jobId, onComplete, onError }) => {
    const [currentStep, setCurrentStep] = useState('queued');
    const [progress, setProgress] = useState('');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!jobId) return;

        const startTime = Date.now();
        let pollInterval;
        let timeInterval;

        // Update elapsed time every second
        timeInterval = setInterval(() => {
            setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);

        // Poll for status
        const pollStatus = async () => {
            try {
                const response = await fetch(`https://video-gen-api.onrender.com/api/status/${jobId}/`);
                const data = await response.json();

                if (data.progress) {
                    setProgress(data.progress);
                    setCurrentStep(progressToStep(data.progress));
                }

                if (data.status === 'completed') {
                    setCurrentStep('completed');
                    clearInterval(pollInterval);
                    clearInterval(timeInterval);
                    if (onComplete) {
                        onComplete(data.firestore_doc_id);
                    }
                } else if (data.status === 'failed') {
                    clearInterval(pollInterval);
                    clearInterval(timeInterval);
                    setError(data.error || 'Video generation failed');
                    if (onError) {
                        onError(data.error);
                    }
                }
            } catch (err) {
                console.error('Error polling status:', err);
            }
        };

        // Start polling immediately, then every 5 seconds
        pollStatus();
        pollInterval = setInterval(pollStatus, 5000);

        return () => {
            clearInterval(pollInterval);
            clearInterval(timeInterval);
        };
    }, [jobId, onComplete, onError]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const currentStepIndex = GENERATION_STEPS.findIndex(s => s.id === currentStep);
    const progressPercent = ((currentStepIndex + 1) / GENERATION_STEPS.length) * 100;

    if (error) {
        return (
            <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
                <div className="flex-center" style={{ flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <span style={{ fontSize: '3rem' }}>❌</span>
                    <h3>Generation Failed</h3>
                    <p style={{ color: 'var(--accent-error)' }}>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
            <div className="flex-between" style={{ marginBottom: 'var(--space-lg)' }}>
                <h3>Generating Your Video</h3>
                <span className="badge badge-processing">
                    ⏱️ {formatTime(elapsedTime)}
                </span>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar" style={{ marginBottom: 'var(--space-xl)' }}>
                <div
                    className="progress-fill animate-gradient"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>

            {/* Step List */}
            <div className="flex flex-col gap-sm">
                {GENERATION_STEPS.map((step, index) => {
                    const isCompleted = index < currentStepIndex;
                    const isActive = step.id === currentStep;

                    return (
                        <div
                            key={step.id}
                            className={`progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                        >
                            <div className="progress-step-icon">
                                {isCompleted ? '✓' : step.icon}
                            </div>
                            <div>
                                <span style={{
                                    fontWeight: isActive ? 600 : 400,
                                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)'
                                }}>
                                    {step.label}
                                </span>
                                {isActive && (
                                    <p style={{
                                        fontSize: '0.875rem',
                                        color: 'var(--text-muted)',
                                        margin: '0.25rem 0 0'
                                    }}>
                                        {progress || step.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Estimated Time */}
            <div className="text-center" style={{ marginTop: 'var(--space-lg)' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    💡 Video generation typically takes 6-13 minutes depending on duration
                </p>
            </div>
        </div>
    );
};

export default ProgressTracker;
