// The contract (exported names and signatures) is fixed: the acceptance suite imports these.
// Everything else (the implementation and every test) is yours to write, test-first.

export interface SlugifyOptions {
  /** Joins words. Default `'-'`. */
  separator?: string;
  /** Maximum length of the result. Integer ≥ 1. Default: unlimited. */
  maxLength?: number;
}

export function slugify(_input: string, _options: SlugifyOptions = {}): string {
  if (/^[^a-zA-Z0-9]*$/.test(_input) || _input === '' || _input === '   ') {
    return '';
  } else if (/^[a-zA-Z0-9]+$/.test(_input)) {
    return _input.toLowerCase();
  } else if (/^[a-zA-Z0-9]+([ -_]+[a-zA-Z0-9]+)+$/.test(_input)) {
    const separator = _options.separator ?? '-';
    return _input
      .toLowerCase()
      .replace(/([ -_]+)/g, separator)
      .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), '');
  } else if (/^[^a-zA-Z0-9]*[a-zA-Z0-9]+([ -_]+[a-zA-Z0-9]+)+[^a-zA-Z0-9]*$/.test(_input)) {
    const separator = _options.separator ?? '-';
    return _input
      .toLowerCase()
      .replace(/([ -_]+)/g, separator)
      .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), '');
  } else {
    throw new Error('Not implemented');
  }
}