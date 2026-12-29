import React, { useEffect, useRef } from 'react';
import type { AspectRatioId, BrandKit, Slide, ThemePreset } from '../types';
import { ASPECT_RATIOS } from '../data/platforms';

export interface SlideRendererProps {
  slide: Slide;
  slideIndex: number;
  totalSlides: number;
  theme: ThemePreset;
  brandKit: BrandKit;
  aspectRatio: AspectRatioId;
  accentOverride?: string;
  customBgOverride?: string;
  fontScale?: number;
  paddingScale?: number;
  editable?: boolean;
  onChange?: (patch: Partial<Slide>) => void;
  onOverflowChange?: (isOverflowing: boolean) => void;
  innerRef?: React.Ref<HTMLDivElement>;
}

function getPatternStyle(theme: ThemePreset): React.CSSProperties {
  const isDark = theme.category === 'Dark' || theme.id === 'blueprint' || theme.id === 'terracotta-sun' || theme.id === 'cobalt-studio';
  const ink = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  switch (theme.pattern) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${ink} 2px, transparent 2px)`,
        backgroundSize: '36px 36px',
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(${ink} 1px, transparent 1px), linear-gradient(90deg, ${ink} 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      };
    case 'paper':
      return {
        backgroundImage: `radial-gradient(${ink} 1px, transparent 0)`,
        backgroundSize: '18px 18px',
      };
    case 'corner-glow':
      return {
        backgroundImage: `radial-gradient(circle at 92% 8%, ${theme.accent}28 0%, transparent 42%), radial-gradient(circle at 8% 92%, ${theme.accent}18 0%, transparent 40%)`,
      };
    default:
      return {};
  }
}

function EditableText({
  value,
  editable,
  onCommit,
  style,
  className = '',
  tag = 'div',
  placeholder = '',
}: {
  value: string;
  editable: boolean;
  onCommit: (val: string) => void;
  style?: React.CSSProperties;
  className?: string;
  tag?: 'div' | 'span' | 'h1' | 'h2' | 'p';
  placeholder?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement !== ref.current && ref.current.innerText !== (value || '')) {
      ref.current.innerText = value || '';
    }
  }, [value]);

  const Tag = tag as React.ElementType;

  if (!editable) {
    return (
      <Tag style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', ...style }} className={className}>
        {value || placeholder}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const next = e.currentTarget.innerText.replace(/\r\n/g, '\n').trimEnd();
        if (next !== value) onCommit(next);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Escape') e.currentTarget.blur();
      }}
      data-placeholder={placeholder}
      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', ...style }}
      className={`slide-editable ${className}`}
    >
      {value}
    </Tag>
  );
}

export function SlideRenderer({
  slide,
  slideIndex,
  totalSlides,
  theme,
  brandKit,
  aspectRatio,
  accentOverride,
  customBgOverride,
  fontScale = 1,
  paddingScale = 1,
  editable = false,
  onChange,
  onOverflowChange,
  innerRef,
}: SlideRendererProps) {
  const spec = ASPECT_RATIOS[aspectRatio];
  const contentRef = useRef<HTMLDivElement>(null);

  const bg = customBgOverride || theme.background;
  const accent = accentOverride || theme.accent;
  const isCompact = aspectRatio === '1:1';
  const isTall = aspectRatio === '9:16';

  const padX = Math.round(78 * paddingScale);
  const padTop = Math.round((isTall ? 160 : isCompact ? 68 : 86) * paddingScale);
  const padBottom = Math.round((isTall ? 260 : isCompact ? 76 : 112) * paddingScale);
  const radius = theme.borderRadius;
  const bWidth = theme.borderWidth;

  const commit = (patch: Partial<Slide>) => {
    onChange?.(patch);
  };

  const commitBullet = (idx: number, val: string) => {
    const next = [...(slide.bullets || [])];
    next[idx] = val;
    commit({ bullets: next });
  };

  const commitColItem = (side: 'leftColumn' | 'rightColumn', idx: number, val: string) => {
    const col = slide[side];
    if (!col) return;
    const nextItems = [...col.items];
    nextItems[idx] = val;
    commit({ [side]: { ...col, items: nextItems } });
  };

  useEffect(() => {
    if (!onOverflowChange || !contentRef.current) return;
    const check = () => {
      if (!contentRef.current) return;
      const overflow = contentRef.current.scrollHeight > contentRef.current.clientHeight + 12;
      onOverflowChange(overflow);
    };
    const timer = setTimeout(check, 80);
    return () => clearTimeout(timer);
  }, [slide, aspectRatio, fontScale, paddingScale, onOverflowChange]);

  const titleSize = (base: number) => `${Math.round(base * (isCompact ? 0.88 : isTall ? 1.05 : 1) * fontScale)}px`;
  const bodySize = (base: number) => `${Math.round(base * (isCompact ? 0.92 : 1) * fontScale)}px`;

  const eyebrowPill = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: isCompact ? 20 : 28 }}>
      <span
        style={{
          display: 'inline-block',
          width: 10,
          height: 10,
          borderRadius: 999,
          background: accent,
          flexShrink: 0,
        }}
      />
      <EditableText
        value={slide.eyebrow}
        editable={editable}
        onCommit={(v) => commit({ eyebrow: v })}
        tag="span"
        style={{
          fontFamily: theme.monoFont || theme.bodyFont,
          fontSize: bodySize(22),
          fontWeight: 600,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: theme.textMuted,
        }}
      />
    </div>
  );

  const cardStyle: React.CSSProperties = {
    background: theme.surface,
    border: `${bWidth}px solid ${theme.border}`,
    borderRadius: radius,
  };

  const renderLayoutBody = () => {
    const bullets = slide.bullets?.length
      ? slide.bullets
      : ['First clear actionable insight', 'Second key takeaway', 'Third practical step'];

    const leftCol = slide.leftColumn || {
      heading: slide.layout === 'compare-myth-fact' ? 'Myth' : slide.layout === 'compare-do-dont' ? 'Don’t' : 'Before',
      items: ['Old friction-heavy default', 'Unfocused effort'],
    };
    const rightCol = slide.rightColumn || {
      heading: slide.layout === 'compare-myth-fact' ? 'Fact' : slide.layout === 'compare-do-dont' ? 'Do' : 'After',
      items: ['Simple repeatable system', 'Clear outcomes every week'],
    };

    switch (slide.layout) {
      case 'cover-bold':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            <div style={{ display: 'inline-flex', alignSelf: 'flex-start', padding: '12px 24px', borderRadius: 999, background: theme.accentSoft, border: `${Math.max(1, bWidth - 1)}px solid ${accent}44`, marginBottom: 38 }}>
              <EditableText
                value={slide.eyebrow}
                editable={editable}
                onCommit={(v) => commit({ eyebrow: v })}
                tag="span"
                style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: accent }}
              />
            </div>
            <EditableText
              value={slide.title}
              editable={editable}
              onCommit={(v) => commit({ title: v })}
              tag="h1"
              style={{ fontFamily: theme.headingFont, fontSize: titleSize(88), fontWeight: 800, lineHeight: 1.03, letterSpacing: '-0.03em', color: theme.text, margin: 0 }}
            />
            {(slide.subtitle || slide.body || editable) && (
              <EditableText
                value={slide.subtitle ?? slide.body}
                editable={editable}
                onCommit={(v) => commit({ subtitle: v })}
                tag="p"
                placeholder="Add subtitle…"
                style={{ fontFamily: theme.bodyFont, fontSize: bodySize(34), lineHeight: 1.4, color: theme.textMuted, marginTop: 34, maxWidth: '92%' }}
              />
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: isCompact ? 38 : 56 }}>
              <div style={{ padding: '18px 34px', borderRadius: Math.min(radius, 999), background: accent, color: theme.id === 'loud-yellow' || theme.id === 'cobalt-studio' || theme.id === 'terracotta-sun' ? bg : '#FFFFFF', fontFamily: theme.bodyFont, fontSize: bodySize(26), fontWeight: 700 }}>
                <EditableText value={slide.ctaText || 'Swipe to read →'} editable={editable} onCommit={(v) => commit({ ctaText: v })} tag="span" />
              </div>
            </div>
          </div>
        );

      case 'cover-split':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', gap: 36 }}>
            <div style={{ ...cardStyle, background: accent, borderColor: accent, padding: '44px 48px', color: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF', flex: 0.42, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <EditableText
                value={slide.eyebrow}
                editable={editable}
                onCommit={(v) => commit({ eyebrow: v })}
                style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.88 }}
              />
              <div style={{ fontFamily: theme.headingFont, fontSize: titleSize(112), fontWeight: 800, lineHeight: 0.95, opacity: 0.95 }}>
                {String(slideIndex + 1).padStart(2, '0')}
              </div>
            </div>
            <div style={{ flex: 0.58, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <EditableText
                value={slide.title}
                editable={editable}
                onCommit={(v) => commit({ title: v })}
                tag="h1"
                style={{ fontFamily: theme.headingFont, fontSize: titleSize(76), fontWeight: 800, lineHeight: 1.06, letterSpacing: '-0.025em', color: theme.text }}
              />
              <EditableText
                value={slide.subtitle ?? slide.body}
                editable={editable}
                onCommit={(v) => commit({ subtitle: v })}
                tag="p"
                style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.42, color: theme.textMuted, marginTop: 28 }}
              />
            </div>
          </div>
        );

      case 'cover-minimal':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            <div style={{ width: 96, height: 8, background: accent, borderRadius: 999, marginBottom: 42 }} />
            <EditableText
              value={slide.eyebrow}
              editable={editable}
              onCommit={(v) => commit({ eyebrow: v })}
              style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: theme.textMuted, marginBottom: 24 }}
            />
            <EditableText
              value={slide.title}
              editable={editable}
              onCommit={(v) => commit({ title: v })}
              tag="h1"
              style={{ fontFamily: theme.headingFont, fontSize: titleSize(84), fontWeight: 700, lineHeight: 1.06, letterSpacing: '-0.025em', color: theme.text }}
            />
            <EditableText
              value={slide.subtitle ?? slide.body}
              editable={editable}
              onCommit={(v) => commit({ subtitle: v })}
              tag="p"
              style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.45, color: theme.textMuted, marginTop: 32, maxWidth: '88%' }}
            />
          </div>
        );

      case 'cover-centered':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', flex: 1 }}>
            <div style={{ padding: '10px 24px', borderRadius: 999, border: `${bWidth}px solid ${accent}`, color: accent, fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(21), fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 38 }}>
              <EditableText value={slide.eyebrow} editable={editable} onCommit={(v) => commit({ eyebrow: v })} tag="span" />
            </div>
            <EditableText
              value={slide.title}
              editable={editable}
              onCommit={(v) => commit({ title: v })}
              tag="h1"
              style={{ fontFamily: theme.headingFont, fontSize: titleSize(84), fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.028em', color: theme.text, maxWidth: '94%' }}
            />
            <EditableText
              value={slide.subtitle ?? slide.body}
              editable={editable}
              onCommit={(v) => commit({ subtitle: v })}
              tag="p"
              style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.42, color: theme.textMuted, marginTop: 30, maxWidth: '84%' }}
            />
          </div>
        );

      case 'cover-editorial':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `${bWidth}px solid ${theme.border}`, paddingBottom: 20, marginBottom: 42 }}>
                <EditableText
                  value={slide.eyebrow}
                  editable={editable}
                  onCommit={(v) => commit({ eyebrow: v })}
                  style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: accent }}
                />
                <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(20), color: theme.textMuted }}>
                  ISSUE {String(totalSlides).padStart(2, '0')}
                </span>
              </div>
              <EditableText
                value={slide.title}
                editable={editable}
                onCommit={(v) => commit({ title: v })}
                tag="h1"
                style={{ fontFamily: theme.headingFont, fontSize: titleSize(86), fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.02em', color: theme.text }}
              />
            </div>
            <div style={{ borderTop: `${bWidth}px solid ${theme.border}`, paddingTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 28 }}>
              <EditableText
                value={slide.subtitle ?? slide.body}
                editable={editable}
                onCommit={(v) => commit({ subtitle: v })}
                tag="p"
                style={{ fontFamily: theme.bodyFont, fontSize: bodySize(31), lineHeight: 1.4, color: theme.textMuted, flex: 1 }}
              />
              <span style={{ fontFamily: theme.headingFont, fontSize: titleSize(56), color: accent, fontWeight: 700 }}>→</span>
            </div>
          </div>
        );

      case 'cover-badge':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, gap: 36 }}>
            <div style={{ ...cardStyle, padding: '56px 52px', boxShadow: theme.borderWidth >= 3 ? `12px 12px 0 ${theme.border}` : 'none' }}>
              {eyebrowPill}
              <EditableText
                value={slide.title}
                editable={editable}
                onCommit={(v) => commit({ title: v })}
                tag="h1"
                style={{ fontFamily: theme.headingFont, fontSize: titleSize(76), fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.025em', color: theme.text }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '24px 32px', borderRadius: radius, background: theme.surfaceAlt, border: `1px solid ${theme.border}` }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, background: accent, flexShrink: 0 }} />
              <EditableText
                value={slide.subtitle ?? slide.body}
                editable={editable}
                onCommit={(v) => commit({ subtitle: v })}
                style={{ fontFamily: theme.bodyFont, fontSize: bodySize(28), lineHeight: 1.38, color: theme.text }}
              />
            </div>
          </div>
        );

      case 'bullet-list':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(60), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: theme.text, marginBottom: 24 }} />
            {slide.body && <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(28), lineHeight: 1.45, color: theme.textMuted, marginBottom: 32 }} />}
            <div style={{ display: 'flex', flexDirection: 'column', gap: isCompact ? 20 : 28 }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 24 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 999, background: accent, marginTop: 14, flexShrink: 0 }} />
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.38, color: theme.text, flex: 1 }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'bullet-cards':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: theme.text, marginBottom: 32 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: isCompact ? 16 : 22 }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ ...cardStyle, padding: isCompact ? '22px 28px' : '28px 34px', display: 'flex', alignItems: 'center', gap: 24 }}>
                  <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(26), fontWeight: 700, color: accent, width: 42, flexShrink: 0 }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), lineHeight: 1.35, color: theme.text, flex: 1 }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'numbered-steps':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: theme.text, marginBottom: 36 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: isCompact ? 20 : 30 }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 28, borderBottom: i < bullets.length - 1 ? `1px solid ${theme.border}` : 'none', paddingBottom: i < bullets.length - 1 ? (isCompact ? 18 : 26) : 0 }}>
                  <span style={{ fontFamily: theme.headingFont, fontSize: titleSize(52), fontWeight: 800, color: accent, lineHeight: 1, minWidth: 64 }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(31), lineHeight: 1.38, color: theme.text, flex: 1 }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'step-highlight':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            <div style={{ fontFamily: theme.headingFont, fontSize: titleSize(172), fontWeight: 800, color: accent, lineHeight: 0.88, opacity: 0.92, marginBottom: 26 }}>
              {String(slideIndex).padStart(2, '0')}
            </div>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(66), fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em', color: theme.text, marginBottom: 28 }} />
            <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(34), lineHeight: 1.48, color: theme.textMuted }} />
          </div>
        );

      case 'checklist':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: theme.text, marginBottom: 32 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: isCompact ? 16 : 22 }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ ...cardStyle, padding: isCompact ? '22px 26px' : '26px 32px', display: 'flex', alignItems: 'center', gap: 22 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: accent, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, flexShrink: 0 }}>
                    ✓
                  </div>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), lineHeight: 1.35, color: theme.text, flex: 1 }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'two-column-list':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 36 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {bullets.slice(0, 6).map((b, i) => (
                <div key={i} style={{ ...cardStyle, padding: '28px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, color: accent }}>0{i + 1}</span>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(27), lineHeight: 1.38, color: theme.text }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'compare-before-after':
      case 'compare-do-dont':
      case 'compare-myth-fact':
      case 'compare-vs': {
        const isDoDont = slide.layout === 'compare-do-dont' || slide.layout === 'compare-myth-fact';
        const leftColor = isDoDont ? '#DC2626' : theme.textMuted;
        const rightColor = isDoDont ? '#16A34A' : accent;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(56), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 34 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, position: 'relative' }}>
              <div style={{ ...cardStyle, background: theme.surfaceAlt, padding: '34px 30px', borderTop: `8px solid ${leftColor}` }}>
                <EditableText
                  value={leftCol.heading}
                  editable={editable}
                  onCommit={(v) => commit({ leftColumn: { ...leftCol, heading: v } })}
                  style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(24), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: leftColor, marginBottom: 24 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {leftCol.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <span style={{ color: leftColor, fontWeight: 800, fontSize: bodySize(26), lineHeight: 1.2 }}>{isDoDont ? '✕' : '–'}</span>
                      <EditableText value={item} editable={editable} onCommit={(v) => commitColItem('leftColumn', i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(27), lineHeight: 1.38, color: theme.text }} />
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ ...cardStyle, padding: '34px 30px', borderTop: `8px solid ${rightColor}` }}>
                <EditableText
                  value={rightCol.heading}
                  editable={editable}
                  onCommit={(v) => commit({ rightColumn: { ...rightCol, heading: v } })}
                  style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(24), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: rightColor, marginBottom: 24 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {rightCol.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <span style={{ color: rightColor, fontWeight: 800, fontSize: bodySize(26), lineHeight: 1.2 }}>{isDoDont ? '✓' : '→'}</span>
                      <EditableText value={item} editable={editable} onCommit={(v) => commitColItem('rightColumn', i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(27), lineHeight: 1.38, color: theme.text }} />
                    </div>
                  ))}
                </div>
              </div>
              {slide.layout === 'compare-vs' && (
                <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 64, height: 64, borderRadius: 999, background: accent, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 22, border: `4px solid ${bg}` }}>
                  VS
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'big-stat':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText
              value={slide.statValue || '73%'}
              editable={editable}
              onCommit={(v) => commit({ statValue: v })}
              style={{ fontFamily: theme.headingFont, fontSize: titleSize(168), fontWeight: 800, lineHeight: 0.94, letterSpacing: '-0.04em', color: accent, marginBottom: 22 }}
            />
            <EditableText
              value={slide.statLabel || slide.subtitle || 'Key proof point supporting this slide'}
              editable={editable}
              onCommit={(v) => commit({ statLabel: v })}
              style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), fontWeight: 600, color: theme.text, marginBottom: 42, paddingBottom: 32, borderBottom: `${bWidth}px solid ${theme.border}` }}
            />
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(48), fontWeight: 700, lineHeight: 1.15, color: theme.text, marginBottom: 18 }} />
            <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), lineHeight: 1.48, color: theme.textMuted }} />
          </div>
        );

      case 'stat-trio': {
        const stats = slide.stats?.length
          ? slide.stats.slice(0, 3)
          : [
              { value: '10m', label: 'Daily setup' },
              { value: '3.2×', label: 'More focus' },
              { value: '6 hrs', label: 'Saved weekly' },
            ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(60), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 40 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
              {stats.map((st, i) => (
                <div key={i} style={{ ...cardStyle, padding: '38px 24px', textAlign: 'center' }}>
                  <div style={{ fontFamily: theme.headingFont, fontSize: titleSize(64), fontWeight: 800, color: accent, lineHeight: 1 }}>{st.value}</div>
                  <div style={{ fontFamily: theme.bodyFont, fontSize: bodySize(24), color: theme.textMuted, marginTop: 16, lineHeight: 1.3 }}>{st.label}</div>
                </div>
              ))}
            </div>
            {slide.body && <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), lineHeight: 1.45, color: theme.textMuted, marginTop: 38 }} />}
          </div>
        );
      }

      case 'table-grid': {
        const headers = slide.tableHeaders || ['Stage', 'Old Way', 'Better Way'];
        const rows = slide.tableRows || [
          ['Plan', '15 tasks', '2 outcomes'],
          ['Build', 'Reactive', '90-min block'],
          ['Review', 'Skip it', 'Friday reset'],
        ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(56), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 34 }} />
            <div style={{ ...cardStyle, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${headers.length}, 1fr)`, background: accent, color: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF', padding: '22px 28px', fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(23), fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {headers.map((h, i) => <div key={i}>{h}</div>)}
              </div>
              {rows.map((r, ri) => (
                <div key={ri} style={{ display: 'grid', gridTemplateColumns: `repeat(${headers.length}, 1fr)`, padding: '24px 28px', borderTop: `1px solid ${theme.border}`, fontFamily: theme.bodyFont, fontSize: bodySize(27), color: theme.text, background: ri % 2 === 1 ? theme.surfaceAlt : theme.surface }}>
                  {r.map((cell, ci) => (
                    <div key={ci} style={{ fontWeight: ci === 0 ? 700 : 400 }}>{cell}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'progress-bars': {
        const items = slide.progressItems || [
          { label: 'Headline Clarity', value: 92 },
          { label: 'Visual Hierarchy', value: 84 },
          { label: 'Whitespace Balance', value: 76 },
          { label: 'Decorative Effects', value: 24 },
        ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 42 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              {items.map((item, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontFamily: theme.bodyFont, fontSize: bodySize(27), fontWeight: 600, color: theme.text }}>
                    <span>{item.label}</span>
                    <span style={{ color: accent, fontFamily: theme.monoFont || theme.bodyFont }}>{item.value}%</span>
                  </div>
                  <div style={{ width: '100%', height: 22, borderRadius: 999, background: theme.surfaceAlt, overflow: 'hidden', border: `1px solid ${theme.border}` }}>
                    <div style={{ width: `${Math.max(4, Math.min(100, item.value))}%`, height: '100%', borderRadius: 999, background: accent }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'chart-callout': {
        const bars = slide.progressItems || [
          { label: 'W1', value: 32 },
          { label: 'W2', value: 48 },
          { label: 'W3', value: 65 },
          { label: 'W4', value: 94 },
        ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(56), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 34 }} />
            <div style={{ ...cardStyle, padding: '44px 40px 32px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: isCompact ? 320 : 420, gap: 24 }}>
              {bars.map((bar, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end', gap: 14 }}>
                  <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(24), fontWeight: 700, color: theme.text }}>{bar.value}%</span>
                  <div style={{ width: '100%', maxWidth: 110, height: `${Math.max(12, bar.value * 0.78)}%`, background: i === bars.length - 1 ? accent : theme.surfaceAlt, border: `${bWidth}px solid ${i === bars.length - 1 ? accent : theme.border}`, borderRadius: 16 }} />
                  <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), color: theme.textMuted }}>{bar.label}</span>
                </div>
              ))}
            </div>
            {slide.body && <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(29), lineHeight: 1.45, color: theme.textMuted, marginTop: 28 }} />}
          </div>
        );
      }

      case 'quote-card':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            <div style={{ ...cardStyle, padding: '68px 56px', position: 'relative' }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 132, lineHeight: 0.6, color: accent, marginBottom: 30 }}>“</div>
              <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(52), fontWeight: 600, fontStyle: 'italic', lineHeight: 1.24, color: theme.text, marginBottom: 34 }} />
              <div style={{ width: 72, height: 4, background: accent, marginBottom: 24 }} />
              <EditableText value={slide.body || `— ${brandKit.name}`} editable={editable} onCommit={(v) => commit({ body: v })} style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(26), color: theme.textMuted, letterSpacing: '0.04em' }} />
            </div>
          </div>
        );

      case 'quote-minimal':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={`“${slide.title.replace(/^[“”"]|[“”"]$/g, '')}”`} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 600, lineHeight: 1.22, letterSpacing: '-0.02em', color: theme.text, marginBottom: 38 }} />
            <EditableText value={slide.body || `— ${brandKit.name}`} editable={editable} onCommit={(v) => commit({ body: v })} style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(25), color: accent, fontWeight: 600 }} />
          </div>
        );

      case 'story-text':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(62), fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em', color: theme.text, marginBottom: 34 }} />
            <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(34), lineHeight: 1.62, color: theme.textMuted }} />
          </div>
        );

      case 'callout-highlight':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <div style={{ borderLeft: `10px solid ${accent}`, paddingLeft: 40, marginBottom: 40 }}>
              <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(62), fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.025em', color: theme.text }} />
            </div>
            <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(33), lineHeight: 1.5, color: theme.textMuted }} />
            {slide.bullets.length > 0 && (
              <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {slide.bullets.slice(0, 3).map((b, i) => (
                  <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center', fontFamily: theme.bodyFont, fontSize: bodySize(28), color: theme.text }}>
                    <span style={{ color: accent, fontWeight: 800 }}>→</span>
                    <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'timeline':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 38 }} />
            <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', paddingLeft: 56, gap: isCompact ? 26 : 36 }}>
              <div style={{ position: 'absolute', left: 17, top: 14, bottom: 14, width: 4, background: theme.border }} />
              {bullets.map((b, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: -56, top: 8, width: 38, height: 38, borderRadius: 999, background: accent, color: '#FFFFFF', fontFamily: theme.monoFont || theme.bodyFont, fontSize: 19, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `4px solid ${bg}` }}>
                    {i + 1}
                  </div>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(31), lineHeight: 1.4, color: theme.text }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'framework-pillars': {
        const pillars = slide.stats?.length
          ? slide.stats.slice(0, 3)
          : [
              { value: '01', label: 'Deep Build' },
              { value: '02', label: 'Shallow Ops' },
              { value: '03', label: 'Rest Buffer' },
            ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(58), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 24 }} />
            {slide.body && <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(29), lineHeight: 1.45, color: theme.textMuted, marginBottom: 38 }} />}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22 }}>
              {pillars.map((p, i) => (
                <div key={i} style={{ ...cardStyle, borderTop: `10px solid ${accent}`, padding: '44px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: isCompact ? 260 : 340 }}>
                  <div style={{ fontFamily: theme.headingFont, fontSize: titleSize(66), fontWeight: 800, color: accent }}>{p.value}</div>
                  <div style={{ fontFamily: theme.headingFont, fontSize: bodySize(31), fontWeight: 700, color: theme.text, lineHeight: 1.2 }}>{p.label}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'framework-matrix':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(54), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 34 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ ...cardStyle, padding: '36px 30px', minHeight: isCompact ? 200 : 240, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: i === 0 ? theme.accentSoft : theme.surface }}>
                  <span style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, color: accent }}>Q{i + 1}</span>
                  <EditableText value={bullets[i] || `Quadrant ${i + 1} insight`} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(28), fontWeight: 600, lineHeight: 1.32, color: theme.text }} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'pyramid-layers':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(56), fontWeight: 700, lineHeight: 1.1, color: theme.text, marginBottom: 42, textAlign: 'center' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: '100%' }}>
              {bullets.slice(0, 4).map((b, i) => (
                <div
                  key={i}
                  style={{
                    width: `${56 + i * 14}%`,
                    padding: '28px 32px',
                    borderRadius: radius,
                    background: i === 0 ? accent : theme.surface,
                    color: i === 0 ? (theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF') : theme.text,
                    border: `${bWidth}px solid ${i === 0 ? accent : theme.border}`,
                    textAlign: 'center',
                    fontFamily: theme.bodyFont,
                    fontSize: bodySize(28),
                    fontWeight: 600,
                  }}
                >
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'cta-card':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            <div style={{ ...cardStyle, background: accent, borderColor: accent, color: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF', padding: '72px 60px' }}>
              <EditableText value={slide.eyebrow} editable={editable} onCommit={(v) => commit({ eyebrow: v })} style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(22), fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.85, marginBottom: 28 }} />
              <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(70), fontWeight: 800, lineHeight: 1.06, letterSpacing: '-0.025em', marginBottom: 28 }} />
              <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.45, opacity: 0.92, marginBottom: 44 }} />
              <div style={{ display: 'inline-block', padding: '22px 38px', borderRadius: 999, background: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF', color: theme.id === 'loud-yellow' ? '#F8DF3A' : accent, fontFamily: theme.bodyFont, fontSize: bodySize(28), fontWeight: 800 }}>
                <EditableText value={slide.ctaText || 'Save & follow for more →'} editable={editable} onCommit={(v) => commit({ ctaText: v })} tag="span" />
              </div>
            </div>
          </div>
        );

      case 'cta-minimal':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 64, color: accent, marginBottom: 26 }}>✦</div>
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(72), fontWeight: 800, lineHeight: 1.08, color: theme.text, marginBottom: 26, maxWidth: '88%' }} />
            <EditableText value={slide.body} editable={editable} onCommit={(v) => commit({ body: v })} tag="p" style={{ fontFamily: theme.bodyFont, fontSize: bodySize(32), lineHeight: 1.46, color: theme.textMuted, maxWidth: '80%', marginBottom: 42 }} />
            <div style={{ borderTop: `2px solid ${accent}`, paddingTop: 22, fontFamily: theme.monoFont || theme.bodyFont, fontSize: bodySize(26), fontWeight: 700, color: accent }}>
              <EditableText value={slide.ctaText || brandKit.signature} editable={editable} onCommit={(v) => commit({ ctaText: v })} tag="span" />
            </div>
          </div>
        );

      case 'cta-summary':
      default:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
            {eyebrowPill}
            <EditableText value={slide.title} editable={editable} onCommit={(v) => commit({ title: v })} tag="h2" style={{ fontFamily: theme.headingFont, fontSize: titleSize(60), fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', color: theme.text, marginBottom: 32 }} />
            <div style={{ ...cardStyle, padding: '38px 40px', marginBottom: 34, display: 'flex', flexDirection: 'column', gap: 22 }}>
              {bullets.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <span style={{ color: accent, fontWeight: 800, fontSize: bodySize(28) }}>★</span>
                  <EditableText value={b} editable={editable} onCommit={(v) => commitBullet(i, v)} style={{ fontFamily: theme.bodyFont, fontSize: bodySize(30), lineHeight: 1.35, color: theme.text }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 36px', borderRadius: Math.min(radius, 999), background: accent, color: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF', fontFamily: theme.bodyFont, fontSize: bodySize(27), fontWeight: 700 }}>
              <EditableText value={slide.ctaText || 'Save this post for your next sprint'} editable={editable} onCommit={(v) => commit({ ctaText: v })} tag="span" />
              <span>→</span>
            </div>
          </div>
        );
    }
  };

  const initials = (brandKit.name || 'CS')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      ref={innerRef}
      style={{
        width: spec.width,
        height: spec.height,
        backgroundColor: bg,
        color: theme.text,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: `${padTop}px ${padX}px ${padBottom}px`,
        boxSizing: 'border-box',
        ...getPatternStyle(theme),
      }}
    >
      {/* Optional editorial frame border */}
      {theme.pattern === 'frame' && (
        <div
          style={{
            position: 'absolute',
            inset: 28,
            border: `${Math.max(1, theme.borderWidth)}px solid ${theme.border}`,
            borderRadius: Math.max(0, radius - 4),
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Top chrome: brand badge + slide number */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 2, minHeight: 54 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {brandKit.showAvatar && (
            brandKit.avatarUrl ? (
              <img
                src={brandKit.avatarUrl}
                alt={brandKit.name}
                style={{ width: 52, height: 52, borderRadius: 999, objectFit: 'cover', border: `2px solid ${theme.border}` }}
              />
            ) : (
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 999,
                  background: accent,
                  color: theme.id === 'loud-yellow' ? '#141412' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: theme.headingFont,
                  fontWeight: 800,
                  fontSize: 22,
                }}
              >
                {initials}
              </div>
            )
          )}
          <div>
            <div style={{ fontFamily: theme.bodyFont, fontSize: 24, fontWeight: 700, color: theme.text, lineHeight: 1.15 }}>
              {brandKit.name}
            </div>
            {brandKit.showHandle && (
              <div style={{ fontFamily: theme.monoFont || theme.bodyFont, fontSize: 19, color: theme.textMuted, lineHeight: 1.2 }}>
                {brandKit.handle}
              </div>
            )}
          </div>
        </div>

        {brandKit.showSlideNumber && (
          <div
            style={{
              fontFamily: theme.monoFont || theme.bodyFont,
              fontSize: 21,
              fontWeight: 600,
              color: theme.textMuted,
              padding: '8px 18px',
              borderRadius: 999,
              border: `1px solid ${theme.border}`,
              background: theme.surface,
            }}
          >
            {String(slideIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </div>
        )}
      </div>

      {/* Main layout content */}
      <div
        ref={contentRef}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 2,
          marginTop: 28,
          marginBottom: 28,
          overflow: 'hidden',
        }}
      >
        {renderLayoutBody()}
      </div>

      {/* Bottom chrome: signature + swipe indicator (NO watermarks!) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1px solid ${theme.border}`,
          paddingTop: 22,
          position: 'relative',
          zIndex: 2,
          minHeight: 48,
        }}
      >
        <div style={{ fontFamily: theme.bodyFont, fontSize: 21, color: theme.textMuted }}>
          {brandKit.showSignature ? brandKit.signature : ''}
        </div>
        {brandKit.showSwipeHint && slideIndex < totalSlides - 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: theme.monoFont || theme.bodyFont, fontSize: 20, fontWeight: 700, color: accent }}>
            <span>SWIPE</span>
            <span>→</span>
          </div>
        )}
      </div>
    </div>
  );
}
