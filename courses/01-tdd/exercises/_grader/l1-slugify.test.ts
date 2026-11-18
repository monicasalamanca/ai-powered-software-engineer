import { describe, expect, test } from 'vitest';
import { slugify } from '../src/l1-slugify/index';

describe('slugify: words and characters', () => {
  test.each([
    ['Hello World', 'hello-world'],
    ['HELLO', 'hello'],
    ['Crème Brûlée', 'creme-brulee'],
    ['Café Déjà Vu: The Sequel!', 'cafe-deja-vu-the-sequel'],
    ['Ñandú São Paulo', 'nandu-sao-paulo'],
    ['Top 10 Tips', 'top-10-tips'],
    ['2026', '2026'],
    ['Salt & Pepper', 'salt-and-pepper'],
    ['R&D', 'r-and-d'],
    ['&', 'and'],
    ["Don't Stop", 'dont-stop'],
    ['It’s Fine', 'its-fine'],
    ['3.14 is pi', '3-14-is-pi'],
    ['snake_case', 'snake-case'],
    ['kebab-case', 'kebab-case'],
    ['tabs\tand\nnewlines', 'tabs-and-newlines'],
    ['emoji 🎉 party', 'emoji-party'],
    ['a/b\\c|d', 'a-b-c-d'],
  ])('%j → %j', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe('slugify: separators', () => {
  test('collapses runs of boundaries and trims both ends', () => {
    expect(slugify('  --Hello---World--  ')).toBe('hello-world');
  });
  test('custom single-character separator', () => {
    expect(slugify('Hello World', { separator: '_' })).toBe('hello_world');
  });
  test('custom multi-character separator', () => {
    expect(slugify('Hello World Again', { separator: '--' })).toBe('hello--world--again');
  });
  test('custom separator with & and boundaries', () => {
    expect(slugify(' Salt & Pepper ', { separator: '.' })).toBe('salt.and.pepper');
  });
  test('input hyphens are boundaries even with a custom separator', () => {
    expect(slugify('well-known fact', { separator: '_' })).toBe('well_known_fact');
  });
});

describe('slugify: maxLength', () => {
  test('no truncation when within the limit', () => {
    expect(slugify('hello world', { maxLength: 11 })).toBe('hello-world');
  });
  test('truncates at a word boundary', () => {
    expect(slugify('the quick brown fox', { maxLength: 12 })).toBe('the-quick');
  });
  test('exact fit at a word boundary', () => {
    expect(slugify('the quick brown fox', { maxLength: 9 })).toBe('the-quick');
  });
  test('never ends with the separator', () => {
    expect(slugify('the quick brown fox', { maxLength: 10 })).toBe('the-quick');
  });
  test('hard-cuts a first word longer than the limit', () => {
    expect(slugify('supercalifragilistic', { maxLength: 5 })).toBe('super');
  });
  test('hard-cuts a long first word followed by more words', () => {
    expect(slugify('supercalifragilistic expialidocious', { maxLength: 7 })).toBe('superca');
  });
  test('maxLength of 1', () => {
    expect(slugify('hello', { maxLength: 1 })).toBe('h');
  });
  test('counts multi-character separators', () => {
    expect(slugify('ab cd ef', { separator: '--', maxLength: 7 })).toBe('ab--cd');
    expect(slugify('ab cd ef', { separator: '--', maxLength: 10 })).toBe('ab--cd--ef');
  });
  test('applies after & expansion', () => {
    expect(slugify('salt & pepper', { maxLength: 8 })).toBe('salt-and');
  });
});

describe('slugify: degenerate input', () => {
  test.each(['', '   ', '!!!', '---', "'", '🎉'])('%j → empty string', (input) => {
    expect(slugify(input)).toBe('');
  });
});

describe('slugify: invalid options', () => {
  test.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'maxLength %s throws RangeError',
    (maxLength) => {
      expect(() => slugify('hello', { maxLength })).toThrow(RangeError);
    },
  );
  test.each(['', 'a', 'Z', '1', '-x-'])('separator %j throws RangeError', (separator) => {
    expect(() => slugify('hello', { separator })).toThrow(RangeError);
  });
  test('options are validated even for empty input', () => {
    expect(() => slugify('', { maxLength: 0 })).toThrow(RangeError);
    expect(() => slugify('', { separator: '' })).toThrow(RangeError);
  });
});
