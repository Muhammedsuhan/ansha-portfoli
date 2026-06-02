import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import { 
  Sun, Moon, Menu, X, ArrowUpRight, MessageSquare, 
  Search, Users, Layout, Smartphone, CheckSquare, Rocket, 
  ArrowUp, Award, Code, Globe, Terminal, Cpu, Mail, Phone, 
  Linkedin, ExternalLink, Copy, Sparkles, Send, ChevronsLeftRight 
} from 'lucide-react';
import ThreeCanvas from './components/ThreeCanvas';
import Preloader from './components/Preloader';

// Theme Context Definition
const ThemeContext = createContext();

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [loading, setLoading] = useState(true);

  // 1. Initialize Lenis Smooth Scroll
  useEffect(() => {
    if (loading) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutQuart
      smoothWheel: true,
      touchMultiplier: 2,
      infinite: false
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [loading]);

  // 2. Sync Theme properties
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
    if (theme === 'light') {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {/* Loading preloader */}
      <Preloader onComplete={() => setLoading(false)} />

      {!loading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative min-h-screen font-sans selection:bg-[#5B8CFF]/50 transition-colors duration-500 overflow-x-hidden"
        >
          {/* Custom Cursor */}
          <CursorFollower />

          {/* Core Navigation */}
          <Navbar />

          {/* WebGL 3D Scene under Hero */}
          <div className="relative">
            <ThreeCanvas />
            <Hero />
          </div>

          <About />
          <DesignProcess />
          <FeaturedProjects />
          <BeforeAfterSlider />
          <Skills />
          <Experience />
          <Certifications />
          <Testimonials />
          <Contact />
          <Footer />
          
          <AIChatWidget />
          <ToastContainer />
        </motion.div>
      )}
    </ThemeContext.Provider>
  );
}

// ==========================================================================
// 1. High-Performance Spring-based Custom Cursor
// ==========================================================================
function CursorFollower() {
  const mouse = { x: useMotionValue(-100), y: useMotionValue(-100) };
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Smooth springs for lag follow physics
  const springConfig = { stiffness: 220, damping: 28, mass: 0.5 };
  const cursorX = useSpring(mouse.x, springConfig);
  const cursorY = useSpring(mouse.y, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.x.set(e.clientX);
      mouse.y.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      const isInteractive = target.closest('a, button, .project-card, .contact-card, .step-card, .tool-card, .suggestion-tag');
      setIsHovered(!!isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [isVisible]);

  if (!isVisible || typeof window === 'undefined' || window.innerWidth < 768) return null;

  return (
    <>
      {/* Outer spring circle */}
      <motion.div
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%'
        }}
        animate={{
          width: isHovered ? 64 : 36,
          height: isHovered ? 64 : 36,
          backgroundColor: isHovered ? 'rgba(91, 140, 255, 0.08)' : 'transparent',
          borderColor: isHovered ? 'transparent' : '#5B8CFF'
        }}
        transition={{ type: 'tween', ease: 'easeOut', duration: 0.2 }}
        className="fixed top-0 left-0 border border-[#5B8CFF] rounded-full pointer-events-none z-[9999] mix-blend-difference"
      />
      {/* Inner precise dot */}
      <motion.div
        style={{
          x: mouse.x,
          y: mouse.y,
          translateX: '-50%',
          translateY: '-50%'
        }}
        className="fixed top-0 left-0 w-2 h-2 bg-[#5B8CFF] rounded-full pointer-events-none z-[10000]"
      />
    </>
  );
}

// ==========================================================================
// Helper: Text Scramble Animation Hook & Component
// ==========================================================================
function ScrambleText({ text, trigger }) {
  const [displayText, setDisplayText] = useState(text);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789[]@#%&+*";
  
  useEffect(() => {
    if (!trigger) {
      setDisplayText(text);
      return;
    }
    
    let iterations = 0;
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iterations) {
              return text[index];
            }
            return letters[Math.floor(Math.random() * letters.length)];
          })
          .join("")
      );
      
      iterations += 1 / 2.5;
      if (iterations >= text.length) {
        clearInterval(interval);
        setDisplayText(text);
      }
    }, 25);
    
    return () => clearInterval(interval);
  }, [trigger, text]);

  return <span>{displayText}</span>;
}

