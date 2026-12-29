import { useRef, useState } from 'react';
import { Check, Copy, Eraser } from 'lucide-react';
import { formatUnicode, UNICODE_STYLES, type UnicodeStyle } from '../../utils/unicode';
import { useStudioStore } from '../../store/useStudioStore';

export function UnicodeFormatterTool() {
  const { toast } = useStudioStore();
  const [text, setText] = useState(
    'Most creators spend 80% of their time on design.\n\nThe top 1% spend 80% on their hook and clarity.'
  );
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyStyle = (style: UnicodeStyle) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const before = text.slice(0, start);
      const selected = text.slice(start, end);
      const after = text.slice(end);
      const next = before + formatUnicode(selected, style) + after;
      setText(next);
    } else {
      setText(formatUnicode(text, style));
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Formatted Unicode text copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Social Unicode Text Formatter</h2>
        <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
          Select any words (or leave unselected to style the whole post) for LinkedIn, Instagram, X, and Threads.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {UNICODE_STYLES.map((st) => (
          <button
            key={st.id}
            onClick={() => applyStyle(st.id)}
            className="ui-btn-secondary flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            {st.id === 'plain' && <Eraser className="h-3.5 w-3.5" />}
            <span>{st.sample}</span>
          </button>
        ))}
      </div>

      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        className="ui-input w-full p-4 text-sm leading-relaxed"
        placeholder="Type or paste your social caption here…"
      />

      <div className="flex items-center justify-between">
        <span className="font-mono text-xs" style={{ color: 'var(--ui-muted)' }}>
          {text.length} characters
        </span>
        <button onClick={handleCopy} className="ui-btn-primary flex items-center gap-2 px-4 py-2 text-xs">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Formatted Text'}
        </button>
      </div>
    </div>
  );
}
