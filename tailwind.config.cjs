module.exports = {
  content: ['./src/**/*.{jsx,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        border: 'var(--border)', input: 'var(--border)', ring: 'var(--accent)',
        background: 'var(--background)', foreground: 'var(--foreground)',
        primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
        secondary: { DEFAULT: 'var(--soft)', foreground: 'var(--foreground)' },
        accent: { DEFAULT: 'var(--soft)', foreground: 'var(--foreground)' },
        muted: { DEFAULT: 'var(--soft)', foreground: 'var(--muted)' },
        card: { DEFAULT: 'var(--card)', foreground: 'var(--foreground)' },
        popover: { DEFAULT: 'var(--card)', foreground: 'var(--foreground)' },
      },
      borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
    },
  },
}
