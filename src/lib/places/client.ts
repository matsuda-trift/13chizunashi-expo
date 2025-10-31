import { Coordinate } from '../geo';
import { detailsFieldMask, searchFieldMask } from '../fieldMask';

const API_BASE = 'https://places.googleapis.com/v1';

const getApiKey = () => {
  const key = process.env.EXPO_PUBLIC_PLACES_API_KEY;
  if (!key) {
    throw new Error('EXPO_PUBLIC_PLACES_API_KEY is not set');
  }
  return key;
};

const buildHeaders = (fieldMask: string, sessionToken?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': getApiKey(),
    'X-Goog-FieldMask': fieldMask,
  };
  if (sessionToken) {
    headers['X-Goog-Places-Session-Token'] = sessionToken;
  }
  return headers;
};

export type PlaceCandidate = {
  id: string;
  name: string;
  address: string;
  location: Coordinate;
  distanceMeters?: number;
};

const sanitizePlacesFailure = (response: Response) =>
  new Error(`Places request failed (${response.status})`);

export const searchPlaces = async (
  query: string,
  options: {
    location?: Coordinate;
    sessionToken: string;
  },
  signal?: AbortSignal,
): Promise<PlaceCandidate[]> => {
  const body = {
    textQuery: query,
    languageCode: 'ja',
    regionCode: 'JP',
    locationBias: options.location
      ? {
          circle: {
            center: {
              latitude: options.location.latitude,
              longitude: options.location.longitude,
            },
            radius: 30_000,
          },
        }
      : undefined,
  };

  const response = await fetch(`${API_BASE}/places:searchText`, {
    method: 'POST',
    headers: buildHeaders(searchFieldMask, options.sessionToken),
    body: JSON.stringify(body),
    signal,
    credentials: 'omit',
  });

  if (!response.ok) {
    throw sanitizePlacesFailure(response);
  }

  const json = await response.json();
  const places = json.places ?? [];

  return places.map((place: any) => ({
    id: place.id,
    name: place.displayName?.text ?? '名称不明',
    address: place.shortFormattedAddress ?? place.formattedAddress ?? '',
    location: {
      latitude: place.location?.latitude,
      longitude: place.location?.longitude,
    },
    distanceMeters: place.distanceMeters,
  }));
};

export const fetchPlaceById = async (id: string, sessionToken: string, signal?: AbortSignal) => {
  const response = await fetch(
    `${API_BASE}/places/${encodeURIComponent(id)}?languageCode=ja&regionCode=JP`,
    {
      headers: buildHeaders(detailsFieldMask, sessionToken),
      signal,
      credentials: 'omit',
    },
  );

  if (!response.ok) {
    throw sanitizePlacesFailure(response);
  }

  const place = await response.json();
  return {
    id: place.id,
    name: place.displayName?.text ?? '名称不明',
    address: place.formattedAddress ?? '',
    location: {
      latitude: place.location?.latitude,
      longitude: place.location?.longitude,
    },
  };
};
