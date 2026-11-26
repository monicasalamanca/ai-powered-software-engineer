import { expect, test } from 'vitest';
import { slugify } from './index';

test('No letter or digit in input gives an empty string', () => {
  expect(slugify('!@#$%^&*()')).toBe('');
  expect(slugify('')).toBe('');
  expect(slugify('   ')).toBe('');
});

test('the result should be lowecase', () => {
  expect(slugify('Hello')).toBe('hello');
  expect(slugify('WORLD')).toBe('world');
  expect(slugify('TeStInG')).toBe('testing');
});

test('two words are joined by a separator', () => {
  expect(slugify('Hello World')).toBe('hello-world');
  expect(slugify('Hello   World')).toBe('hello-world');
  expect(slugify('Hello-World')).toBe('hello-world');
  expect(slugify('Hello_World')).toBe('hello-world');
});

test('boundaries are handled correctly', () => {
  expect(slugify('Hello, World!')).toBe('hello-world');
  expect(slugify('  Hello World  ')).toBe('hello-world');
  expect(slugify('---Hello---World---')).toBe('hello-world');
});