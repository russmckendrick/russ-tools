import { Toaster as Sonner } from 'sonner';

export function Toaster(props) {
  return (
    <Sonner
      theme="system"
      position="bottom-right"
      closeButton
      toastOptions={{
        style: {
          '--normal-bg': 'var(--color-surface-raised)',
          '--normal-border': 'var(--color-rule)',
          '--normal-text': 'var(--color-on-surface)',
          '--normal-bg-hover': 'var(--color-surface-inset)',
          '--normal-border-hover': 'var(--color-outline-strong)',
          '--border-radius': 'var(--radius-lg)',
          fontFamily: 'var(--font-sans)',
        },
        classNames: {
          title: 'text-body-sm font-medium',
          description: 'text-body-sm text-on-surface-muted!',
          actionButton: 'bg-primary text-on-primary',
          cancelButton: 'border border-outline-strong bg-surface-raised text-on-surface',
          closeButton:
            "border-outline bg-surface-inset text-on-surface-muted after:absolute after:-inset-2.5 after:content-['']",
          success: '[&_[data-icon]]:text-success',
          error: '[&_[data-icon]]:text-danger',
          warning: '[&_[data-icon]]:text-warning',
          info: '[&_[data-icon]]:text-info',
        },
      }}
      {...props}
    />
  );
}

export default Toaster;
