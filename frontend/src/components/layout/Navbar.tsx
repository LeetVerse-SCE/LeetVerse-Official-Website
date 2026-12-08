import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GooeyNav, { GooeyNavItem } from './GooeyNav';

const NAV_LINKS: Array<GooeyNavItem & { path: string }> = [
  { label: 'Home', href: '/', path: '/' },
  { label: 'Members', href: '/members', path: '/members' },
  { label: 'Projects', href: '/projects', path: '/projects' },
  { label: 'Gallery', href: '/gallery', path: '/gallery' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeIndex = NAV_LINKS.findIndex((link) =>
    link.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(link.path)
  );

  const handleSelect = (index: number) => {
    const target = NAV_LINKS[index];
    if (target && target.path !== location.pathname) {
      navigate(target.path);
    }
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 900,
          transition:
            'background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, backdrop-filter 0.3s ease',
          background: scrolled
            ? 'rgba(11, 15, 23, 0.94)'
            : 'rgba(11, 15, 23, 0.82)',
          backdropFilter: scrolled ? 'blur(20px)' : 'blur(14px)',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'blur(14px)',
          borderBottom: scrolled
            ? '1px solid rgba(255, 255, 255, 0.08)'
            : '1px solid rgba(255, 255, 255, 0.04)',
          boxShadow: scrolled
            ? '0 10px 30px -10px rgba(0, 0, 0, 0.6)'
            : '0 4px 20px -4px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div
          className="container navbar-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '76px',
          }}
        >
          {/* Brand Wordmark */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: 'none',
            }}
          >
            <img
              src="/logo.png"
              alt="LeetVerse Logo"
              style={{
                width: '34px',
                height: '34px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
            <span className="wordmark" style={{ fontSize: 'clamp(1.3rem, 2vw, 1.6rem)' }}>
              <span className="wordmark-leet">LEET</span>
              <span className="wordmark-verse">VERSE</span>
            </span>
          </Link>

          {/* Desktop GooeyNav */}
          <div className="desktop-nav">
            <GooeyNav
              items={NAV_LINKS}
              activeIndex={activeIndex}
              onChange={handleSelect}
              theme="dark"
              color="#10b981"
              activeTextColor="#04120b"
              colors={['#10b981', '#34d399', '#6ee7b7']}
              size="md"
              frame={false}
              particleCount={8}
              spread={28}
              animationTime={520}
              timeVariance={300}
              gooeyness={0.5}
              wobble={0.2}
              hoverEffect={true}
            />
          </div>
        </div>
      </header>

      {/* Mobile Floating GooeyNav Dock */}
      <div className="mobile-gooey-dock">
        <GooeyNav
          items={NAV_LINKS}
          activeIndex={activeIndex}
          onChange={handleSelect}
          theme="dark"
          color="#10b981"
          activeTextColor="#04120b"
          colors={['#10b981', '#34d399', '#6ee7b7']}
          size="sm"
          frame={true}
          particleCount={8}
          spread={24}
          animationTime={480}
          timeVariance={240}
          gooeyness={0.5}
          wobble={0.2}
          hoverEffect={false}
        />
      </div>

      <style>{`
        .mobile-gooey-dock {
          display: none;
        }

        @media (max-width: 768px) {
          .navbar-inner {
            height: 64px !important;
            justify-content: center !important;
          }
          .desktop-nav {
            display: none !important;
          }
          .mobile-gooey-dock {
            display: flex;
            justify-content: center;
            position: fixed;
            bottom: max(14px, env(safe-area-inset-bottom));
            left: 50%;
            transform: translateX(-50%);
            z-index: 950;
            max-width: calc(100vw - 20px);
          }
        }
      `}</style>
    </>
  );
};
