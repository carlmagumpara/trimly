import { twMerge } from 'tailwind-merge';

/**
 * Merge conditional Tailwind class names, letting later utilities win.
 * @param {...(string | false | null | undefined)} classes
 * @returns {string}
 */
export function cn(...classes) {
  return twMerge(classes.filter(Boolean).join(' '));
}
