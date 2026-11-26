import { expect, test } from 'vitest';
import { slugify } from './index';

// Degenerate test cases for slugify function
test('No letter or digit in input gives an empty string', () => {
  expect(slugify('!@#$%^&*()')).toBe('');
  expect(slugify('')).toBe('');
  expect(slugify('   ')).toBe('');
});

// A single word
test('the result should be lowecase', () => {
  expect(slugify('Hello')).toBe('hello');
  expect(slugify('WORLD')).toBe('world');
  expect(slugify('TeStInG')).toBe('testing');
});