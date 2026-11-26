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
  
  const separator = _options.separator ?? '-';
  // Remove all non-alphanumeric characters from start and end, and normalize spaces/underscores/hyphens to separator
  let slug = _input
    .toLowerCase()
    .normalize('NFD')                   // Split accented characters into base + accent
    .replace(/[\u0300-\u036f]/g, '')    // Remove accent marks
    .toLowerCase()                      // Convert to lowercase
    .trim()                             // Remove leading/trailing spaces
    .replace(/['’]/g, '')               // Remove straight and curly apostrophes
    .replace(/[^a-z0-9]+/g, '-')        // Replace spaces and other symbols with hyphens
    .replace(/^-+|-+$/g, '')            // Remove leading or trailing hyphens
    .replace(/[^a-z0-9]+/gi, separator) // Replace non-alphanumeric with separator
    .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), ''); // Trim separator from ends

  // If the result is empty or only separators, return ''
  if (!slug || /^[^a-z0-9]+$/.test(slug)) {
    return '';
  }

  // If maxLength is specified, truncate to the last full word within maxLength
  if (_options.maxLength && slug.length > _options.maxLength) {
    if (slug[_options.maxLength] === separator) {
      slug = slug.slice(0, _options.maxLength);
    }
    const lastSeparator = slug.lastIndexOf(separator, _options.maxLength);
    slug = lastSeparator > 0 ? slug.slice(0, lastSeparator) : slug.slice(0, _options.maxLength);
  }

  return slug;
}