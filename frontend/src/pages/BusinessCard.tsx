import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Github,
  Linkedin,
  Instagram,
  ArrowLeft,
  Share2,
  Check,
  UserX,
} from 'lucide-react';
import { fetchBusinessCard } from '../services/api';
import { PublicMember } from '../types';
import { getMemberTier } from '../utils/memberTiers';
import Lanyard from '../components/lanyard/Lanyard';
import {
  generateLanyardFrontDataUrl,
  generateLanyardBackDataUrl,
} from '../utils/cardTextureGenerator';

export const BusinessCard: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [member, setMember] = useState<PublicMember | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setNotFound(false);
    setFrontImage('');
    setBackImage('');

    fetchBusinessCard(username)
      .then((data) => {
        setMember(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.status === 404 || err.code === 'USERNAME_NOT_FOUND' || err.code === 'MEMBER_NOT_FOUND') {
          setNotFound(true);
        }
        setLoading(false);
      });
  }, [username]);

  useEffect(() => {
    if (!member) return;
    let cancelled = false;
    const tier = getMemberTier(member.position);

    Promise.all([
      generateLanyardFrontDataUrl(member, tier),
      generateLanyardBackDataUrl(member, tier),
    ]).then(([front, back]) => {
      if (!cancelled) {
        setFrontImage(front);
        setBackImage(back);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [member]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              border: '3px solid rgba(0, 255, 157, 0.2)',
              borderTopColor: 'var(--accent-primary)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px',
            }}
          />
          <div className="mono-tag" style={{ fontSize: '13px' }}>
            Loading member profile...
          </div>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (notFound || !member) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div
          className="glass-panel"
          style={{
            maxWidth: '440px',
            width: '100%',
            padding: '48px 32px',
            textAlign: 'center',
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: 'rgba(255, 75, 75, 0.1)',
              border: '1px solid rgba(255, 75, 75, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: '#ff6b6b',
            }}
          >
            <UserX size={34} />
          </div>

          <span className="mono-tag" style={{ color: '#ff8585', marginBottom: '8px', display: 'block', fontSize: '12px' }}>
            404 NOT FOUND
          </span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.2rem)', marginBottom: '12px' }}>Member Not Found</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '28px' }}>
            No member profile exists for username{' '}
            <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              @{username}
            </span>
            .
          </p>

          <Link to="/members" className="btn-primary" style={{ display: 'inline-flex' }}>
            <ArrowLeft size={18} /> Back to Members
          </Link>
        </div>
      </div>
    );
  }

  const tier = getMemberTier(member.position);

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 160px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(90px, 12vh, 125px) clamp(16px, 4vw, 24px) 30px',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '100vw',
      }}
    >
      {/* Top navigation & Share */}
      <div
        style={{
          maxWidth: 'min(92vw, 520px)',
          width: '100%',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          zIndex: 2,
        }}
      >
        <Link
          to="/members"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.95rem',
            fontWeight: 600,
            transition: 'color var(--transition-fast)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = tier.accentColor)}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <ArrowLeft size={18} /> Back to Members
        </Link>

        <button
          onClick={handleShare}
          title="Copy Profile Link"
          style={{
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            background: tier.bgSubtle,
            border: `1px solid ${tier.borderColor}`,
            color: copied ? tier.accentColor : 'var(--text-accent)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
          }}
        >
          {copied ? <Check size={14} /> : <Share2 size={14} />}
          {copied ? 'Copied' : 'Share'}
        </button>
      </div>

      {/* Interactive 3D Lanyard Badge (full-width stage so swinging never clips) */}
      <div style={{ width: '100vw', height: 'clamp(560px, 74vh, 740px)', position: 'relative' }}>
        {frontImage ? (
          <Lanyard
            frontImage={frontImage}
            backImage={backImage || undefined}
            imageFit="cover"
            cardColor="#040d08"
            orientation="portrait"
            finish="glossy"
            cornerRadius={0.3}
            size={0.72}
            anchor="center"
            strapLength={0.32}
            strapColor="#10b981"
            strapWidth={0.65}
            metal="silver"
            gravity={1.6}
            damping={0.5}
            elasticity={0.5}
            breeze={0.4}
            interactive
            intro={false}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="mono-tag" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Rendering 3D pass...
            </div>
          </div>
        )}
      </div>

      {/* Clickable Social Links Row */}
      {(member.github || member.linkedin || member.instagram) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            paddingTop: '4px',
            zIndex: 2,
          }}
        >
          {member.github && (
            <a
              href={member.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Profile"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(13, 31, 22, 0.85)',
                border: '1px solid var(--accent-border-subtle)',
                color: 'var(--text-primary)',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.color = 'var(--accent-primary)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-border-subtle)';
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Github size={22} />
            </a>
          )}

          {member.linkedin && (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn Profile"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(13, 31, 22, 0.85)',
                border: '1px solid var(--accent-border-subtle)',
                color: 'var(--text-primary)',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.color = 'var(--accent-primary)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-border-subtle)';
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Linkedin size={22} />
            </a>
          )}

          {member.instagram && (
            <a
              href={member.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram Profile"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(13, 31, 22, 0.85)',
                border: '1px solid var(--accent-border-subtle)',
                color: 'var(--text-primary)',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.color = 'var(--accent-primary)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-border-subtle)';
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Instagram size={22} />
            </a>
          )}
        </div>
      )}
    </div>
  );
};
