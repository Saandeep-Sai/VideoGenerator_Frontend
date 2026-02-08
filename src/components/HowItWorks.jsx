// src/components/HowItWorks.jsx

const steps = [
    {
        icon: '💡',
        title: 'Choose Topic',
        description: 'Enter any educational topic you want to learn about'
    },
    {
        icon: '🤖',
        title: 'AI Script',
        description: 'Gemini AI generates engaging educational content'
    },
    {
        icon: '🎨',
        title: 'Manim Animation',
        description: 'Professional math & science visualizations'
    },
    {
        icon: '🎙️',
        title: 'Voice Synthesis',
        description: 'Natural text-to-speech narration'
    },
    {
        icon: '🎬',
        title: 'Final Video',
        description: 'Download your polished educational video'
    }
];

const HowItWorks = () => {
    return (
        <section id="how-it-works" className="section">
            <div className="container">
                <div className="text-center animate-fade-in">
                    <h2>
                        How It <span className="gradient-text">Works</span>
                    </h2>
                    <p style={{ maxWidth: '600px', margin: '1rem auto 0' }}>
                        Our AI-powered pipeline transforms any topic into stunning educational videos in minutes
                    </p>
                </div>

                <div className="steps-container">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className={`step-item animate-slide-up stagger-${index + 1}`}
                        >
                            <div className="step-icon">
                                {step.icon}
                            </div>
                            <div>
                                <h4 className="step-title">{step.title}</h4>
                                <p className="step-desc">{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
