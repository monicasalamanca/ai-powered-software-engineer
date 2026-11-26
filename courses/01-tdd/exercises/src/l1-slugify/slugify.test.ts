import { expect, test } from 'vitest';
import { slugify } from './index';

// Degenerate test cases for slugify function
test('No letter or digit in input gives an empty string', () => {
  expect(slugify('!@#$%^&*()')).toBe('');
  expect(slugify('')).toBe('');
  expect(slugify('   ')).toBe('');
});

