import { Coordinate } from './geo';

export type ParsedTarget =
  | { type: 'coordinates'; coordinates: Coordinate }
  | { type: 'placeId'; placeId: string }
  | { type: 'text'; text: string };

const COORD_REGEX = /(-?\d{1,3}\.\d+|[-+]?\d{1,3})(?:[^\d-]+)(-?\d{1,3}\.\d+|[-+]?\d{1,3})/;
const PLACE_LINK_REGEX = /https?:\/\/(?:www\.)?google\.[^\s]+\/maps\/place\/[^/?]+\/data=.*!4m5!3m4!1s([^!]+)!/;
const MAP_AT_REGEX = /@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+),/;

const clampLat = (lat: number) => Math.max(-90, Math.min(90, lat));
const clampLng = (lng: number) => {
  if (lng < -180 || lng > 180) {
    return ((lng + 180) % 360) - 180;
  }
  return lng;
};

const parseCoords = (input: string): Coordinate | null => {
  const match = input.trim().match(COORD_REGEX);
  if (!match) return null;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

  return {
    latitude: clampLat(latitude),
    longitude: clampLng(longitude),
  };
};

export const parseTargetInput = (raw: string): ParsedTarget => {
  const input = raw.trim();
  if (!input) {
    return { type: 'text', text: '' };
  }

  const placeLink = PLACE_LINK_REGEX.exec(input);
  if (placeLink?.[1]) {
    return { type: 'placeId', placeId: placeLink[1] };
  }

  const mapAt = MAP_AT_REGEX.exec(input);
  if (mapAt?.[1] && mapAt?.[2]) {
    const latitude = Number(mapAt[1]);
    const longitude = Number(mapAt[2]);
    if (!Number.isNaN(latitude) && !Number.isNaN(longitude)) {
      return {
        type: 'coordinates',
        coordinates: { latitude, longitude },
      };
    }
  }

  const coordinates = parseCoords(input);
  if (coordinates) {
    return { type: 'coordinates', coordinates };
  }

  return { type: 'text', text: input };
};
