import { createContext, useContext } from 'react';

/** Null outside the app shell (e.g. the root error screen), where there is no palette to open. */
export const SearchContext = createContext<(() => void) | null>(null);

export const useOpenSearch = () => useContext(SearchContext);
