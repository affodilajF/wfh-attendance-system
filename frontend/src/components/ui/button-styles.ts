export type ButtonVariant = 'primary' | 'secondary' | 'danger';

export const buttonBaseClass =
  'inline-flex h-10 items-center justify-center gap-2 rounded-control px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-accent/40 bg-accent-tint text-accent hover:bg-accent/15',
  danger: 'bg-danger text-white hover:bg-danger/90',
};
