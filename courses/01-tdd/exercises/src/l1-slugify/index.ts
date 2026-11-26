// The contract (exported names and signatures) is fixed: the acceptance suite imports these.
// Everything else (the implementation and every test) is yours to write, test-first.

export interface SlugifyOptions {
  /** Joins words. Default `'-'`. */
  separator?: string;
  /** Maximum length of the result. Integer ≥ 1. Default: unlimited. */
  maxLength?: number;
}

export function slugify(_input: string, _options: SlugifyOptions = {}): string {
  const separator = _options.separator ?? '-';
  // Remove all non-alphanumeric characters from start and end, and normalize spaces/underscores/hyphens to separator
  let slug = _input
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, separator) // Replace non-alphanumeric with separator
    .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), ''); // Trim separator from ends

  // If the result is empty or only separators, return ''
  if (!slug || /^[^a-z0-9]+$/.test(slug)) {
    return '';
  }
  return slug;
}