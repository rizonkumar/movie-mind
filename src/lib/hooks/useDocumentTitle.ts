import { useEffect } from 'react';

export function useDocumentTitle(title?: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} · Movie Mind` : 'Movie Mind';
  }, [title]);
}
