'use client';

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { type Area, type Category } from '@/types';

interface HomeData {
  categories: Category[];
  areas: Area[];
  isLoading: boolean;
}

// Module-level promise cache — shared across all components in the same
// browser page so the API is called only once even when multiple components
// call useHomeData().
let dataPromise: Promise<{ categories: Category[]; areas: Area[] }> | null = null;

function getHomeData() {
  if (!dataPromise) {
    dataPromise = Promise.all([
      api.get<Category[]>('/categories'),
      api.get<Area[]>('/cities'),
    ]).then(([catsRes, citiesRes]) => ({
      categories: catsRes.data,
      areas: citiesRes.data,
    }));
  }
  return dataPromise;
}

/**
 * Fetches categories & areas using the shared axios instance (reads
 * NEXT_PUBLIC_API_URL and attaches the JWT token).
 *
 * The fetch is module-level cached — calling this hook from multiple
 * components on the same page triggers only ONE network request.
 */
export function useHomeData(): HomeData {
  const [data, setData] = useState<{ categories: Category[]; areas: Area[] }>({
    categories: [],
    areas: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getHomeData()
      .then((result) => {
        if (!cancelled) {
          setData(result);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch categories / areas', err);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { ...data, isLoading };
}
