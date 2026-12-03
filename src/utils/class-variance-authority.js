/**
 * Simple clsx + tailwind-merge implementation
 * Avoids adding tailwind-merge as a dependency
 */
export function cn(...inputs) {
  return inputs.filter(Boolean).join(' ')
}