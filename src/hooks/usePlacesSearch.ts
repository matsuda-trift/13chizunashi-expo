import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CandidateListItem } from '@/components/CandidateList';
import { Coordinate, haversineDistanceMeters } from '@/lib/geo';
import { parseTargetInput } from '@/lib/parseTargetInput';
import { fetchPlaceById, searchPlaces } from '@/lib/places/client';
import { placesSessionToken } from '@/lib/sessionToken';
import { TargetLocation, useTarget } from './useTarget';

export type UsePlacesSearchArgs = {
  origin?: Coordinate | null;
};

type UsePlacesSearchResult = {
  query: string;
  setQuery: (text: string) => void;
  results: CandidateListItem[];
  isLoading: boolean;
  error?: string;
  selectCandidate: (candidate: CandidateListItem) => Promise<void>;
  selectedTarget: TargetLocation | null;
  retry: () => void;
  clearCache: () => void;
};

const buildCacheKey = (query: string, origin?: Coordinate | null) => {
  const lat = origin ? origin.latitude.toFixed(3) : 'na';
  const lng = origin ? origin.longitude.toFixed(3) : 'na';
  return `${query.toLowerCase()}::${lat},${lng}`;
};

const withDistance = (items: CandidateListItem[], origin?: Coordinate | null) => {
  if (!origin) return items;
  return items.map((item) => {
    if (item.distanceMeters || !item.location) {
      return item;
    }
    return {
      ...item,
      distanceMeters: haversineDistanceMeters(origin, item.location),
    };
  });
};

const sortByDistance = (items: CandidateListItem[]) =>
  [...items].sort((a, b) => {
    const distanceA = a.distanceMeters ?? Number.POSITIVE_INFINITY;
    const distanceB = b.distanceMeters ?? Number.POSITIVE_INFINITY;
    return distanceA - distanceB;
  });

const toCandidate = (place: any): CandidateListItem => ({
  id: place.id,
  name: place.name,
  address: place.address,
  location: place.location,
  distanceMeters: place.distanceMeters,
});

export const usePlacesSearch = ({ origin }: UsePlacesSearchArgs): UsePlacesSearchResult => {
  const { target, setTarget } = useTarget();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CandidateListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);

  const cacheRef = useRef<Map<string, CandidateListItem[]>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const originKey = origin ? `${origin.latitude},${origin.longitude}` : 'na';

  const executeSearch = useCallback(
    async (input: string) => {
      const trimmed = input.trim();
      setError(undefined);
      if (!trimmed) {
        setResults([]);
        setIsLoading(false);
        return;
      }

      const cacheKey = buildCacheKey(trimmed, origin);
      if (cacheRef.current.has(cacheKey)) {
        setIsLoading(false);
        setResults(cacheRef.current.get(cacheKey)!);
        return;
      }

      const parsed = parseTargetInput(trimmed);

      if (parsed.type === 'coordinates') {
        const candidate: CandidateListItem = {
          id: `coord:${parsed.coordinates.latitude.toFixed(5)},${parsed.coordinates.longitude.toFixed(5)}`,
          name: '手入力の座標',
          address: `${parsed.coordinates.latitude.toFixed(5)}, ${parsed.coordinates.longitude.toFixed(5)}`,
          location: parsed.coordinates,
        };
        const enriched = sortByDistance(withDistance([candidate], origin));
        cacheRef.current.set(cacheKey, enriched);
        setResults(enriched);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const sessionToken = placesSessionToken.getToken();
        if (parsed.type === 'placeId') {
          const place = await fetchPlaceById(parsed.placeId, sessionToken, controller.signal);
          const enriched = sortByDistance(withDistance([toCandidate(place)], origin));
          cacheRef.current.set(cacheKey, enriched);
          setResults(enriched);
        } else {
          const places = await searchPlaces(trimmed, {
            location: origin ?? undefined,
            sessionToken,
          }, controller.signal);
          const enriched = sortByDistance(
            withDistance(
              places.map((place) =>
                toCandidate({
                  id: place.id,
                  name: place.name,
                  address: place.address,
                  location: place.location,
                  distanceMeters: place.distanceMeters,
                }),
              ),
              origin,
            ),
          );
          cacheRef.current.set(cacheKey, enriched);
          setResults(enriched);
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          return;
        }
        const message = err instanceof Error ? err.message : 'Places API リクエストに失敗しました';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [origin],
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => {
      executeSearch(query);
    }, 200);
    return () => clearTimeout(handle);
  }, [executeSearch, originKey, query, refreshKey]);

  const selectCandidate = useCallback(
    async (candidate: CandidateListItem) => {
      if (!candidate.location) {
        try {
          const detail = await fetchPlaceById(candidate.id, placesSessionToken.getToken());
          candidate = toCandidate(detail);
        } catch (err) {
          const message = err instanceof Error ? err.message : '候補の詳細取得に失敗しました';
          setError(message);
          return;
        }
      }

      setTarget({
        id: candidate.id,
        name: candidate.name,
        address: candidate.address,
        location: candidate.location!,
      });
      placesSessionToken.reset();
    },
    [setTarget],
  );

  const retry = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
    abortRef.current?.abort();
    setResults([]);
  }, []);

  return useMemo(
    () => ({
      query,
      setQuery,
      results,
      isLoading,
      error,
      selectCandidate,
      selectedTarget: target,
      retry,
      clearCache,
    }),
    [clearCache, error, isLoading, query, results, retry, selectCandidate, target],
  );
};
