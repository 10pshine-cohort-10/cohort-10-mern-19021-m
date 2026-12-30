import { htmlToText } from '../../utils/htmlToText';

describe('htmlToText', () => {
  it('returns an empty string for empty input', () => {
    expect(htmlToText(null)).toBe('');
    expect(htmlToText(undefined)).toBe('');
    expect(htmlToText('')).toBe('');
  });

  it('removes HTML tags', () => {
    expect(htmlToText('<p>Hello</p>')).toBe('Hello');
  });

  it('adds spaces between block elements', () => {
    expect(htmlToText('<p>Hello</p><p>World</p>')).toBe('Hello World');
  });

  it('converts line breaks into spaces', () => {
    expect(htmlToText('Hello<br>World')).toBe('Hello World');
  });

  it('handles list items with spaces', () => {
    expect(htmlToText('<ul><li>One</li><li>Two</li></ul>')).toBe('One Two');
  });

  it('does not add spaces around inline elements', () => {
    expect(htmlToText('<p>He<strong>llo</strong></p>')).toBe('Hello');
  });

  it('normalizes extra spaces and newlines', () => {
    expect(htmlToText('<p>  a   b \n c </p>')).toBe('a b c');
  });

  it('decodes HTML entities', () => {
    expect(htmlToText('<p>Tom &amp; Jerry</p>')).toBe('Tom & Jerry');
  });

  it('removes scripts and unsafe image elements', () => {
    expect(htmlToText('<p>Safe</p><script>alert(1)</script>')).toBe('Safe');
    expect(htmlToText('<img src="x" onerror="alert(1)">')).toBe('');
  });

  it('handles headings and div elements', () => {
    expect(htmlToText('<h1>Title</h1><div>Body</div>')).toBe('Title Body');
  });
});
