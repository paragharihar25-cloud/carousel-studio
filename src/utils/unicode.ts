// Client-side Unicode text formatter for LinkedIn, Instagram, X, and Threads

export type UnicodeStyle =
  | 'bold'
  | 'italic'
  | 'boldItalic'
  | 'monospace'
  | 'underline'
  | 'strikethrough'
  | 'sansBold'
  | 'sansItalic'
  | 'plain';

function mapChars(text: string, upperStart: number, lowerStart: number, digitStart?: number): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCodePoint(upperStart + (code - 65));
      }
      if (code >= 97 && code <= 122) {
        return String.fromCodePoint(lowerStart + (code - 97));
      }
      if (digitStart !== undefined && code >= 48 && code <= 57) {
        return String.fromCodePoint(digitStart + (code - 48));
      }
      return ch;
    })
    .join('');
}

function addCombining(text: string, mark: string): string {
  return Array.from(text)
    .map((ch) => (ch === '\n' || ch === '\r' || ch === ' ' ? ch : ch + mark))
    .join('');
}

// Strip combining characters and fold styled mathematical alphabets back to ASCII
export function stripUnicodeFormatting(text: string): string {
  const cleaned = text.replace(/[\u0332\u0336\u0335\u0337]/g, '');
  return Array.from(cleaned)
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      // Serif bold A-Z / a-z / 0-9
      if (cp >= 0x1d400 && cp <= 0x1d419) return String.fromCharCode(65 + cp - 0x1d400);
      if (cp >= 0x1d41a && cp <= 0x1d433) return String.fromCharCode(97 + cp - 0x1d41a);
      if (cp >= 0x1d7ce && cp <= 0x1d7d7) return String.fromCharCode(48 + cp - 0x1d7ce);
      // Serif italic
      if (cp >= 0x1d434 && cp <= 0x1d44d) return String.fromCharCode(65 + cp - 0x1d434);
      if (cp >= 0x1d44e && cp <= 0x1d467) return String.fromCharCode(97 + cp - 0x1d44e);
      if (cp === 0x210e) return 'h';
      // Bold italic
      if (cp >= 0x1d468 && cp <= 0x1d481) return String.fromCharCode(65 + cp - 0x1d468);
      if (cp >= 0x1d482 && cp <= 0x1d49b) return String.fromCharCode(97 + cp - 0x1d482);
      // Sans bold
      if (cp >= 0x1d5d4 && cp <= 0x1d5ed) return String.fromCharCode(65 + cp - 0x1d5d4);
      if (cp >= 0x1d5ee && cp <= 0x1d607) return String.fromCharCode(97 + cp - 0x1d5ee);
      if (cp >= 0x1d7ec && cp <= 0x1d7f5) return String.fromCharCode(48 + cp - 0x1d7ec);
      // Sans italic
      if (cp >= 0x1d608 && cp <= 0x1d621) return String.fromCharCode(65 + cp - 0x1d608);
      if (cp >= 0x1d622 && cp <= 0x1d63b) return String.fromCharCode(97 + cp - 0x1d622);
      // Sans bold italic
      if (cp >= 0x1d63c && cp <= 0x1d655) return String.fromCharCode(65 + cp - 0x1d63c);
      if (cp >= 0x1d656 && cp <= 0x1d66f) return String.fromCharCode(97 + cp - 0x1d656);
      // Monospace
      if (cp >= 0x1d670 && cp <= 0x1d689) return String.fromCharCode(65 + cp - 0x1d670);
      if (cp >= 0x1d68a && cp <= 0x1d6a3) return String.fromCharCode(97 + cp - 0x1d68a);
      if (cp >= 0x1d7f6 && cp <= 0x1d7ff) return String.fromCharCode(48 + cp - 0x1d7f6);
      return ch;
    })
    .join('');
}

export function formatUnicode(input: string, style: UnicodeStyle): string {
  const plain = stripUnicodeFormatting(input);
  switch (style) {
    case 'bold':
      return mapChars(plain, 0x1d5d4, 0x1d5ee, 0x1d7ec);
    case 'italic':
      return mapChars(plain, 0x1d608, 0x1d622);
    case 'boldItalic':
      return mapChars(plain, 0x1d63c, 0x1d656);
    case 'sansBold':
      return mapChars(plain, 0x1d400, 0x1d41a, 0x1d7ce);
    case 'sansItalic':
      return Array.from(plain)
        .map((ch) => {
          if (ch === 'h') return 'ℎ';
          const code = ch.charCodeAt(0);
          if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d434 + code - 65);
          if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d44e + code - 97);
          return ch;
        })
        .join('');
    case 'monospace':
      return mapChars(plain, 0x1d670, 0x1d68a, 0x1d7f6);
    case 'underline':
      return addCombining(plain, '\u0332');
    case 'strikethrough':
      return addCombining(plain, '\u0336');
    case 'plain':
    default:
      return plain;
  }
}

export const UNICODE_STYLES: { id: UnicodeStyle; label: string; sample: string }[] = [
  { id: 'bold', label: 'Bold', sample: formatUnicode('Bold', 'bold') },
  { id: 'italic', label: 'Italic', sample: formatUnicode('Italic', 'italic') },
  { id: 'boldItalic', label: 'Bold Italic', sample: formatUnicode('Bold Italic', 'boldItalic') },
  { id: 'underline', label: 'Underline', sample: formatUnicode('Underline', 'underline') },
  { id: 'strikethrough', label: 'Strikethrough', sample: formatUnicode('Strike', 'strikethrough') },
  { id: 'monospace', label: 'Monospace', sample: formatUnicode('Mono', 'monospace') },
  { id: 'sansBold', label: 'Serif Bold', sample: formatUnicode('Serif', 'sansBold') },
  { id: 'plain', label: 'Clear Format', sample: 'Plain' },
];
