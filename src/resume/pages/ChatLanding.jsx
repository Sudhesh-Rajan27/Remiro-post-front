import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowRight, Map, Mic, FileText, Sparkles, BrainCircuit, FileCheck, GraduationCap, TrendingUp, ArrowRightLeft } from 'lucide-react';

const ChatLanding = () => {
  const cursorDotRef = useRef(null);
  const cursorOutlineRef = useRef(null);
  const [messageInput, setMessageInput] = useState('');
  const scrollContainerRef = useRef(null);
  const scrollWrapperRef = useRef(null);
  const [isScrollingPaused, setIsScrollingPaused] = useState(false);
  const isScrollingPausedRef = useRef(false); // Ref to track pause state without causing re-renders
  const scrollAnimationRef = useRef(null);
  const scrollSpeedRef = useRef(2); // pixels per frame (increased for visibility)
  const scrollPositionRef = useRef(0);

  useEffect(() => {
    // Custom cursor movement with trailing effect
    let mouseX = 0;
    let mouseY = 0;
    let dotX = 0;
    let dotY = 0;
    let outlineX = 0;
    let outlineY = 0;
    let animationFrameId = null;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      mouseX = clientX;
      mouseY = clientY;
    };

    // Smooth animation for outline (lagging behind) and dot (fast response, aligns when static)
    const animateOutline = () => {
      animationFrameId = requestAnimationFrame(animateOutline);
      
      // Interpolate outline position (creates lag effect)
      const outlineLagFactor = 0.15; // Lower = more lag (0.1-0.2 works well)
      outlineX += (mouseX - outlineX) * outlineLagFactor;
      outlineY += (mouseY - outlineY) * outlineLagFactor;
      
      // Calculate distance between mouse and outline to determine if cursor is static
      const distance = Math.sqrt((mouseX - outlineX) ** 2 + (mouseY - outlineY) ** 2);
      
      // Dot follows mouse quickly when moving, but smoothly aligns with outline when static
      if (distance < 3) {
        // Static state: smoothly align dot with outline center
        const dotLagFactor = 0.3; // Fast alignment when static
        dotX += (outlineX - dotX) * dotLagFactor;
        dotY += (outlineY - dotY) * dotLagFactor;
      } else {
        // Moving state: dot follows mouse quickly
        const dotLagFactor = 0.5; // Fast response to mouse movement
        dotX += (mouseX - dotX) * dotLagFactor;
        dotY += (mouseY - dotY) * dotLagFactor;
      }
      
      // Update outline (centered by subtracting half its size: 16px for 40px circle)
      if (cursorOutlineRef.current) {
        cursorOutlineRef.current.style.transform = `translate(${outlineX - 16}px, ${outlineY - 16}px)`;
      }
      
      // Update dot (centered by subtracting half its size: 4px for 8px dot)
      // When static, dot will be centered on outline center
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate(${dotX - 4}px, ${dotY - 4}px)`;
      }
    };

    // Start the outline animation loop
    animateOutline();
    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  // Auto-scroll functionality
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    const scrollWrapper = scrollWrapperRef.current;
    
    if (!scrollContainer || !scrollWrapper) return;

    // Wait for DOM to be ready and measure actual widths
    const initScroll = () => {
      if (scrollWrapper.children.length === 0) {
        // Retry if children aren't ready yet
        setTimeout(initScroll, 100);
        return;
      }

      const scrollSpeed = scrollSpeedRef.current;
      
      // Get actual width of first item (including gap)
      const firstItem = scrollWrapper.children[0];
      if (!firstItem) {
        setTimeout(initScroll, 100);
        return;
      }
      
      // Calculate item width including gap
      const computedStyle = window.getComputedStyle(scrollWrapper);
      const gap = parseInt(computedStyle.gap) || 32;
      const itemWidth = firstItem.offsetWidth + gap;
      
      // Total items in one set (we duplicate, so divide by 2)
      const totalItems = Math.floor(scrollWrapper.children.length / 2);
      const singleSetWidth = itemWidth * totalItems;

      const autoScroll = () => {
        if (isScrollingPausedRef.current) {
          scrollAnimationRef.current = requestAnimationFrame(autoScroll);
          return;
        }

        scrollPositionRef.current += scrollSpeed;
        
        // When we've scrolled past one full set, reset to create seamless loop
        if (scrollPositionRef.current >= singleSetWidth) {
          scrollPositionRef.current = scrollPositionRef.current - singleSetWidth;
        }

        scrollContainer.scrollLeft = scrollPositionRef.current;
        scrollAnimationRef.current = requestAnimationFrame(autoScroll);
      };

      // Reset scroll position
      scrollPositionRef.current = 0;
      scrollContainer.scrollLeft = 0;
      
      // Start scrolling
      scrollAnimationRef.current = requestAnimationFrame(autoScroll);
    };

    // Start initialization with a small delay to ensure DOM is ready
    const timeoutId = setTimeout(initScroll, 50);

    return () => {
      clearTimeout(timeoutId);
      if (scrollAnimationRef.current) {
        cancelAnimationFrame(scrollAnimationRef.current);
      }
    };
  }, []); // Only run once on mount

  // Handle pause on hover (immediate pause/resume)
  const handleHoverStart = () => {
    isScrollingPausedRef.current = true;
    setIsScrollingPaused(true);
  };

  const handleHoverEnd = () => {
    isScrollingPausedRef.current = false;
    setIsScrollingPaused(false);
  };

  // Handle pause on touch (with delay before resume)
  const handleTouchStart = () => {
    isScrollingPausedRef.current = true;
    setIsScrollingPaused(true);
  };

  const handleTouchEnd = () => {
    // Resume scrolling after a short delay for touch interactions
    setTimeout(() => {
      isScrollingPausedRef.current = false;
      setIsScrollingPaused(false);
    }, 2000);
  };

  // Handle manual scroll to pause auto-scroll
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollTimeout;
    const handleScroll = () => {
      setIsScrollingPaused(true);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrollingPaused(false);
      }, 2000);
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  // IntersectionObserver for glow effects
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (messageInput.trim()) {
      // Handle message submission
      console.log('Message:', messageInput);
      setMessageInput('');
    }
  };

  const features = [
    'Career Path Generator',
    'Mock Interview',
    'Resume Builder',
    'Resume Enhancer',
    'Skill Gap Analyzer',
    'CV Builder',
    'CV Enhancer'
  ];

  const productFeatures = [
    {
      name: 'Career Path Generator',
      icon: Map,
      description: 'Discover your ideal career trajectory with AI-powered insights. Get personalized roadmaps, skill recommendations, and step-by-step guidance to achieve your dream career goals.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'Mock Interview',
      icon: Mic,
      description: 'Practice makes perfect. Experience realistic interview scenarios with AI-powered mock interviews. Get instant feedback on your answers, delivery, and confidence level.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'Resume Builder',
      icon: FileText,
      description: 'Create professional, ATS-friendly resumes from scratch. Our AI guides you through each section, ensuring your resume stands out to recruiters and applicant tracking systems.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'Resume Enhancer',
      icon: Sparkles,
      description: 'Transform your existing resume into a powerful career tool. Get AI-powered suggestions to improve formatting, optimize keywords, and highlight your achievements effectively.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'Skill Gap Analyzer',
      icon: BrainCircuit,
      description: 'Identify the skills you need to bridge the gap between where you are and where you want to be. Get personalized learning paths and skill development recommendations.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'CV Builder',
      icon: FileCheck,
      description: 'Build comprehensive CVs tailored for your target roles. Our AI helps you structure your experience, education, and achievements in the most impactful way.',
      date: '2025/01/15',
      category: 'Product'
    },
    {
      name: 'CV Enhancer',
      icon: Sparkles,
      description: 'Elevate your existing CV with AI-powered enhancements. Improve clarity, strengthen impact, and ensure your CV makes a lasting impression on hiring managers.',
      date: '2025/01/15',
      category: 'Product'
    }
  ];

  return (
    <div className="overflow-x-hidden min-h-screen" style={{ cursor: 'none' }}>
      <style>{`
        :root {
          --glow-color: #a855f7;
        }
        body {
          font-family: 'Inter', sans-serif;
          background-color: #050a18;
          color: #ffffff;
          overflow-x: hidden;
        }
        .blob-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
          overflow: hidden;
        }
        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.6;
          animation: blobMove 20s infinite ease-in-out;
        }
        .blob-1 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          top: 10%;
          left: 10%;
          animation: blobMove1 10s infinite ease-in-out;
        }
        .blob-2 {
          width: 350px;
          height: 350px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          top: 60%;
          right: 10%;
          animation: blobMove2 10s infinite ease-in-out;
        }
        .blob-3 {
          width: 450px;
          height: 450px;
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          bottom: 10%;
          left: 20%;
          animation: blobMove3 10s infinite ease-in-out;
        }
        .blob-4 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
          top: 30%;
          right: 30%;
          animation: blobMove4 10s infinite ease-in-out;
        }
        .blob-5 {
          width: 380px;
          height: 380px;
          background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
          bottom: 20%;
          right: 20%;
          animation: blobMove5 10s infinite ease-in-out;
        }
        .blob-6 {
          width: 320px;
          height: 320px;
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
          top: 50%;
          left: 5%;
          animation: blobMove6 10s infinite ease-in-out;
        }
        @keyframes blobMove1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(100px, -150px) scale(1.1); }
          50% { transform: translate(-80px, 100px) scale(0.9); }
          75% { transform: translate(150px, 80px) scale(1.05); }
        }
        @keyframes blobMove2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-120px, 100px) scale(0.95); }
          50% { transform: translate(90px, -120px) scale(1.1); }
          75% { transform: translate(-100px, -80px) scale(0.9); }
        }
        @keyframes blobMove3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(150px, -100px) scale(1.05); }
          50% { transform: translate(-120px, 150px) scale(0.9); }
          75% { transform: translate(80px, -90px) scale(1.1); }
        }
        @keyframes blobMove4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-90px, 120px) scale(1.1); }
          50% { transform: translate(110px, -100px) scale(0.95); }
          75% { transform: translate(-80px, -120px) scale(1.05); }
        }
        @keyframes blobMove5 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(120px, 90px) scale(0.9); }
          50% { transform: translate(-100px, -110px) scale(1.1); }
          75% { transform: translate(90px, 100px) scale(1.05); }
        }
        @keyframes blobMove6 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(80px, -100px) scale(1.05); }
          50% { transform: translate(-110px, 90px) scale(0.95); }
          75% { transform: translate(100px, 120px) scale(1.1); }
        }
        /* Hide cursor on all interactive elements */
        input, textarea, select, button, a, label, [role="button"], [onclick] {
          cursor: none !important;
        }
        /* Hide cursor on hover states */
        input:hover, textarea:hover, select:hover, button:hover, a:hover, label:hover, [role="button"]:hover {
          cursor: none !important;
        }
        /* Hide cursor on focus states */
        input:focus, textarea:focus, select:focus, button:focus, a:focus, label:focus {
          cursor: none !important;
        }
        /* Hide cursor on active states */
        input:active, textarea:active, select:active, button:active, a:active, label:active {
          cursor: none !important;
        }
        /* Hide cursor on disabled states */
        input:disabled, textarea:disabled, select:disabled, button:disabled, a:disabled, label:disabled {
          cursor: none !important;
        }
        /* Override any Tailwind cursor utilities */
        .cursor-not-allowed, .cursor-pointer, .cursor-text, .cursor-default {
          cursor: none !important;
        }
        .custom-cursor {
          position: fixed;
          left: 0;
          top: 0;
          pointer-events: none;
          z-index: 10002;
        }
        .cursor-dot {
          width: 8px;
          height: 8px;
          background-color: #818cf8;
          border-radius: 50%;
          box-shadow: 0 0 10px #818cf8, 0 0 20px #818cf8;
          transition: transform 0.05s ease-out;
        }
        .cursor-outline {
          width: 40px;
          height: 40px;
          border: 2px solid #818cf8;
          border-radius: 50%;
          opacity: 0.5;
          transition: transform 0.2s ease-out;
        }
        .feature-button {
          position: relative;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(2px) saturate(180%);
          -webkit-backdrop-filter: blur(2px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 2rem;
          box-shadow: 0 8px 32px rgba(31, 38, 135, 0.2), 
                      inset 0 4px 20px rgba(255, 255, 255, 0.3);
          color: #ffffff;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          overflow: hidden;
        }
        .feature-button::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2rem;
          backdrop-filter: blur(1px);
          -webkit-backdrop-filter: blur(1px);
          box-shadow: inset -10px -8px 0px -11px rgba(255, 255, 255, 1),
                      inset 0px -9px 0px -8px rgba(255, 255, 255, 1);
          opacity: 0.6;
          z-index: -1;
          filter: blur(1px) drop-shadow(10px 4px 6px black) brightness(115%);
        }
        .feature-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(31, 38, 135, 0.3), 
                      inset 0 4px 20px rgba(255, 255, 255, 0.4);
        }
        .message-input-wrapper {
  position: relative;
  padding: 20px;
  border-radius: 40px;
  backdrop-filter: blur(25px) saturate(180%);
  -webkit-backdrop-filter: blur(25px) saturate(180%);
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.5);
  overflow: visible; /* important */
}

