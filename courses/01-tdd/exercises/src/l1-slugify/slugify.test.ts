import { expect, test } from 'vitest';
import { slugify } from './index';

test('Ampersands are expanded to "and"', () => {
  expect(slugify('&')).toBe('and');
  expect(slugify('Salt & Pepper')).toBe('salt-and-pepper');
  expect(slugify('Salt & Pepper', { separator: '_' })).toBe('salt_and_pepper');
  expect(slugify('Salt & Pepper', { separator: '.' })).toBe('salt.and.pepper');
});

test('Non alphanumeric inputs are converted to an empty string', () => {
  expect(slugify('!@#$%^*()')).toBe('');
  expect(slugify('')).toBe('');
  expect(slugify('   ')).toBe('');
});

test('the output should be lowercase', () => {
  expect(slugify('Hello')).toBe('hello');
  expect(slugify('WORLD')).toBe('world');
  expect(slugify('TeStInG')).toBe('testing');
});

test('two words are joined by a dash', () => {
  expect(slugify('Hello World')).toBe('hello-world');
  expect(slugify('Hello   World')).toBe('hello-world');
  expect(slugify('Hello-World')).toBe('hello-world');
  expect(slugify('Hello_World')).toBe('hello-world');
});

test('boundaries are defaulted to stripping whitespace and joining words by a dash', () => {
  expect(slugify('Hello, World!')).toBe('hello-world');
  expect(slugify('  Hello World  ')).toBe('hello-world');
  expect(slugify('---Hello---World---')).toBe('hello-world');
});

test('accents and apostrophes are all removed', () => {
  expect(slugify('Café')).toBe('cafe');
  expect(slugify('naïve')).toBe('naive');
  expect(slugify("O'Connor")).toBe('oconnor');
  expect(slugify("it's")).toBe('its');
  expect(slugify('é')).toBe('e');
});

test('Letters a–z and digits 0–9 are kept', () => {
  expect(slugify('Hello123World')).toBe('hello123world');
});

test("Apostrophes (` and ') are removed without splitting the word", () => {
  expect(slugify("don't")).toBe('dont');
  expect(slugify("it's")).toBe('its');
});

test('options.separator defaults to `-`', () => {
  expect(slugify('Hello World', { separator: '-' })).toBe('hello-world');
});

test('Multi-character separators are allowed', () => {
  expect(slugify('Hello World', { separator: '_' })).toBe('hello_world');
  expect(slugify('Hello World', { separator: '---' })).toBe('hello---world');
  expect(slugify('Hello World!', { separator: '..' })).toBe('hello..world');
  expect(slugify('Hello   World', { separator: '_' })).toBe('hello_world');
  expect(slugify(' Salt & Pepper ', { separator: '.' })).toBe('salt.and.pepper');
});

test('Truncation happens at a word boundary, and the result never ends with a separator', () => {
  expect(slugify('Hello World', { maxLength: 5 })).toBe('hello');
  expect(slugify('Hello World', { maxLength: 6 })).toBe('hello');
  expect(slugify('Hello World', { maxLength: 7 })).toBe('hello');
  expect(slugify('Hello World', { maxLength: 8 })).toBe('hello');
  expect(slugify('Hello World', { maxLength: 9 })).toBe('hello');
});

test('If even the first word is longer than maxLength, it is cut hard', () => {
  expect(slugify('Hello World', { maxLength: 1 })).toBe('h');
  expect(slugify('Hello World', { maxLength: 2 })).toBe('he');
  expect(slugify('Hello World', { maxLength: 3 })).toBe('hel');
  expect(slugify('Hello World', { maxLength: 4 })).toBe('hell');
});

test('maxLength that is not an integer ≥ 1 throws a RangeError', () => {
  expect(() => slugify('Hello World', { maxLength: 0 })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: NaN })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: -1 })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: 3.14 })).toThrow(RangeError);
});

test("separator that's empty, or that contains a letter or digit (a–z, A–Z, 0–9) throws a RangeError", () => {
  expect(() => slugify('Hello World', { separator: '' })).toThrow(RangeError);
  expect(() => slugify('Hello World', { separator: 'a' })).toThrow(RangeError);
  expect(() => slugify('Hello World', { separator: '0' })).toThrow(RangeError);
});

test('applies after ampersand expansion', () => {
  expect(slugify('salt & pepper', { maxLength: 8 })).toBe('salt-and');
});
