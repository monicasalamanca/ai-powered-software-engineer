import { expect, test } from 'vitest';
import { slugify } from './index';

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

test('Letters a–z and digits 0–9 are kept', () => {
  expect(slugify('Hello123World')).toBe('hello123world');
});

test('accents and apostrophes are all removed', () => {
  expect(slugify('Café')).toBe('cafe');
  expect(slugify('naïve')).toBe('naive');
  expect(slugify("O'Connor")).toBe('oconnor');
  expect(slugify("it's")).toBe('its');
  expect(slugify('é')).toBe('e');
});

test("Apostrophes (` and ') are removed without splitting the word", () => {
  expect(slugify("don't")).toBe('dont');
  expect(slugify("it's")).toBe('its');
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

test.each([
  ['Hello World', { maxLength: 5 }, 'hello'],
  ['Hello World', { maxLength: 6 }, 'hello'],
  ['Hello World', { maxLength: 7 }, 'hello'],
  ['Hello World', { maxLength: 8 }, 'hello'],
  ['Hello World', { maxLength: 9 }, 'hello'],
])('slugify truncates at a word boundary to maxLength (%s, %o)', (input, options, expected) => {
  expect(slugify(input, options)).toBe(expected);
});

test.each([
  ['Hello World', { maxLength: 1 }, 'h'],
  ['Hello World', { maxLength: 2 }, 'he'],
  ['Hello World', { maxLength: 3 }, 'hel'],
  ['Hello World', { maxLength: 4 }, 'hell'],
])('slugify truncates hard to maxLength (%s, %o)', (input, options, expected) => {
  expect(slugify(input, options)).toBe(expected);
});

test('maxLength that is not an integer ≥ 1 throws a RangeError', () => {
  expect(() => slugify('Hello World', { maxLength: 0 })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: NaN })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: -1 })).toThrow(RangeError);
  expect(() => slugify('Hello World', { maxLength: 3.14 })).toThrow(RangeError);
});

test('after ampersand expansion, the result is truncated to maxLength', () => {
  expect(slugify('salt & pepper', { maxLength: 8 })).toBe('salt-and');
});

test('options.separator defaults to `-`', () => {
  expect(slugify('Hello World', { separator: '-' })).toBe('hello-world');
});

test('Ampersands are expanded to "and"', () => {
  expect(slugify('&')).toBe('and');
  expect(slugify('Salt & Pepper')).toBe('salt-and-pepper');
  expect(slugify('Salt & Pepper', { separator: '_' })).toBe('salt_and_pepper');
  expect(slugify('Salt & Pepper', { separator: '.' })).toBe('salt.and.pepper');
});

test('Multi-character separators are allowed', () => {
  expect(slugify('Hello World', { separator: '_' })).toBe('hello_world');
  expect(slugify('Hello World', { separator: '---' })).toBe('hello---world');
  expect(slugify('Hello World!', { separator: '..' })).toBe('hello..world');
  expect(slugify('Hello   World', { separator: '_' })).toBe('hello_world');
  expect(slugify(' Salt & Pepper ', { separator: '.' })).toBe('salt.and.pepper');
});

test("separator that's empty, or that contains a letter or digit (a–z, A–Z, 0–9) throws a RangeError", () => {
  expect(() => slugify('Hello World', { separator: '' })).toThrow(RangeError);
  expect(() => slugify('Hello World', { separator: 'a' })).toThrow(RangeError);
  expect(() => slugify('Hello World', { separator: '0' })).toThrow(RangeError);
});
