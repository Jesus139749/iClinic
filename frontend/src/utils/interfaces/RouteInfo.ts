import type { Coordinates } from "./Coordinates";

export interface RouteInfo {
  distanceMeters: number;
  durationSeconds: number;
  coordinates: Coordinates[];
}