/* Apple-style glow */
.message-input-wrapper::after {
  content: "";
  position: absolute;
  inset: -20px; /* expands glow OUTSIDE the shape */
  border-radius: inherit;
  background: radial-gradient(
      circle at 0% 50%,
      rgba(255, 80, 120, 0.8),
      transparent 70%
    ),
    radial-gradient(
      circle at 100% 50%,
      rgba(80, 120, 255, 0.8),
      transparent 70%
    );

  filter: blur(35px); /* the key magic */
  z-index: -1;
  pointer-events: none;
}


/* Input field */
.message-input {
  z-index: 2;
  position: relative;
  width: 100%;
  background: transparent;
  border: none;
  color: white;
  font-size: 18px;
  outline: none;
}

        .send-button {
          position: relative;
          background: rgba(129, 140, 248, 0.3);
          backdrop-filter: blur(2px) saturate(180%);
          -webkit-backdrop-filter: blur(2px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 1rem;
          box-shadow: 0 8px 32px rgba(31, 38, 135, 0.2), 
                      inset 0 4px 20px rgba(255, 255, 255, 0.3);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .send-button::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 1rem;
          backdrop-filter: blur(1px);
          -webkit-backdrop-filter: blur(1px);
          box-shadow: inset -10px -8px 0px -11px rgba(255, 255, 255, 1),
                      inset 0px -9px 0px -8px rgba(255, 255, 255, 1);
          opacity: 0.6;
          z-index: -1;
          filter: blur(1px) drop-shadow(10px 4px 6px black) brightness(115%);
        }
        .send-button:hover {
          transform: scale(1.05);
          box-shadow: 0 12px 40px rgba(31, 38, 135, 0.3), 
                      inset 0 4px 20px rgba(255, 255, 255, 0.4);
        }
        .product-features-wrapper {
          position: relative;
          width: 100%;
        }
        .product-features-section {
          padding: 6rem 0;
          width: 100%;
          position: relative;
          overflow: hidden;
        }
        .product-features-scroll-container {
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 2rem 0;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          scrollbar-color: rgba(59, 66, 122, 0.5) transparent;
          scroll-behavior: auto;
          position: relative;
          z-index: 1;
        }
        @keyframes shimmer {
          0%, 100% {
            opacity: 1;
            filter: brightness(1);
          }
          50% {
            opacity: 0.9;
            filter: brightness(1.3);
          }
        }
        .detection-zone {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 80px;
          z-index: 10000;
          pointer-events: none;
        }
        .detection-zone-left {
          left: 0;
        }
        .detection-zone-right {
          right: 0;
        }
        .product-features-scroll-container::-webkit-scrollbar {
          display: none;
        }
        .product-features-scroll-wrapper {
          display: flex;
          gap: 2rem;
          padding: 0 1.5rem;
          width: max-content;
          position: relative;
          z-index: 2;
        }
        @media (min-width: 768px) {
          .product-features-scroll-wrapper {
            padding: 0 3rem;
          }
        }
        .product-feature-item {
          flex: 0 0 auto;
          width: 350px;
          min-width: 300px;
          position: relative;
          z-index: 2;
          transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .product-feature-item:hover {
          width: 500px;
          z-index: 10;
        }
        .product-feature-card {
          position: relative;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.3) 0%, rgba(129, 140, 248, 0.3) 50%, rgba(192, 132, 252, 0.3) 100%);
          border-radius: 1.5rem;
          padding: 3rem 2rem;
          min-height: 300px;
          height: auto;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 2;
          overflow: hidden;
        }
        .product-feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 48px rgba(129, 140, 248, 0.4);
          width: 500px;
          padding: 2.5rem 2rem;
        }
        /* Default state: Badge only */
        .feature-badge-default {
          background: rgba(17, 24, 39, 0.8);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 0.75rem;
          padding: 0.75rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #ffffff;
          font-weight: 500;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
          opacity: 1;
          transform: translateY(0);
          transition: opacity 0.3s ease, transform 0.3s ease;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
        .product-feature-card:hover .feature-badge-default {
          opacity: 0;
          transform: translate(-50%, -60%);
          pointer-events: none;
        }
        /* Expanded content - hidden by default */
        .feature-card-expanded-content {
          width: 100%;
          display: flex;
          flex-direction: column;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s;
          pointer-events: none;
          height: 0;
          overflow: hidden;
        }
        .product-feature-card:hover .feature-card-expanded-content {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
          height: auto;
        }
        /* Title and description outside - visible by default */
        .feature-title-outside {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          text-align: center;
          opacity: 1;
          transform: translateY(0);
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .feature-description-outside {
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          text-align: center;
          margin: 0;
          opacity: 1;
          transform: translateY(0);
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .product-feature-item:hover .feature-title-outside,
        .product-feature-item:hover .feature-description-outside {
          opacity: 0;
          transform: translateY(-10px);
          pointer-events: none;
        }
        /* Title and description inside - hidden by default */
        .feature-title-inside {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1rem 0;
          text-align: left;
          width: 100%;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s;
        }
        .feature-description-inside {
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          text-align: left;
          margin: 0;
          flex: 1;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.1s;
        }
        .product-feature-card:hover .feature-title-inside,
        .product-feature-card:hover .feature-description-inside {
          opacity: 1;
          transform: translateY(0);
        }
        /* Top row with description and icon */
        .feature-card-top-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
          width: 100%;
        }
        .feature-description {
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          text-align: left;
          margin: 0;
          flex: 1;
        }
        .feature-icon-expanded {
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(17, 24, 39, 0.8);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 0.75rem;
          flex-shrink: 0;
        }
        .feature-icon-expanded svg {
          color: #ffffff;
        }
        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1rem 0;
          text-align: left;
          width: 100%;
        }
        .feature-meta {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.875rem;
          margin-bottom: 1.5rem;
          text-align: left;
        }
        /* Buttons container */
        .feature-card-buttons {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          align-items: center;
          margin-top: auto;
          padding-top: 1rem;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.2s, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) 0.2s;
        }
        .product-feature-card:hover .feature-card-buttons {
          opacity: 1;
          transform: translateY(0);
        }
        .feature-card-button {
          background: rgba(129, 140, 248, 0.3);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 0.75rem;
          padding: 0.75rem 1.5rem;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
        }
        .feature-card-button:hover {
          background: rgba(129, 140, 248, 0.5);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(129, 140, 248, 0.4);
        }
        .feature-card-button-know-more {
          background: rgba(255, 255, 255, 0.1);
        }
        .feature-card-button-know-more:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .explore-link {
          color: rgba(255, 255, 255, 0.7);
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .explore-link:hover {
          color: #ffffff;
        }
          /* glow on left side */
.product-feature-card.glow-left::before {
  content: "";
  position: absolute;
  left: -10px;
  top: 0;
  bottom: 0;
  width: 12px;
  background: rgba(0, 170, 255, 0.9);
  filter: blur(18px);
  opacity: 1;
  pointer-events: none;
  z-index: 20;
}

/* glow on right side */
.product-feature-card.glow-right::after {
  content: "";
  position: absolute;
  right: -10px;
  top: 0;
  bottom: 0;
  width: 12px;
  background: rgba(0, 170, 255, 0.9);
  filter: blur(18px);
  opacity: 1;
  pointer-events: none;
  z-index: 20;
}

.product-feature-card::before,
.product-feature-card::after {
  opacity: 0;
}

        .career-stage-section {
          position: relative;
          z-index: 1;
        }
        .career-stage-card {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        .career-stage-card:hover {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

      `}</style>

      {/* Animated Blobs Background */}
      <div className="blob-container">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
        <div className="blob blob-4"></div>
        <div className="blob blob-5"></div>
        <div className="blob blob-6"></div>
      </div>

      {/* Custom Cursors */}
      <div ref={cursorDotRef} className="custom-cursor cursor-dot"></div>
      <div ref={cursorOutlineRef} className="custom-cursor cursor-outline"></div>

      {/* Trapezium Shapes - Fixed Overlays */}
      

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-gray-800/50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold tracking-tighter text-white">RemiroAI</h1>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-white hover:text-indigo-400 transition text-sm font-medium">RemiroAI Chat</a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg font-medium hover:opacity-90 transition text-sm">
              Try RemiroAI Chat
              <ArrowRight className="inline-block ml-2 w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center min-h-screen pt-24 pb-20 px-6">
        {/* Main Heading */}
        <h2 className="text-6xl md:text-7xl font-bold text-white text-center mb-12 tracking-tight">
          Ask RemiroAI, Know More
        </h2>

        {/* Message Input Box */}
        <form onSubmit={handleSubmit} className="w-full max-w-4xl mb-12">
          <div className="message-input-wrapper relative flex items-center px-6 py-5">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="What can I help you with?"
              className="message-input text-lg pr-16"
            />
            <button
              type="submit"
              className="send-button absolute right-3 p-3 rounded-xl text-white z-10"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </div>
        </form>

        {/* Feature Buttons */}
        <div className="w-full max-w-5xl">
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            {features.slice(0, 4).map((feature, index) => (
              <button
                key={index}
                className="feature-button rounded-lg text-center"
              >
                {feature}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-3xl mx-auto">
            {features.slice(4).map((feature, index) => (
              <button
                key={index + 4}
                className="feature-button rounded-lg text-center"
              >
                {feature}
              </button>
            ))}
          </div>
          </div>

          {/* Product Features Section */}
          <div className="product-features-wrapper">
          <section className="product-features-section">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Product Features</h2>
              <a href="#" className="explore-link text-lg">
                Explore RemiroAI Chat <ArrowRight className="inline-block ml-1 w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div  
  ref={scrollContainerRef}
  className="product-features-scroll-container"
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
  onMouseEnter={handleHoverStart}
  onMouseLeave={handleHoverEnd}
>
           
              <div ref={scrollWrapperRef} className="product-features-scroll-wrapper">
                {/* Render items twice for seamless loop */}
                
                {[...productFeatures, ...productFeatures].map((feature, index) => {
                  const IconComponent = feature.icon;
                  return (
                    <div 
                      key={`${feature.name}-${index}`} 
                      className="product-feature-item flex flex-col items-center"
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      onMouseEnter={handleHoverStart}
                      onMouseLeave={handleHoverEnd}
                    >
                      <div className="product-feature-card w-full">
                        {/* Default state: Badge only */}
                        <div className="feature-badge feature-badge-default">
                          <IconComponent className="w-5 h-5" />
                          <span>{feature.name}</span>
                        </div>
                        
                        {/* Expanded state: Full content */}
                        <div className="feature-card-expanded-content">
                          <div className="feature-card-top-row">
                            <p className="feature-description feature-description-inside">{feature.description}</p>
                            <div className="feature-icon-expanded">
                              <IconComponent className="w-8 h-8" />
                            </div>
                          </div>
                          <h3 className="feature-title feature-title-inside">{feature.name}</h3>
                          <div className="feature-meta">{feature.date} • {feature.category}</div>
                          <div className="feature-card-buttons">
                            <button className="feature-card-button feature-card-button-know-more">
                              Know More
                            </button>
                            <button className="feature-card-button feature-card-button-try-now">
                              Try Now
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                      {/* Title and description outside - move inside on hover */}
                      <h3 className="feature-title feature-title-outside">{feature.name}</h3>
                      <p className="feature-description feature-description-outside">{feature.description}</p>
                    </div>
                  );
                })}
              </div>
          </div>
        </section>
        </div>

        {/* Career Stage Section */}
        <section className="career-stage-section w-full py-16 px-6">
          <div className="container mx-auto max-w-7xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                An AI Co-pilot for Every Career Stage
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 animate-pulse"></div>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {/* Students & Freshers Card */}
              <div className="career-stage-card bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 hover:transform hover:-translate-y-2">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                    <GraduationCap className="w-8 h-8 text-purple-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 text-center">Students & Freshers</h3>
                <p className="text-white/80 text-center leading-relaxed">
                  Launch your career with confidence. Get help building your first resume, finding internships, and acing entry-level interviews.
                </p>
              </div>

              {/* Working Professionals Card */}
              <div className="career-stage-card bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:-translate-y-2">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                    <TrendingUp className="w-8 h-8 text-blue-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 text-center">Working Professionals</h3>
                <p className="text-white/80 text-center leading-relaxed">
                  Aiming for a promotion? We'll help you tailor your resume, identify skills for leadership, and strategize your next move.
                </p>
              </div>

              {/* Career Switchers Card */}
              <div className="career-stage-card bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 hover:transform hover:-translate-y-2">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30">
                    <ArrowRightLeft className="w-8 h-8 text-green-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 text-center">Career Switchers</h3>
                <p className="text-white/80 text-center leading-relaxed">
                  Making a bold change? Remiro helps you identify transferable skills, build a compelling narrative, and target the right roles.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ChatLanding;