// ==========================================================================
// Helper: Spring Magnetic Button Physics Wrapper
// ==========================================================================
function MagneticButton({ children, className = "" }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 120, damping: 15 });
  const springY = useSpring(y, { stiffness: 120, damping: 15 });

  const handleMouseMove = (e) => {
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const distanceX = clientX - centerX;
    const distanceY = clientY - centerY;
    
    // Magnetic pull displacement factor
    x.set(distanceX * 0.35);
    y.set(distanceY * 0.35);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

// ==========================================================================
// 2. Navigation Component
// ==========================================================================
function Navbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header className="fixed top-5 left-0 w-full z-[999] px-6">
        <nav className={`max-w-5xl mx-auto flex items-center justify-between py-3.5 px-6 rounded-2xl border glass-nav ${
          scrolled ? 'shadow-2xl bg-black/60 border-[#5B8CFF]/20' : 'border-white/10 dark:border-white/5 bg-black/20'
        }`}>
          {/* Logo */}
          <a href="#home" className="font-heading font-black text-2xl text-[#5B8CFF] tracking-tighter">
            AA
          </a>

          {/* Links */}
          <div className="hidden md:flex items-center gap-8">
            {['Home', 'About', 'Projects', 'Experience', 'Certificates', 'Contact'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`}
                onMouseEnter={() => setHoveredLink(item)}
                onMouseLeave={() => setHoveredLink(null)}
                className="relative text-[11px] font-bold tracking-[0.1em] uppercase text-[#A3A3A3] hover:text-white transition-colors duration-200 py-1"
              >
                <ScrambleText text={item} trigger={hoveredLink === item} />
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#5B8CFF] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme} 
              className="p-2.5 border border-white/10 rounded-xl text-white hover:text-[#5B8CFF] hover:bg-white/5 transition-all duration-200 cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-2.5 border border-white/10 rounded-xl text-white cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-[92px] left-6 right-6 p-6 rounded-2xl glass-card z-[998] md:hidden shadow-2xl bg-black/95"
          >
            <div className="flex flex-col gap-4">
              {['Home', 'About', 'Projects', 'Experience', 'Certificates', 'Contact'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold tracking-wider text-[#A3A3A3] hover:text-white border-b border-white/5 pb-2"
                >
                  {item}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ==========================================================================
// 3. Hero Section Component (Futuristic launch layout)
// ==========================================================================
function Hero() {
  const [btnHover, setBtnHover] = useState(false);

  return (
    <section id="home" className="relative max-w-6xl mx-auto px-6 min-h-screen flex flex-col justify-center pt-[140px] pb-24 z-10 select-none">
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center text-center lg:text-left">
        {/* Left Column: Text Content */}
        <div className="flex flex-col items-center lg:items-start justify-center">
          {/* Editorial badge */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#5B8CFF]/30 rounded-full bg-[#5B8CFF]/5 mb-6"
          >
            <span className="w-1.5 h-1.5 bg-[#5B8CFF] rounded-full shadow-[0_0_10px_#5B8CFF]" />
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#5B8CFF]">Futuristic UX Platform</span>
          </motion.div>

          {/* Main launch titles */}
          <h1 className="font-heading text-[clamp(2.5rem,8.5vw,6rem)] font-black uppercase leading-[0.85] tracking-tighter mb-6">
            <motion.span 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="block text-white"
            >
              ANSHA
            </motion.span>
            <motion.span 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="block text-transparent bg-clip-text bg-gradient-to-r from-[#5B8CFF] via-[#A85BFF] to-[#0ACF83] filter drop-shadow-[0_0_20px_rgba(91,140,255,0.2)]"
            >
              ASHRAF
            </motion.span>
          </h1>

          {/* Narrative Tagline */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-[clamp(0.95rem,2.2vw,1.25rem)] font-light text-white/95 mb-4 tracking-wide uppercase font-heading flex flex-wrap items-center justify-center lg:justify-start gap-3"
          >
            <span>UI/UX Designer</span>
            <span className="w-1.5 h-1.5 bg-[#5B8CFF] rounded-full" />
            <span className="text-[#5B8CFF]">Experience Strategist</span>
          </motion.div>

          {/* Narrative Description */}
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-[var(--text-secondary)] text-[clamp(0.85rem,1.6vw,1rem)] font-light max-w-md mb-8 leading-relaxed text-center lg:text-left"
          >
            Blending Apple-level simplicity with Framer-quality movement. Creating high-end interfaces that bridge functionality and emotion.
          </motion.p>

          {/* Magnetic Cta deck */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start w-full"
          >
            <MagneticButton>
              <a 
                href="#projects" 
                onMouseEnter={() => setBtnHover(true)}
                onMouseLeave={() => setBtnHover(false)}
                className="w-[180px] h-[54px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B8CFF] text-white text-xs font-bold uppercase tracking-wider hover:bg-transparent border border-transparent hover:border-[#5B8CFF] hover:text-[#5B8CFF] shadow-lg shadow-[#5B8CFF]/20 transition-all duration-300 cursor-pointer"
              >
                <ScrambleText text="LAUNCH PORTFOLIO" trigger={btnHover} />
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </MagneticButton>
            <MagneticButton>
              <a href="#contact" className="w-[180px] h-[54px] inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer">
                LET'S TALK
              </a>
            </MagneticButton>
          </motion.div>
        </div>

        {/* Right Column: Floating Profile Showcase */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex justify-center items-center relative"
        >
          {/* Awwwards style interactive floating frame */}
          <motion.div 
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ scale: 1.03 }}
            className="relative w-full max-w-[340px] aspect-[4/5] rounded-3xl overflow-hidden glass-card p-2.5 shadow-2xl group cursor-pointer"
          >
            <div className="w-full h-full rounded-2xl overflow-hidden relative">
              <img 
                src="/Ansha ashraf images/about_profile.jpg" 
                alt="Ansha Ashraf profile" 
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
              
              {/* Floating branding details */}
              <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center text-white z-10">
                <div>
                  <p className="text-xs font-bold tracking-wider font-heading">ANSHA ASHRAF</p>
                  <p className="text-[9px] text-[#5B8CFF] font-medium tracking-widest uppercase">UX DESIGNER</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white">
                  <Sparkles className="w-3.5 h-3.5 text-[#5B8CFF] animate-pulse" />
                </div>
              </div>
            </div>

            {/* Glowing borders */}
            <div className="absolute -inset-0.5 bg-gradient-to-tr from-[#5B8CFF]/20 via-transparent to-[#A85BFF]/20 rounded-3xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ==========================================================================
// 4. About Section Component
// ==========================================================================
function About() {
  const [counts, setCounts] = useState({ exp: 0, proj: 0, grad: 0, user: 0 });
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateNumbers();
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const animateNumbers = () => {
    const duration = 2000;
    const targets = { exp: 6, proj: 6, grad: 2025, user: 100 };
    const start = Date.now();

    const update = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);

      setCounts({
        exp: Math.floor(progress * targets.exp),
        proj: Math.floor(progress * targets.proj),
        grad: Math.floor(targets.grad - (100 - progress * 100)),
        user: Math.floor(progress * targets.user),
      });

      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  return (
    <section id="about" className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Biography</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">About Me</h2>
      </div>

      <div ref={ref} className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-16 items-center">
        {/* Story */}
        <div className="flex flex-col gap-8">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="w-full max-w-[460px] aspect-[4/3] h-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative"
          >
            <img src="/Ansha ashraf images/about_profile.jpg" alt="Ansha Ashraf profile" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </motion.div>
          
          <p className="text-[clamp(1.1rem,2.5vw,1.35rem)] font-medium text-white leading-relaxed">
            Hey, I'm Ansha Ashraf, a B.Tech graduate from the 2025 batch and a passionate UI/UX Designer who loves transforming ideas into intuitive digital experiences.
          </p>
          <div className="text-sm md:text-base text-[var(--text-secondary)] space-y-4">
            <p>
              Over the past several months, I've worked on projects spanning healthcare, e-commerce, travel, transportation, and rental platforms. My focus is always on understanding user behavior and designing experiences that feel natural, engaging, and effortless.
            </p>
            <p className="border-l-2 border-[#5B8CFF] pl-4 italic text-white text-lg font-heading">
              "I believe good design isn't just seen — it's felt."
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          {[
            { key: 'exp', label: 'Months Experience', suffix: '+' },
            { key: 'proj', label: 'Projects Completed', suffix: '' },
            { key: 'grad', label: 'Graduate Year', suffix: '' },
            { key: 'user', label: 'User-Centered Design', suffix: '%' }
          ].map((stat) => (
            <div key={stat.key} className="glass-card p-4 sm:p-6 lg:p-8 text-center hover:glass-card-hover group">
              <span className="font-heading text-[clamp(2rem,5vw,3.75rem)] font-bold text-[#5B8CFF] block mb-2 transition-transform duration-300 group-hover:scale-105">
                {counts[stat.key]}{stat.suffix}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// 5. Design Process Timeline Component
// ==========================================================================
function DesignProcess() {
  const steps = [
    { num: '01', title: 'Discover', desc: 'Understanding client requirements, objectives, user demographics, and defining business goals.', icon: Search },
    { num: '02', title: 'Research', desc: 'Conducting competitor analysis, user interviews, crafting personas, and identifying core pain points.', icon: Users },
    { num: '03', title: 'Wireframe', desc: 'Mapping information architecture, defining user flows, and creating low-fidelity wireframes.', icon: Layout },
    { num: '04', title: 'Prototype', desc: 'Designing high-fidelity screens in Figma, building interactive flows, and establishing UI styles.', icon: Smartphone },
    { num: '05', title: 'Test', desc: 'Conducting usability testing, gathering feedback from real users, and iterating designs.', icon: CheckSquare },
    { num: '06', title: 'Launch', desc: 'Preparing assets, exporting specs, collaborating with developers, and finalizing handover.', icon: Rocket }
  ];

  const [hoverStep, setHoverStep] = useState(null);

  return (
    <section className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="text-center mb-20">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Methodology</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Design Process</h2>
      </div>

      <div className="relative max-w-3xl mx-auto flex flex-col gap-12">
        {/* Line */}
        <div className="absolute left-[19px] md:left-[29px] top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#5B8CFF] via-[#A85BFF] to-[#5B8CFF]/5 z-10" />

        {steps.map((step) => {
          const IconComponent = step.icon;
          return (
            <div 
              key={step.num} 
              className="relative flex gap-4 md:gap-8 z-20 group"
              onMouseEnter={() => setHoverStep(step.num)}
              onMouseLeave={() => setHoverStep(null)}
            >
              {/* Bullet */}
              <div className="w-10 h-10 md:w-[60px] md:h-[60px] rounded-full border border-white/10 bg-[#0A0A0A] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:border-[#5B8CFF] shadow-sm">
                <motion.div 
                  animate={{
                    scale: hoverStep === step.num ? 1.4 : 1,
                    backgroundColor: hoverStep === step.num ? '#5B8CFF' : '#A3A3A3'
                  }}
                  className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full" 
                />
              </div>
              {/* Card */}
              <div className="glass-card p-5 md:p-8 flex-grow group-hover:glass-card-hover group-hover:border-[#5B8CFF]/20 relative overflow-hidden">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-heading text-xl md:text-2xl font-bold opacity-30 text-white group-hover:opacity-70 transition-opacity">
                    {step.num}
                  </span>
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#5B8CFF]/10 text-[#5B8CFF] flex items-center justify-center group-hover:bg-[#5B8CFF] group-hover:text-white transition-all duration-300">
                    <IconComponent className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2">
                  <ScrambleText text={step.title} trigger={hoverStep === step.num} />
                </h3>
                <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
                
                {/* Background soft glow on hover */}
                <div className="absolute -right-20 -bottom-20 w-40 h-40 bg-[#5B8CFF]/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================================================
// 6. Featured Projects Showcase Component
// ==========================================================================
function FeaturedProjects() {
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = [
    { id: 'home-heal', title: 'Home Heal', cat: 'Online Hospital Consulting App', desc: 'A healthcare platform offering direct doctor consultations, appointment booking, and wellness logging.', cover: caseStudiesData['home-heal'].cover, tags: ['Figma', 'UX Research', 'Mobile UI'] },
    { id: 'rentify', title: 'Rentify', cat: 'Furniture Rental Application', desc: 'A flexible subscription e-commerce application allowing users to rent high-quality furniture on-demand.', cover: caseStudiesData['rentify'].cover, tags: ['Figma', 'Responsive UI', 'Prototyping'] },
    { id: 'quikgo', title: 'QuikGo', cat: 'Ride Booking & Courier App', desc: 'A double-sided service platform that simplifies instant ride booking, logistics tracking, and door courier dispatch.', cover: caseStudiesData['quikgo'].cover, tags: ['Figma', 'User Journeys', 'iOS / Android'] },
    { id: 'format', title: 'Format', cat: 'Furniture E-Commerce Website', desc: 'A modern, minimalist catalog website offering high-end interior assets with intuitive spacing.', cover: caseStudiesData['format'].cover, tags: ['Figma', 'Web Design', 'Design System'] },
    { id: 'jersey-wala', title: 'Jersey Wala', cat: 'Sports Jersey E-Commerce Store', desc: 'An interactive web store for apparel customization, team rosters coordination, and custom printing.', cover: caseStudiesData['jersey-wala'].cover, tags: ['Figma', 'Photoshop', 'E-Commerce'] },
    { id: 'letz-charter', title: 'Let\'z Charter', cat: 'Island Tour Booking Platform', desc: 'A premium luxury booking portal for private charter flights, speedboats, and curated tour scheduling.', cover: caseStudiesData['letz-charter'].cover, tags: ['Figma', 'Illustrator', 'Travel Tech'] }
  ];

  return (
    <section id="projects" className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Portfolio</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Featured Projects</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {projects.map((project, idx) => (
          <motion.div 
            key={project.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: idx * 0.1 }}
            onClick={() => setSelectedProject(project.id)}
            // Perspective transform on hover (Tesla / Porsche luxury interface card behavior)
            whileHover={{ 
              scale: 1.02, 
              rotateX: 4, 
              rotateY: -5,
              skewY: 0.5,
              transition: { duration: 0.3 }
            }}
            className="group glass-card overflow-hidden flex flex-col h-full cursor-pointer hover:glass-card-hover [transform-style:preserve-3d] perspective-1000 shadow-xl"
          >
            {/* Image container */}
            <div className="relative w-full h-[250px] md:h-[320px] overflow-hidden bg-black/30">
              <img 
                src={project.cover} 
                alt={project.title} 
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105" 
              />
              {/* Luxury dark glass blur slide overlay */}
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-md">
                <span className="inline-flex items-center gap-2 py-3 px-6 bg-[#5B8CFF] text-white text-xs font-bold uppercase tracking-wider rounded-xl translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  Launch Case Study <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
            {/* Details */}
            <div className="p-8 flex-grow flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5B8CFF] block mb-2">
                {project.cat}
              </span>
              <h3 className="font-heading text-2xl md:text-3xl font-bold mb-4">{project.title}</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] mb-6 flex-grow leading-relaxed">{project.desc}</p>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-2xs font-semibold py-1.5 px-3 bg-[#5B8CFF]/10 text-[#5B8CFF] rounded-md">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Fullscreen Case Study Overlay */}
      <AnimatePresence>
        {selectedProject && (
          <CaseStudyModal 
            projectId={selectedProject} 
            onClose={() => setSelectedProject(null)} 
          />
        )}
      </AnimatePresence>
    </section>
  );
}

// ==========================================================================
// 6b. Case Study Modal Overlay Component
// ==========================================================================
function CaseStudyModal({ projectId, onClose }) {
  const project = caseStudiesData[projectId];
  
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  if (!project) return null;

  const isMobileApp = project.platform.toLowerCase().includes('mobile') || project.platform.toLowerCase().includes('app');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] flex justify-end bg-black/60 backdrop-blur-md"
    >
      {/* Backdrop Area */}
      <div className="absolute inset-0 cursor-zoom-out" onClick={onClose} />
      
      {/* Drawer Body Panel */}
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="relative w-full md:max-w-[70vw] lg:max-w-[60vw] xl:max-w-[50vw] h-full bg-[#0A0A0A] border-l border-white/10 overflow-y-auto z-10 shadow-2xl flex flex-col"
        data-lenis-prevent
      >
        {/* Floating Close Button */}
        <button 
          onClick={onClose}
          className="fixed top-6 right-6 p-3 rounded-full bg-black/60 hover:bg-[#5B8CFF] text-white border border-white/10 hover:border-transparent transition-all duration-300 z-[1010] shadow-lg rotate-0 hover:rotate-90 cursor-pointer"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Dynamic content rendering */}
        <div className="relative w-full h-[45vh] md:h-[55vh] overflow-hidden bg-black/50">
          <img src={project.cover} alt={project.title} className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] to-transparent" />
          <div className="absolute bottom-8 left-8 max-w-5xl w-full px-6 mx-auto">
            <h2 className="font-heading text-5xl md:text-7xl font-bold text-white mb-2">{project.title}</h2>
            <span className="text-xs md:text-sm text-[#5B8CFF] uppercase font-bold tracking-[0.2em]">{project.category}</span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-16 flex flex-col gap-16">
          {/* Metadata Grid */}
          <div className="glass-card p-8 grid grid-cols-2 md:grid-cols-4 gap-8 shadow-xl">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#5B8CFF] block mb-1">Year</span>
              <span className="text-sm text-white font-medium">{project.year}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#5B8CFF] block mb-1">Industry</span>
              <span className="text-sm text-white font-medium">{project.industry}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#5B8CFF] block mb-1">Services</span>
              <span className="text-sm text-white font-medium">{project.services}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#5B8CFF] block mb-1">Platform</span>
              <span className="text-sm text-white font-medium">{project.platform}</span>
            </div>
          </div>

          {/* Section 1: Overview & Problem */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-b border-white/5 pb-12">
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-4">Project Overview</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.overview}</p>
            </div>
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-4">Problem Statement</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.problem}</p>
            </div>
          </div>

          {/* Section 2: Research & Personas */}
          <div className="border-b border-white/5 pb-12 flex flex-col gap-6">
            <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold">User Research & Personas</h3>
            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.research}</p>
              <div className="glass-card p-6 border-l-2 border-[#5B8CFF] bg-white/2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#5B8CFF] text-white flex items-center justify-center font-bold font-heading text-sm">
                    {project.personaName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{project.personaName}</h4>
                    <span className="text-[10px] text-[var(--text-secondary)]">{project.personaRole}</span>
                  </div>
                </div>
                <p className="text-3xs md:text-2xs text-[var(--text-secondary)] leading-relaxed">
                  <strong>Core Friction:</strong> {project.personaPain}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: User Journey Flow */}
          <div className="border-b border-white/5 pb-12 flex flex-col gap-5">
            <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold">Core User Journey Flow</h3>
            <div className="flex flex-col gap-4">
              {project.flow.map((step, idx) => (
                <div key={idx} className="flex items-center gap-5 glass-card p-5 hover:border-[#5B8CFF]/20">
                  <div className="w-9 h-9 rounded-full bg-[#5B8CFF]/15 text-[#5B8CFF] flex items-center justify-center text-xs font-bold font-heading shrink-0">
                    {idx + 1}
                  </div>
                  <span className="text-xs md:text-sm text-white font-medium">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Wireframes Layout */}
          <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.2fr] gap-10 items-center border-b border-white/5 pb-12">
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-4">Layout & Wireframes</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.wireframeText}</p>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 max-h-[340px] shadow-2xl">
              <img src={project.wireframeImg} alt="Wireframe Screen" className="w-full h-full object-cover object-top" />
            </div>
          </div>

          {/* Section 5: High Fidelity Showcase */}
          <div className="border-b border-white/5 pb-12 flex flex-col gap-8">
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-3">High Fidelity Screens</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.highFidelityText}</p>
            </div>

            {/* Layout Mockup Frames */}
            <div className="flex justify-center p-10 rounded-2xl bg-white/2 border border-white/5 shadow-inner">
              {isMobileApp ? (
                <div className="mockup-iphone">
                  <div className="mockup-iphone-notch" />
                  <div className="w-full h-full">
                    <img src={project.cover} alt="Mobile Mockup Screen" className="w-full h-full object-cover" />
                  </div>
                </div>
              ) : (
                <div className="mockup-laptop">
                  <div className="mockup-laptop-screen">
                    <img src={project.cover} alt="Laptop Mockup Screen" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="mockup-laptop-keyboard">
                    <div className="mockup-laptop-keyboard-indent" />
                  </div>
                </div>
              )}
            </div>

            {/* Masonry Screen grid */}
            <div className="flex flex-col gap-6">
              <h4 className="text-base font-bold">UI Screen Showcase</h4>
              <div className="cs-masonry">
                {project.images.map((imgSrc, i) => (
                  <div key={i} className="break-inside-avoid mb-6 rounded-2xl overflow-hidden border border-white/10 bg-black/10 shadow-lg">
                    <img src={imgSrc} alt={`UI Screen ${i}`} className="w-full h-auto object-cover block" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 6: Results & Learnings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-b border-white/5 pb-12">
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-4">Project Results</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.results}</p>
            </div>
            <div>
              <h3 className="font-heading text-2xl text-[#5B8CFF] font-semibold mb-4">Lessons Learned</h3>
              <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">{project.lessons}</p>
            </div>
          </div>

          {/* Interactive Prototype Link */}
          <div className="text-center py-6">
            <div className="glass-card p-10 flex flex-col items-center max-w-md mx-auto shadow-2xl">
              <Sparkles className="w-12 h-12 text-[#5B8CFF] mb-4" />
              <h4 className="font-heading text-xl font-bold mb-2">Interactive Prototype</h4>
              <p className="text-xs text-[var(--text-secondary)] mb-6">Test the live click-through UX flow layout directly within the Figma system.</p>
              <a href="https://www.figma.com" target="_blank" rel="noopener noreferrer" className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 bg-[#5B8CFF] hover:bg-[#5B8CFF]/85 text-white rounded-xl font-medium transition-colors duration-200">
                Launch Figma Prototype <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ==========================================================================
// 7. Before / After Comparison Slider Component
// ==========================================================================
function BeforeAfterSlider() {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPos(percentage);
  };

  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const onTouchMove = (e) => {
    if (!isDragging.current) return;
    handleMove(e.touches[0].clientX);
  };

  return (
    <section className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Process Showcase</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Wireframe to High Fidelity</h2>
      </div>

      <div 
        ref={containerRef}
        onMouseMove={onMouseMove}
        onTouchMove={onTouchMove}
        onMouseDown={() => { isDragging.current = true; }}
        onTouchStart={() => { isDragging.current = true; }}
        onMouseUp={() => { isDragging.current = false; }}
        onTouchEnd={() => { isDragging.current = false; }}
        onMouseLeave={() => { isDragging.current = false; }}
        style={{ containerType: 'inline-size' }}
        className="relative w-full max-w-[840px] h-[320px] md:h-[480px] mx-auto overflow-hidden rounded-2xl border border-white/10 shadow-2xl cursor-ew-resize select-none"
      >
        {/* Before: Wireframe */}
        <div className="absolute inset-0">
          <img src="/format web application images/photo_2026-06-02_11-03-37.jpg" alt="Wireframe setup" className="w-full h-full object-cover object-top" />
          <div className="absolute bottom-6 left-6 py-2 px-4 rounded-xl bg-black/60 border border-white/10 text-3xs font-semibold text-white uppercase tracking-wider">Wireframe Setup</div>
        </div>

        {/* After: High Fidelity */}
        <div 
          style={{ width: `${sliderPos}%` }} 
          className="absolute inset-0 border-r border-transparent overflow-hidden"
        >
          <div className="absolute inset-0 h-full" style={{ width: '100cqw' }}>
            <img src="/format web application images/photo_2026-06-02_11-08-41.jpg" alt="Hi-Fi visual design" className="w-full h-full object-cover object-top" />
          </div>
          <div className="absolute bottom-6 right-6 py-2 px-4 rounded-xl bg-black/60 border border-white/10 text-3xs font-semibold text-white uppercase tracking-wider whitespace-nowrap">High Fidelity UI</div>
        </div>

        {/* Drag Handle */}
        <div 
          style={{ left: `${sliderPos}%` }}
          className="absolute top-0 bottom-0 w-[2px] bg-[#5B8CFF] -translate-x-1/2 flex items-center justify-center z-10"
        >
          <div className="w-11 h-11 rounded-full bg-[#5B8CFF] border-4 border-[#0A0A0A] flex items-center justify-center text-white shadow-2xl">
            <ChevronsLeftRight className="w-4 h-4" />
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-[var(--text-secondary)] mt-6">Drag the slider horizontally to view the transformation from wireframe structure to finished UI interface.</p>
    </section>
  );
}

// ==========================================================================
// 8. Skills Section Component
// ==========================================================================
function Skills() {
  const specialties = [
    'UI Design', 'UX Design', 'Wireframing', 'Prototyping', 
    'User Research', 'Design Systems', 'Responsive Design', 
    'Mobile App Design', 'Website Design'
  ];

  const toolIcons = {
    figma: <svg viewBox="0 0 38 57" width="16" height="24"><path d="M19 0a19 19 0 00-9.5 35.4V47.5a9.5 9.5 0 0019 0V35.4A19 19 0 0019 0z" fill="#F24E1E"/><path d="M9.5 19a9.5 9.5 0 000 19H19V19H9.5z" fill="#A259FF"/><path d="M9.5 0A9.5 9.5 0 000 9.5 9.5 9.5 0 009.5 19H19V0H9.5z" fill="#F24E1E"/><path d="M28.5 0H19v19h9.5A9.5 9.5 0 0038 9.5 9.5 9.5 0 0028.5 0z" fill="#FF7262"/><path d="M0 28.5A9.5 9.5 0 009.5 38H19V19H9.5A9.5 9.5 0 000 28.5z" fill="#1ABC9C"/><path d="M9.5 38a9.5 9.5 0 00-9.5 9.5A9.5 9.5 0 009.5 57 9.5 9.5 0 0019 47.5V38H9.5z" fill="#0ACF83"/></svg>,
    xd: <svg viewBox="0 0 512 512" width="22" height="22"><rect width="512" height="512" rx="64" fill="#2E001F"/><path d="M196.2 368.5h-45.9L222.1 190h48.3l70.7 178.5H295l-19.3-51.5H215.1l-18.9 51.5zm27.4-89.9h60.4l-29.8-80.6-30.6 80.6zm154.5 91.2c-29 0-49.8-10.9-62.4-32.6v29.9H271v-237h44.7v93.2c12.6-21.8 33.4-32.6 62.4-32.6 44.8 0 77.2 35.7 77.2 88.3 0 52.5-32.4 88.2-77.2 88.2zm-12.2-140.2c-26.6 0-45.5 20.6-45.5 52s18.9 52 45.5 52 45.5-20.6 45.5-52-18.9-52-45.5-52z" fill="#FF61F6"/></svg>,
    ps: <svg viewBox="0 0 512 512" width="22" height="22"><rect width="512" height="512" rx="64" fill="#001E36"/><path d="M112.5 190.5h69.1c32.7 0 56.4 16.4 56.4 49.3 0 35-26 49.3-59.5 49.3h-34v79.4h-32V190.5zm32 30v39.1h32c16 0 25.8-7 25.8-19.6 0-12.8-9.8-19.5-25.8-19.5h-32zm139.1 106.8c11.9 8.5 27.2 13.1 42.9 13.1 23.3 0 34.6-9.8 34.6-23.7 0-16-16.1-20.7-39.2-27.2-29.3-8.2-52.1-20.4-52.1-50.6 0-28.7 23.6-50.3 58-50.3 19.3 0 33.4 4.3 43.5 10.3l-9.8 25.5c-9.1-5.2-22-8.5-34.3-8.5-20.4 0-29.3 9.4-29.3 20.4 0 14.3 15.2 18.3 39.8 25.2 31.3 8.8 51.5 22.8 51.5 51.8 0 30.7-23.4 53.5-62.6 53.5-22.3 0-39.5-6.1-50.4-13.7l8.1-25.7z" fill="#31A8FF"/></svg>,
    ai: <svg viewBox="0 0 512 512" width="22" height="22"><rect width="512" height="512" rx="64" fill="#261300"/><path d="M196.2 368.5h-45.9L222.1 190h48.3l70.7 178.5H295l-19.3-51.5H215.1l-18.9 51.5zm27.4-89.9h60.4l-29.8-80.6-30.6 80.6zm132.3 91.2c-15.8 0-27.5-12.2-27.5-27.2 0-15.2 11.9-27.5 27.5-27.5s27.5 12.2 27.5 27.5c0 15-11.9 27.2-27.5 27.2zm0-85.9c-15.8 0-27.5-12.2-27.5-27.2 0-15.2 11.9-27.5 27.5-27.5s27.5 12.2 27.5 27.5c0 15-11.9 27.2-27.5 27.2z" fill="#FFA500"/></svg>,
    framer: <svg viewBox="0 0 320 512" width="16" height="24"><path d="M0 256h160L0 416v96l320-320H160L320 32V0H0l160 160H0z" fill="currentColor"/></svg>,
    figjam: <svg viewBox="0 0 512 512" width="22" height="22"><rect width="512" height="512" rx="64" fill="#000000"/><path d="M256 100c-86.2 0-156 69.8-156 156s69.8 156 156 156 156-69.8 156-156-69.8-156-156-156zm-50 176c-11 0-20-9-20-20s9-20 20-20 20 9 20 20-9 20-20 20zm50 50c-11 0-20-9-20-20s9-20 20-20 20 9 20 20-9 20-20 20zm0-100c-11 0-20-9-20-20s9-20 20-20 20 9 20 20-9 20-20 20zm50 50c-11 0-20-9-20-20s9-20 20-20 20 9 20 20-9 20-20 20z" fill="#C23FFF"/></svg>
  };

  const software = [
    { id: 'figma', label: 'Figma', svg: toolIcons.figma, color: 'hover:text-[#F24E1E]' },
    { id: 'xd', label: 'Adobe XD', svg: toolIcons.xd, color: 'hover:text-[#FF61F6]' },
    { id: 'ps', label: 'Photoshop', svg: toolIcons.ps, color: 'hover:text-[#31A8FF]' },
    { id: 'ai', label: 'Illustrator', svg: toolIcons.ai, color: 'hover:text-[#FFA500]' },
    { id: 'framer', label: 'Framer', svg: toolIcons.framer, color: 'hover:text-[#A85BFF]' },
    { id: 'figjam', label: 'FigJam', svg: toolIcons.figjam, color: 'hover:text-[#C23FFF]' }
  ];

  const [hoveredBadge, setHoveredBadge] = useState(null);

  return (
    <section className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Expertise</span>
        <h2 className="text-4xl md:text-6xl font-heading font-bold uppercase tracking-tighter">Skills & Tools</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Specialties */}
        <div>
          <h3 className="font-heading text-xl font-bold mb-8 border-b border-[#5B8CFF]/30 pb-3 inline-block">Design Specialties</h3>
          <div className="flex flex-wrap gap-4">
            {specialties.map((item) => (
              <div 
                key={item} 
                onMouseEnter={() => setHoveredBadge(item)}
                onMouseLeave={() => setHoveredBadge(null)}
                className="glass-card py-3.5 px-6 text-sm font-semibold hover:bg-[#5B8CFF] hover:text-white hover:border-transparent transition-all duration-300"
              >
                <ScrambleText text={item} trigger={hoveredBadge === item} />
              </div>
            ))}
          </div>
        </div>

        {/* Stack */}
        <div>
          <h3 className="font-heading text-xl font-bold mb-8 border-b border-[#5B8CFF]/30 pb-3 inline-block">Software Stack</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {software.map((tool) => (
              <div key={tool.id} className={`glass-card p-6 flex flex-col items-center gap-4 text-center group ${tool.color} hover:glass-card-hover`}>
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-[var(--text-secondary)] group-hover:bg-[#5B8CFF]/15 group-hover:scale-105 transition-all duration-300">
                  {tool.svg}
                </div>
                <span className="text-xs font-bold text-[var(--text-secondary)] group-hover:text-inherit uppercase tracking-wider">{tool.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// 9. Experience Timeline Component
// ==========================================================================
function Experience() {
  return (
    <section id="experience" className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Career Path</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Work Experience</h2>
      </div>

      <div className="relative max-w-4xl mx-auto border-l-2 border-[#5B8CFF]/30 pl-6 md:pl-8 py-4">
        <div className="relative glass-card p-5 sm:p-8 md:p-10 group hover:glass-card-hover">
          {/* Glowing dot on timelines */}
          <div className="absolute top-10 -left-[33px] md:-left-[41px] w-4 h-4 rounded-full bg-[#5B8CFF] border-4 border-[#0A0A0A] shadow-[0_0_10px_#5B8CFF] group-hover:scale-125 transition-transform duration-300" />
          
          <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-8">
            <div>
              <span className="text-xs font-bold text-[#5B8CFF] tracking-[0.1em] uppercase block mb-2">Dec 2025 - Present</span>
              <h3 className="font-heading text-2xl font-bold mb-1">Lektech Consultancies Pvt Ltd</h3>
              <span className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">UI/UX Designer &bull; 6+ Months</span>
            </div>
            <div className="text-xs md:text-sm text-[var(--text-secondary)] flex flex-col gap-4">
              <p className="text-white font-medium text-base">Designing digital layouts, user flows, and leading the design system alignment across interactive business applications.</p>
              <ul className="list-disc pl-5 space-y-2 leading-relaxed">
                <li>Structured complex administrative dashboards, reducing steps by 25%.</li>
                <li>Worked in sync with engineering squads to ensure high-fidelity UI implementation.</li>
                <li>Facilitated usability analysis validation and wireframe sketching.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// 10. Certifications Component
// ==========================================================================
function Certifications() {
  const items = [
    { title: 'UI/UX Design Certification', issuer: 'Techmindz Institution', icon: Award },
    { title: 'Python Full Stack Internship', issuer: 'INMAAES Infotech Pvt Ltd', icon: Code },
    { title: 'NASA International Space Apps Challenge', issuer: 'Active Participant', icon: Globe },
    { title: 'IEDC Bootcamp', issuer: 'Participant', icon: Terminal },
    { title: 'XYBEREX Tech Fest', issuer: 'Active Participant', icon: Cpu }
  ];

  return (
    <section id="certificates" className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Credentials</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Certifications</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div key={idx} className="glass-card p-6 flex items-center gap-5 hover:glass-card-hover hover:border-[#5B8CFF]/20">
              <div className="w-12 h-12 bg-[#5B8CFF]/10 text-[#5B8CFF] rounded-xl flex items-center justify-center shrink-0">
                <IconComponent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-1">{item.title}</h3>
                <span className="text-3xs text-[var(--text-secondary)] uppercase tracking-wider">{item.issuer}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================================================
// 11. Testimonials Placeholder Component
// ==========================================================================
function Testimonials() {
  return (
    <section className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Reviews</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Client Testimonials</h2>
      </div>

      <div className="flex justify-center">
        <div className="glass-card border-dashed p-10 md:p-14 text-center max-w-xl relative">
          <span className="absolute top-4 right-4 text-3xs font-bold bg-[#5B8CFF]/10 text-[#5B8CFF] py-1.5 px-3 rounded-full uppercase tracking-wider">Coming Soon</span>
          <p className="text-sm md:text-base italic text-[var(--text-secondary)] mb-8 leading-relaxed">
            "Collaboration feedback from product teams and clients at Lektech Consultancies will appear here shortly."
          </p>
          <div className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#5B8CFF] text-white flex items-center justify-center font-bold text-xs font-heading">
              AA
            </div>
            <div className="text-left">
              <span className="text-xs font-bold block text-white">Future Partner</span>
              <span className="text-3xs text-[var(--text-secondary)] uppercase tracking-wider">Product Executive</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// 12. Contact Section Component
// ==========================================================================
function Contact() {
  const triggerCopy = (val) => {
    navigator.clipboard.writeText(val).then(() => {
      const toast = document.getElementById('toast-notification');
      if (toast) {
        toast.textContent = `Copied: ${val}`;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
      }
    });
  };

  return (
    <section id="contact" className="border-t border-white/10 py-28 max-w-6xl mx-auto px-6">
      <div className="text-center mb-20">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#5B8CFF] block mb-2">Get in Touch</span>
        <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-heading font-bold uppercase tracking-tighter">Let's Create</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Email */}
        <div onClick={() => triggerCopy('anshaashrafk456@gmail.com')} className="glass-card p-5 md:p-8 flex flex-col items-center gap-5 text-center cursor-pointer hover:glass-card-hover group">
          <div className="w-14 h-14 bg-[#5B8CFF]/15 text-[#5B8CFF] rounded-full flex items-center justify-center group-hover:bg-[#5B8CFF] group-hover:text-white transition-colors duration-300">
            <Mail className="w-5 h-5" />
          </div>
          <span className="text-2xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Email Me</span>
          <span className="text-xs md:text-sm text-white font-semibold break-all">anshaashrafk456@gmail.com</span>
          <button className="p-2.5 bg-white/5 hover:bg-[#5B8CFF]/20 text-[var(--text-secondary)] hover:text-[#5B8CFF] rounded-lg transition-colors duration-200 cursor-pointer">
            <Copy className="w-4 h-4" />
          </button>
        </div>

        {/* Call */}
        <div onClick={() => triggerCopy('9895563595')} className="glass-card p-5 md:p-8 flex flex-col items-center gap-5 text-center cursor-pointer hover:glass-card-hover group">
          <div className="w-14 h-14 bg-[#5B8CFF]/15 text-[#5B8CFF] rounded-full flex items-center justify-center group-hover:bg-[#5B8CFF] group-hover:text-white transition-colors duration-300">
            <Phone className="w-5 h-5" />
          </div>
          <span className="text-2xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Call Me</span>
          <span className="text-xs md:text-sm text-white font-semibold">+91 9895563595</span>
          <button className="p-2.5 bg-white/5 hover:bg-[#5B8CFF]/20 text-[var(--text-secondary)] hover:text-[#5B8CFF] rounded-lg transition-colors duration-200 cursor-pointer">
            <Copy className="w-4 h-4" />
          </button>
        </div>

        {/* LinkedIn */}
        <a href="https://www.linkedin.com/in/ansha-ashraf-b4896722a" target="_blank" rel="noopener noreferrer" className="glass-card p-5 md:p-8 flex flex-col items-center gap-5 text-center hover:glass-card-hover group">
          <div className="w-14 h-14 bg-[#5B8CFF]/15 text-[#5B8CFF] rounded-full flex items-center justify-center group-hover:bg-[#5B8CFF] group-hover:text-white transition-colors duration-300">
            <Linkedin className="w-5 h-5" />
          </div>
          <span className="text-2xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">LinkedIn</span>
          <span className="text-xs md:text-sm text-white font-semibold">Connect on LinkedIn</span>
          <div className="p-2 text-[var(--text-secondary)] group-hover:text-[#5B8CFF]">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </a>

        {/* Behance */}
        <a href="https://www.behance.net/anshaashrafk/editor" target="_blank" rel="noopener noreferrer" className="glass-card p-5 md:p-8 flex flex-col items-center gap-5 text-center hover:glass-card-hover group">
          <div className="w-14 h-14 bg-[#5B8CFF]/15 text-[#5B8CFF] rounded-full flex items-center justify-center group-hover:bg-[#5B8CFF] group-hover:text-white transition-colors duration-300">
            <ExternalLink className="w-5 h-5" />
          </div>
          <span className="text-2xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Behance</span>
          <span className="text-xs md:text-sm text-white font-semibold">View Design Profile</span>
          <div className="p-2 text-[var(--text-secondary)] group-hover:text-[#5B8CFF]">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </a>
      </div>
    </section>
  );
}

// ==========================================================================
// 13. Footer Component
// ==========================================================================
function Footer() {
  const handleScrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="border-t border-white/10 py-16 bg-black/40 relative">
      <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
        {/* Details */}
        <div>
          <a href="#home" className="font-heading font-black text-4xl text-[#5B8CFF] block mb-3">AA</a>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm leading-relaxed">
            Ansha Ashraf &mdash; UI/UX Designer crafting interfaces with empathy, functionality, and pixel perfection.
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-5">
          <div className="flex gap-4">
            <a href="https://www.linkedin.com/in/ansha-ashraf-b4896722a" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/5 hover:bg-[#5B8CFF] text-[var(--text-secondary)] hover:text-white border border-white/10 rounded-full flex items-center justify-center transition-colors cursor-pointer">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="https://www.behance.net/anshaashrafk/editor" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/5 hover:bg-[#5B8CFF] text-[var(--text-secondary)] hover:text-white border border-white/10 rounded-full flex items-center justify-center transition-colors cursor-pointer">
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <span className="text-3xs text-[var(--text-secondary)]">&copy; 2026 Ansha Ashraf. All rights reserved.</span>
        </div>
      </div>
      <button 
        onClick={handleScrollTop}
        className="fixed bottom-6 right-24 w-12 h-12 bg-white/5 hover:bg-[#5B8CFF] hover:text-white text-white border border-white/10 hover:border-transparent rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 z-50 shadow-md"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </footer>
  );
}

// ==========================================================================
// 14. AI Assistant Styled as a Glowing Glass Orb
// ==========================================================================
function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [chatLog, setChatLog] = useState([
    { text: "Hello! I'm Ansha's AI Assistant. Ask me about her projects, experience, skills, or contact details!", isBot: true }
  ]);
  const [typing, setTyping] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const msgEndRef = useRef(null);

  useEffect(() => {
    if (msgEndRef.current) {
      msgEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog, typing]);

  const botReplies = {
    ansha: "Ansha Ashraf is a passionate UI/UX Designer and B.Tech graduate from the 2025 batch. Over the past several months, she has designed digital experiences across e-commerce, healthcare, logistics, and rental platforms. She focuses on user-centric layouts that are aesthetic, intuitive, and accessible.",
    skills: "Ansha's specialties include UI Design, UX Design, Wireframing, High Fidelity Prototyping, User Journeys, Design Systems, and Usability Testing. Her software stack consists of Figma, Adobe XD, Photoshop, Illustrator, Framer, and FigJam.",
    experience: "Ansha is currently a UI/UX Designer at Lektech Consultancies Pvt Ltd (6+ months experience), where she structures user interfaces, builds reusable design systems, and collaborates with developers to deploy web projects.",
    projects: "Ansha has completed 6 major projects:\n1. Home Heal (Online Doctor Consultation App)\n2. Rentify (Furniture Subscription App)\n3. QuikGo (Commute & Courier Booking App)\n4. Format (Luxury Furniture Web Store)\n5. Jersey Wala (Sports E-Commerce Store)\n6. Let'z Charter (Luxury Island Charter Portal)\nClick on any project card to view the case studies!",
    contact: "You can reach Ansha directly via:\n• Email: anshaashrafk456@gmail.com\n• Phone: +91 9895563595\n• LinkedIn: linkedin.com/in/ansha-ashraf-b4896722a\nFeel free to copy her details directly from the Contact section!"
  };

  const handleQuery = (text) => {
    if (!text.trim()) return;
    setChatLog(prev => [...prev, { text, isBot: false }]);
    setInputVal('');
    setTyping(true);

    setTimeout(() => {
      setTyping(false);
      const query = text.toLowerCase();
      let replyText = "I'm not sure about that. Try asking about 'Ansha', 'skills', 'experience', 'projects', or 'contact'! Or choose one of the quick suggestions.";

      if (query.includes('ansha') || query.includes('who') || query.includes('about') || query.includes('bio')) {
        replyText = botReplies.ansha;
      } else if (query.includes('skill') || query.includes('tool') || query.includes('figma') || query.includes('software')) {
        replyText = botReplies.skills;
      } else if (query.includes('experience') || query.includes('job') || query.includes('work') || query.includes('career') || query.includes('lektech')) {
        replyText = botReplies.experience;
      } else if (query.includes('project') || query.includes('completed') || query.includes('case study') || query.includes('design')) {
        replyText = botReplies.projects;
      } else if (query.includes('contact') || query.includes('email') || query.includes('phone') || query.includes('linkedin') || query.includes('hire') || query.includes('talk')) {
        replyText = botReplies.contact;
      }

      setChatLog(prev => [...prev, { text: replyText, isBot: true }]);
    }, 1200);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999]">
      {/* Floating Glowing Orb Button */}
      <button 
        onClick={() => setIsOpen(prev => !prev)}
        className="w-14 h-14 bg-gradient-to-tr from-[#5B8CFF] to-[#A85BFF] text-white rounded-full flex items-center justify-center shadow-2xl relative cursor-pointer hover:scale-105 transition-all"
        aria-label="Open AI chat assistant"
      >
        <Sparkles className="w-5 h-5 z-10 animate-pulse" />
        <div className="absolute inset-0 bg-[#5B8CFF]/40 rounded-full blur-md animate-ping pointer-events-none" />
      </button>

      {/* Chat window panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="absolute bottom-16 right-0 w-[calc(100vw-48px)] sm:w-[360px] h-[480px] rounded-2xl glass-card flex flex-col shadow-2xl border border-[#5B8CFF]/20 overflow-hidden bg-black/90"
          >
            {/* Header (glowing Siri style) */}
            <div className="p-4 bg-gradient-to-r from-[#5B8CFF]/15 to-[#A85BFF]/15 border-b border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5B8CFF] to-[#A85BFF] text-white flex items-center justify-center shadow-lg relative">
                <Sparkles className="w-3.5 h-3.5 z-10" />
                <div className="absolute inset-0 bg-[#5B8CFF]/30 rounded-full blur-sm animate-pulse" />
              </div>
              <div className="flex-grow text-left">
                <h4 className="text-sm font-semibold text-white">Ansha's Design Assistant</h4>
                <div className="flex items-center gap-2">
                  {/* Siri voice waves */}
                  <span className="w-1.5 h-3 bg-[#5B8CFF] rounded-full inline-block animate-pulse [animation-duration:0.6s]" />
                  <span className="w-1.5 h-4 bg-[#A85BFF] rounded-full inline-block animate-pulse [animation-duration:0.8s]" />
                  <span className="w-1.5 h-2 bg-[#0ACF83] rounded-full inline-block animate-pulse [animation-duration:0.5s]" />
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-[#A3A3A3] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4 text-xs md:text-sm">
              {chatLog.map((msg, i) => (
                <div key={i} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                  <div className={`p-3 max-w-[80%] rounded-2xl ${
                    msg.isBot 
                      ? 'bg-white/5 text-white border border-white/5 rounded-bl-sm' 
                      : 'bg-[#5B8CFF] text-white rounded-br-sm shadow-md'
                  }`}>
                    {msg.text.split('\n').map((line, k) => (
                      <span key={k} className="block">{line}</span>
                    ))}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-2xl rounded-bl-sm flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-[#A3A3A3] rounded-full typing-dot-animate" />
                    <span className="w-1.5 h-1.5 bg-[#A3A3A3] rounded-full typing-dot-animate [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[#A3A3A3] rounded-full typing-dot-animate [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={msgEndRef} />
            </div>

            {/* Suggestion tags */}
            <div className="p-3 flex gap-2 overflow-x-auto border-t border-white/5 whitespace-nowrap scrollbar-none">
              {[
                { q: 'Who is Ansha?', tag: 'Ansha' },
                { q: 'What are her skills?', tag: 'Skills' },
                { q: 'What is her experience?', tag: 'Experience' },
                { q: 'What projects has she done?', tag: 'Projects' },
                { q: 'How can I contact her?', tag: 'Contact' }
              ].map((sug, i) => (
                <button 
                  key={i} 
                  onClick={() => handleQuery(sug.q)}
                  className="py-1.5 px-3.5 rounded-full bg-white/5 border border-white/10 hover:border-[#5B8CFF] hover:bg-[#5B8CFF]/5 text-3xs font-semibold text-[#A3A3A3] hover:text-[#5B8CFF] cursor-pointer transition-colors duration-200"
                >
                  {sug.tag}
                </button>
              ))}
            </div>

            {/* Send form */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleQuery(inputVal); }}
              className="p-3 border-t border-white/10 flex gap-2"
            >
              <input 
                type="text" 
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Ask me something..."
                className="flex-grow py-2 px-4 bg-white/5 border border-white/10 rounded-full text-xs text-white focus:outline-none focus:border-[#5B8CFF] transition-colors"
              />
              <button type="submit" className="w-8 h-8 rounded-full bg-[#5B8CFF] hover:bg-[#5B8CFF]/85 text-white flex items-center justify-center shrink-0 cursor-pointer">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 15. Simple Toast notifications for copied values
function ToastContainer() {
  return (
    <div 
      id="toast-notification"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 translate-y-20 py-3 px-6 bg-[#5B8CFF]/95 backdrop-blur-md text-white text-xs font-semibold rounded-full shadow-2xl z-[10000] opacity-0 pointer-events-none transition-all duration-300 [&.show]:translate-y-0 [&.show]:opacity-100"
    />
  );
}

// ==========================================================================
// Mapped project images data source (references relocated files)
// ==========================================================================
const caseStudiesData = {
  'home-heal': {
    title: 'Home Heal',
    category: 'Online Hospital Consulting App',
    year: '2026',
    industry: 'Healthcare Tech',
    services: 'User Research, Wireframes, Hi-Fi App Design',
    platform: 'iOS / Android Mobile',
    cover: '/home heal app images/photo_2026-06-02_11-04-06 (2).jpg',
    problem: 'Patients experience extended queues, challenging hospital booking steps, and sparse medical logs on-the-go. Finding certified clinical consulting instantly at home remains highly fragmented and confusing.',
    overview: 'Home Heal streamlines patient-to-practitioner consultations by providing on-demand audio/video booking, structured wellness records, and a direct digital pharmacy checkout. The platform focuses heavily on senior and low-tech demographic interfaces.',
    research: 'We interviewed 15 users across age groups (20-68). The research demonstrated that elderly patients struggled with multi-step workflows. Consequently, we simplified the appointment checkout to a 3-click funnel and implemented size-adjustable typography parameters.',
    personaName: 'Rajesh Nair (Age 56)',
    personaRole: 'Chronic Diabetic Patient',
    personaPain: 'Struggles to keep track of prescriptions, dislikes traveling for routine prescription refills, and finds complex application navigations frustrating.',
    flow: [
      'Launch Home Heal and complete biometric secure access',
      'Select medical category or search specific doctor profile',
      'Confirm date/time slot and complete simplified verification payment',
      'Engage in consult; view notes and click to auto-order medicines'
    ],
    wireframeText: 'Creating rapid sketches and digital wireframes in Figma to iterate layout balance. Focus was directed to search bar size, button placement contrast, and clean layout visual cues.',
    wireframeImg: '/home heal app images/photo_2026-06-02_11-04-07.jpg',
    highFidelityText: 'The interface sports a clean layout featuring calming greens and medical blues, promoting wellness trust. Device mockups and final screens illustrate high contrast components and quick-action dashboard modules.',
    images: [
      '/home heal app images/photo_2026-06-02_11-04-08.jpg',
      '/home heal app images/photo_2026-06-02_11-04-09.jpg',
      '/home heal app images/photo_2026-06-02_11-04-10.jpg'
    ],
    results: 'Lighthouse scoring achieved 95+ performance metrics. Interface testing with target groups resulted in a 40% reduction in workflow completion times for elderly users.',
    lessons: 'User empathy is paramount. Restricting layout elements to focus users on one specific clinical task at a time significantly boosted application trust and accessibility.'
  },
  'rentify': {
    title: 'Rentify',
    category: 'Furniture Rental Application',
    year: '2025',
    industry: 'Subscription E-Commerce',
    services: 'UX Journeys, Interactive Prototypes, Device Mockups',
    platform: 'Mobile (iOS & Android)',
    cover: '/rentify app images/photo_2026-06-02_11-04-00.jpg',
    problem: 'Young professionals moving to cities face excessive upfront costs when buying home furniture. Shipping furniture on lease or rental platforms usually contains hidden costs, rigid periods, and complex return terms.',
    overview: 'Rentify is a design-first subscription mobile application offering short-term furniture leases. Users can browse room bundles, customize items, and easily schedule delivery, assembly, or returns in seconds.',
    research: 'Interviews revealed that 75% of urban renters move once every 12-18 months. They prefer subscription tiers over outright purchasing, but require delivery within 48 hours and transparent return collection flows.',
    personaName: 'Anjali Sharma (Age 26)',
    personaRole: 'Associate Software Engineer',
    personaPain: 'Relocates often for jobs, dislikes buying heavy wooden tables/chairs, and wants flexibility in modular household layouts.',
    flow: [
      'Open app, select city location details and browse curated room vibes',
      'Add furniture items to cart and select subscription duration (3/6/12 months)',
      'Complete delivery schedule details and secure payment authorization',
      'Track delivery truck; use instant return request buttons inside dashboard'
    ],
    wireframeText: 'Developed screen architectures mapping the rental cart and checkout steps, minimizing visual clutter so lease terms remain transparent.',
    wireframeImg: '/rentify app images/photo_2026-06-02_11-03-47.jpg',
    highFidelityText: 'Polished layouts utilizing soft neutrals and warm accents to evoke cozy interior feelings. Features custom sliders, responsive card layouts, and realistic device presentations.',
    images: [
      '/rentify app images/photo_2026-06-02_11-03-53.jpg',
      '/rentify app images/photo_2026-06-02_11-04-00.jpg'
    ],
    results: 'Prototype usability testing score of 9.2/10. The rental funnel setup decreased user dropoff by 30% compared to typical e-commerce designs.',
    lessons: 'Providing upfront cost calculators and visible delivery estimates directly on the product cards minimizes shopping cart abandonment.'
  },
  'quikgo': {
    title: 'QuikGo',
    category: 'Ride Booking & Parcel Delivery App',
    year: '2026',
    industry: 'On-Demand Logistics',
    services: 'Mobile Interface Architecture, Map Integration UX',
    platform: 'Mobile App',
    cover: '/QuikGo app images/photo_2026-06-02_11-04-05.jpg',
    problem: 'Commuters experience layout delays when booking rides or organizing courier collections. Existing apps either separate these features entirely or overload the main dashboard, leading to severe cognitive load.',
    overview: 'QuikGo combines local commute booking and door-to-door courier dispatch into a single visual platform. It uses real-time map displays and a unified payment system for quick, hassle-free logistics.',
    research: 'Conducted observations of daily office commuters. Key finding: Users are often multitasking on-the-move, requiring ride booking to be easily controllable with a single thumb (bottom-oriented controls).',
    personaName: 'Karan Mehra (Age 31)',
    personaRole: 'Sales Manager',
    personaPain: 'Regularly books quick rides while walking, sends product samples to clients, and struggles with cluttered logistics apps.',
    flow: [
      'Launch QuikGo, toggle between Book Ride / Send Parcel',
      'Enter target address; check ETA and driver matching charts',
      'Select vehicle tier or package size weight parameter',
      'Track live progress on map; rate experience'
    ],
    wireframeText: 'Designed clean, bottom-sheet layouts for quick selection, allowing users to comfortably operate the booking screens with one hand.',
    wireframeImg: '/QuikGo app images/photo_2026-06-02_11-03-58.jpg',
    highFidelityText: 'Bright dynamic accenting contrasted against clean gray surfaces. The maps interface is clean and unobstructed by widgets, displaying clear route overlays.',
    images: [
      '/QuikGo app images/photo_2026-06-02_11-04-02.jpg',
      '/QuikGo app images/photo_2026-06-02_11-04-05.jpg'
    ],
    results: 'Successfully designed 35+ high fidelity interfaces. User feedback confirmed that the single-screen navigation structure minimized commute booking friction.',
    lessons: 'In on-demand transportation, layout speed is everything. Eliminating steps in the booking process directly correlates with user retention.'
  },
  'format': {
    title: 'Format',
    category: 'Furniture E-Commerce Website',
    year: '2025',
    industry: 'Digital E-Retail',
    services: 'Desktop Layout, Wireframing, Web UI Design',
    platform: 'Responsive Web Platform',
    cover: '/format web application images/photo_2026-06-02_11-08-41.jpg',
    problem: 'Online furniture buyers struggle to evaluate the texture, size, and proportions of premium furniture on typical e-commerce grids. Design lovers require immersive photography layout styles.',
    overview: 'Format is a luxury interior web catalog focusing on clean grid geometry, large margins, and premium product details. It provides a spacious editorial look with interactive catalog configurations.',
    research: 'Researching high-end shoppers showed they treat furniture as long-term art assets. Clean typographic hierarchy and visual spacing were key requirements for building luxury brand trust.',
    personaName: 'Sophie Dubois (Age 34)',
    personaRole: 'Interior Stylist',
    personaPain: 'Dislikes messy retail sites, needs accurate dimensions, and expects editorial imagery for home layout inspiration.',
    flow: [
      'Arrive on home page, explore curated editorial collections',
      'Enter catalog; apply material and size filter metrics',
      'Click product card to view detailed texture shots and dimension schematics',
      'Add to cart; review item details in glass checkout pane'
    ],
    wireframeText: 'Focused wireframes on asymmetrical layout structures and elegant grid lines, establishing a premium look from the earliest designs.',
    wireframeImg: '/format web application images/photo_2026-06-02_11-03-37.jpg',
    highFidelityText: 'Monochromatic styling highlighted with warm accents. Features premium typography, spacious layouts, and beautiful device displays.',
    images: [
      '/format web application images/photo_2026-06-02_11-03-45.jpg',
      '/format web application images/photo_2026-06-02_11-08-41.jpg'
    ],
    results: 'Created a desktop design system containing over 100 reusable modular web cards, establishing a clean design framework for future iterations.',
    lessons: 'White space is not empty space; it is a design element that guides the user\'s eye, establishes hierarchy, and conveys premium brand value.'
  },
  'jersey-wala': {
    title: 'Jersey Wala',
    category: 'Sports Jersey E-Commerce Website',
    year: '2026',
    industry: 'Sports Retail',
    services: 'Web Interface, Interactive Customizer UX',
    platform: 'Responsive Web',
    cover: '/jersy wala web images/screencapture-localhost-3001-2026-05-31-12_01_40.png',
    problem: 'Merchandise shops fail to provide engaging ways to view custom printing options (name, number, badges) in real time before checkout, leading to high return rates and client frustration.',
    overview: 'Jersey Wala is a sports apparel store featuring a live 3D jersey customizer. Users can instantly personalize names, numbers, and badges, watching their designs update in real-time.',
    research: 'Analyzing team fan clubs revealed that supporters love personalized kits but are hesitant to buy custom orders due to uncertainty about how names and numbers will fit on the physical fabric.',
    personaName: 'Arjun Das (Age 22)',
    personaRole: 'University Football Team Captain',
    personaPain: 'Wants custom jerseys for his squad, but worries about print quality, text scaling, and team logo positioning.',
    flow: [
      'Enter catalog; select team club kit variant',
      'Open interactive editor panel; input customized player name & number',
      'Review fabric details and custom badge mockups',
      'Verify team roster sizes and complete fast card checkout'
    ],
    wireframeText: 'Arranged elements to show the product customizer and pricing details side-by-side, ensuring users can see the real-time visual output along with order details.',
    wireframeImg: '/jersy wala web images/screencapture-localhost-3001-2026-05-31-12_01_40.png',
    highFidelityText: 'Bold, energetic styling utilizing modern dark cards, clear product photography, and responsive layout grids.',
    images: [
      '/jersy wala web images/screencapture-localhost-3001-2026-05-31-12_01_40.png',
      '/jersy wala web images/screencapture-localhost-3001-collection-full-sleeve-2026-05-31-12_02_21.png'
    ],
    results: 'Created an interface design that cut customizer errors by 50% and boosted custom merchandise order volume during test phases.',
    lessons: 'Enabling users to preview their custom designs in real time before purchasing builds buying confidence and significantly reduces cart abandonment.'
  },
  'letz-charter': {
    title: 'Let\'z Charter',
    category: 'Island Tour Booking Platform',
    year: '2026',
    industry: 'Travel Tech',
    services: 'Luxury Portal Architecture, Filter UX Design',
    platform: 'Desktop Booking Platform',
    cover: '/let\'z go charter web images/screencapture-letzgocharter-2026-06-02-11_13_20.png',
    problem: 'High-net-worth individuals booking private island tours are met with complex, multi-day booking processes involving agents and paperwork, rather than a direct, instant booking experience.',
    overview: 'Let\'z Charter is a premium web portal for booking island tours and private charters. It features instant pricing calculators, custom tour planners, and seamless coordination.',
    research: 'Interviews with travel agents and premium tour providers highlighted that high-end clients prioritize scheduling speed, privacy, and clear amenity disclosures above all else.',
    personaName: 'Marcus Vance (Age 45)',
    personaRole: 'Venture Capitalist',
    personaPain: 'Has a tight schedule and wants to quickly book weekend private speedboats without waiting for call center estimates.',
    flow: [
      'Browse curated island tours and yacht fleet collections',
      'Select dates, customize passenger count, and choose onboard amenities',
      'View instantly updated total cost breakdown',
      'Input traveler details and complete secure premium payment'
    ],
    wireframeText: 'Designed clear, structured sections that present essential fleet specifications (length, capacity, crew, routes) in a simple layout, eliminating long blocks of text.',
    wireframeImg: '/let\'z go charter web images/screencapture-letzgocharter-2026-06-02-11_13_20.png',
    highFidelityText: 'Warm tropical imagery blended with dark interfaces, creating an inviting travel vibe. Utilizes large grid alignments and subtle glassmorphic elements.',
    images: [
      '/let\'z go charter web images/screencapture-letzgocharter-services-2026-06-02-11_13_43.png',
      '/let\'z go charter web images/screencapture-letzgocharter-tours-2026-06-02-11_14_01.png'
    ],
    results: 'Delivered an elegant web interface system. Testing showed a 3x increase in tour booking speed compared to traditional email-based booking flows.',
    lessons: 'In premium services, the digital booking experience is the first touchpoint of luxury. The interface must feel as clean, smooth, and refined as the service itself.'
  }
};
