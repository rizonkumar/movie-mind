import { useEffect } from 'react';
import { useAppDispatch } from '@/store';
import { historyActions, type ViewedItem } from '@/store/historySlice';

/** Adds a page to "recently viewed" once its data has loaded. */
export function useRecordView(item: ViewedItem | null): void {
  const dispatch = useAppDispatch();
  const key = item ? `${item.mediaType}-${item.id}` : null;
  useEffect(() => {
    if (item) dispatch(historyActions.viewed(item));
    // Record once per page, not on every re-render of the same item.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dispatch]);
}
