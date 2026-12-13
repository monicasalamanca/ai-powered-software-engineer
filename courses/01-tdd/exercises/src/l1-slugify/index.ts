export interface SlugifyOptions {
  separator?: string;
  maxLength?: number;
}

function validateOptions(options: SlugifyOptions): void {
  if (
    options.maxLength !== undefined &&
    (!Number.isInteger(options.maxLength) || options.maxLength < 1)
  ) {
    throw new RangeError('maxLength must be an integer greater than or equal to 1');
  }

  if (
    options.separator !== undefined &&
    (typeof options.separator !== 'string' ||
      options.separator.length === 0 ||
      /[a-zA-Z0-9]/.test(options.separator))
  ) {
    throw new RangeError('separator must be a non-empty string containing no letters or digits');
  }
}

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // Remove diacritics
}

function transformTextIntoSeparatorJoinedWords(
  input: string,
  separator: string,
  trimSepRegex: RegExp,
): string {
  return input
    .trim()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, separator)
    .replace(trimSepRegex, '');
}

function slugTruncate(slug: string, maxLength: number | undefined, separator: string): string {
  if (maxLength === undefined || slug.length <= maxLength) {
    return slug;
  }
  if (slug.startsWith(separator, maxLength)) {
    return slug.slice(0, maxLength);
  }
  const lastSeparator = slug.lastIndexOf(separator, maxLength);
  return lastSeparator > 0 ? slug.slice(0, lastSeparator) : slug.slice(0, maxLength);
}

function extractRegexBuilder(separator: string): RegExp {
  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const trimSepRegex = new RegExp(`^(?:${escapedSep})+|(?:${escapedSep})+$`, 'g');
  return trimSepRegex;
}

export function slugify(input: string, options: SlugifyOptions = {}): string {
  validateOptions(options);
  const normalized = normalize(input);
  const separator = options.separator ?? '-';
  const slug = transformTextIntoSeparatorJoinedWords(
    normalized,
    separator,
    extractRegexBuilder(separator),
  );
  return slugTruncate(slug, options.maxLength, separator);
}
