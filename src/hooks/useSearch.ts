import { useState, useEffect } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // 3 & 4: Stale-response prevention & unmount cleanup flag
    let isMounted = true; 

    const fetchResults = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await searchItems(query); // 2: Async search
        
        // 3: Only update if this request is the most recent one
        if (isMounted) {
          setResults(data);
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to fetch results');
          setResults([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    // 1: Debounce (300 ms)
    const debounceTimer = setTimeout(() => {
      fetchResults();
    }, 300);

    // 1 & 4: Cleanup function cancels timer and invalidates old requests
    return () => {
      isMounted = false; 
      clearTimeout(debounceTimer); 
    };
  }, [query]);

  return { query, setQuery, results, isLoading, error }
}