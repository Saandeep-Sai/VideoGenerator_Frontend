// src/components/Header.jsx
import { useState } from 'react';

const Header = () => {
  const [activeSection, setActiveSection] = useState('generate');

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="header">
      <div className="container header-content">
        <div className="logo">
          <span className="logo-icon">🎬</span>
          <span className="gradient-text">VideoGen AI</span>
        </div>
        
        <nav>
          <ul className="nav-links">
            <li>
              <a 
                href="#generate" 
                className={`nav-link ${activeSection === 'generate' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollToSection('generate'); }}
              >
                Generate
              </a>
            </li>
            <li>
              <a 
                href="#how-it-works" 
                className={`nav-link ${activeSection === 'how-it-works' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}
              >
                How It Works
              </a>
            </li>
            <li>
              <a 
                href="#library" 
                className={`nav-link ${activeSection === 'library' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollToSection('library'); }}
              >
                Library
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
