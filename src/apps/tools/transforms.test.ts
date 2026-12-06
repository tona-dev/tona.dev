import { describe, expect, it } from 'vitest';
import { transforms, type Category } from './transforms';
const run = (category: Category, id: string, input: string, custom = '') => transforms[category].find(t => t.id === id)!.run(input, custom);
describe('text transformations', () => {
  it('removes whitespace including tabs, newlines, and non-breaking spaces', () => expect(run('text', 'spaces', ' a\t b\n c\u00a0')).toBe('abc'));
  it('keeps international letters and numbers when removing punctuation', () => expect(run('text', 'special', '¡Olá, 世界! 123')).toBe('Olá 世界 123'));
  it('removes chosen characters literally, including regex symbols and emoji', () => expect(run('text', 'custom', 'a[b].😀c', '[].😀')).toBe('abc'));
  it('rejects an empty removal set', () => expect(() => run('text', 'custom', 'hello')).toThrow());
  it('normalizes accents', () => expect(run('text', 'accents', 'Crème brûlée')).toBe('Creme brulee'));
  it('handles CRLF as one line break', () => expect(run('text', 'breaks', 'one\r\ntwo')).toBe('one two'));
});
describe('number transformations', () => {
  it('preserves large integers and trailing decimal zeros', () => expect(run('numbers', 'commas', '-12345678901234567890.00100')).toBe('-12,345,678,901,234,567,890.00100'));
  it('supports decimal commas in output', () => expect(run('numbers', 'dots', '12345.67')).toBe('12.345,67'));
  it('supports fractional inputs', () => expect(run('numbers', 'groups', '.25')).toBe('0.25'));
  it('rejects ambiguous separators and non-numeric input', () => {
    for (const input of ['1,234', '12abc', '1.2.3', '   ']) expect(() => run('numbers', 'commas', input)).toThrow();
  });
  it('formats phones without losing country digits', () => expect(run('numbers', 'phone-parentheses', '+52 555 123 4567')).toBe('+52 (555) 123-4567'));
  it('rejects unsupported phone lengths and extensions', () => {
    expect(() => run('numbers', 'phone-dashes', '12345')).toThrow();
    expect(() => run('numbers', 'phone-dashes', '5551234567 ext 123')).toThrow();
  });
});
