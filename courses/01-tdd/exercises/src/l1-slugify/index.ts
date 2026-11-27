// The contract (exported names and signatures) is fixed: the acceptance suite imports these.
// Everything else (the implementation and every test) is yours to write, test-first.

export interface SlugifyOptions {
  /** Joins words. Default `'-'`. */
  separator?: string;
  /** Maximum length of the result. Integer ≥ 1. Default: unlimited. */
  maxLength?: number;
}

export function slugify(_input: string, _options: SlugifyOptions = {}): string {
  if (_options.maxLength !== undefined && (_options.maxLength < 1 || !Number.isInteger(_options.maxLength))) {
    throw new RangeError('maxLength must be an integer greater than or equal to 1');
  }
  
  if (_options.separator !== undefined && (typeof _options.separator !== 'string' || _options.separator.length === 0 || /[a-zA-Z0-9]/.test(_options.separator))) {
    throw new RangeError('separator must be a non-empty string containing only letters and digits');
  }

  // Check if input has any letters or digits BEFORE expanding '&' to 'and'
  const normalized = _input
    .toLowerCase()
    .normalize('NFD')                         // Split accented characters into base + accent
    .replace(/[\u0300-\u036f]/g, '');         // Remove accent marks

  if (!/[a-z0-9]/.test(normalized)) {
    return '';
  }

  const separator = _options.separator ?? '-';
  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const trimSepRegex = new RegExp(`^(?:${escapedSep})+|(?:${escapedSep})+$`, 'g');

  let slug = normalized
    .trim()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, separator)
    .replace(trimSepRegex, '');

  if (_options.maxLength !== undefined && slug.length > _options.maxLength) {
    if (slug.startsWith(separator, _options.maxLength)) {
      slug = slug.slice(0, _options.maxLength);
    } else {
      const lastSeparator = slug.lastIndexOf(separator, _options.maxLength);
      slug = lastSeparator > 0 ? slug.slice(0, lastSeparator) : slug.slice(0, _options.maxLength);
    }
    slug = slug.replace(trimSepRegex, '');
  }

  return slug;
}