export interface SlugifyOptions {
  separator?: string;
  maxLength?: number;
}

export function slugify(input: string, options: SlugifyOptions = {}): string {
  if (
    options.maxLength !== undefined &&
    (options.maxLength < 1 || !Number.isInteger(options.maxLength))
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
  
  // Normalize the input string to remove accents and convert to lowercase
  const normalized = input
  .toLowerCase()
  .normalize('NFD') // Split accented characters into base + accent
  .replace(/[\u0300-\u036f]/g, ''); // Remove accent marks
  
  // // Check if input has any letters or digits BEFORE expanding '&' to 'and'
  // if (!/[a-z0-9]/.test(normalized)) {
  //   return '';
  // }

  const separator = options.separator ?? '-';
  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const trimSepRegex = new RegExp(`^(?:${escapedSep})+|(?:${escapedSep})+$`, 'g');

  let slug = normalized
    .trim()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, separator)
    .replace(trimSepRegex, '');

  if (options.maxLength !== undefined && slug.length > options.maxLength) {
    if (slug.startsWith(separator, options.maxLength)) {
      slug = slug.slice(0, options.maxLength);
    } else {
      const lastSeparator = slug.lastIndexOf(separator, options.maxLength);
      slug = lastSeparator > 0 ? slug.slice(0, lastSeparator) : slug.slice(0, options.maxLength);
    }
    slug = slug.replace(trimSepRegex, '');
  }

  return slug;
}
