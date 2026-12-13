import { Share08Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Button } from './Button';
import type { ButtonVariant } from './buttonStyles';

/** Native share sheet where available, otherwise copies the link and confirms it. */
export function ShareButton({ title, variant = 'secondary' }: { title: string; variant?: ButtonVariant }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href.replace(/[?&]play=[^&]*/, '');
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* the user closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size="icon"
        icon={copied ? Tick02Icon : Share08Icon}
        aria-label={copied ? 'Link copied' : `Share ${title}`}
        title={copied ? 'Link copied' : 'Share'}
        onClick={() => void share()}
      />
      <span className="sr-only" aria-live="polite">
        {copied ? 'Link copied' : ''}
      </span>
    </>
  );
}
