import { describe, it, expect } from 'vitest';
import { looksLikeRichText, sanitizeRichText } from './rich-text';

describe('sanitizeRichText', () => {
  it('keeps bold/italic/underline/strike formatting', () => {
    const html = '<p>سلام <strong>bold</strong> <em>it</em> <u>u</u> <s>s</s></p>';
    const out = sanitizeRichText(html);
    expect(out).toContain('<strong>bold</strong>');
    expect(out).toContain('<em>it</em>');
    expect(out).toContain('<u>u</u>');
    expect(out).toContain('<s>s</s>');
  });

  it('preserves safe dir attribute', () => {
    expect(sanitizeRichText('<p><span dir="rtl">متن</span></p>')).toContain(
      'dir="rtl"',
    );
    expect(sanitizeRichText('<span dir="ltr">abc</span>')).toContain(
      'dir="ltr"',
    );
  });

  it('drops unsafe dir values', () => {
    const out = sanitizeRichText('<span dir="rtl; onload=alert(1)">x</span>');
    expect(out).not.toContain('dir=');
    expect(out).not.toContain('onload');
  });

  it('preserves only safe text-align on block tags', () => {
    const out = sanitizeRichText(
      '<p style="text-align: center; color: red">x</p>',
    );
    expect(out).toMatch(/style="text-align:\s*center"/);
    expect(out).not.toContain('color');
  });

  it('removes dangerous elements entirely', () => {
    const out = sanitizeRichText('<p>a</p><script>alert(1)</script>');
    expect(out).not.toContain('script');
    expect(out).not.toContain('alert');
    expect(out).toContain('a');
  });

  it('removes disallowed tags but keeps inner text', () => {
    const out = sanitizeRichText('<b>x</b><marquee>y</marquee>');
    expect(out).not.toContain('marquee');
    expect(out).toContain('x');
    expect(out).toContain('y');
  });

  it('strips event handler attributes', () => {
    const out = sanitizeRichText('<p onclick="evil()">t</p>');
    expect(out).not.toContain('onclick');
    expect(out).toContain('t');
  });

  it('keeps lists', () => {
    const out = sanitizeRichText('<ul><li>one</li><li>two</li></ul>');
    expect(out).toContain('<ul>');
    expect(out).toContain('<li>one</li>');
  });
});

describe('looksLikeRichText', () => {
  it('detects html content', () => {
    expect(looksLikeRichText('<p>سلام</p>')).toBe(true);
    expect(looksLikeRichText('<span dir="rtl">x</span>')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(looksLikeRichText('متن ساده بدون تگ')).toBe(false);
  });
});