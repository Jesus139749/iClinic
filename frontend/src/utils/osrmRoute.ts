import type { Coordinates } from "./interfaces/Coordinates";
import type { RouteInfo } from "./interfaces/RouteInfo";

const toLngLat = ({ latitude, longitude }: Coordinates) => `${longitude},${latitude}`;

/** Rota de carro calculada pelo OSRM público (OpenStreetMap). */
export async function getRoute(from: Coordinates, to: Coordinates): Promise<RouteInfo> {
  const response = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${toLngLat(from)};${toLngLat(to)}?overview=full&geometries=geojson`,
  );
  if (!response.ok) throw new Error("Não foi possível calcular a rota.");

  const result = await response.json();
  const route = result.routes?.[0];
  if (result.code !== "Ok" || !route) throw new Error("Nenhuma rota encontrada até a clínica.");

  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    coordinates: route.geometry.coordinates.map(([longitude, latitude]: [number, number]) => ({
      latitude,
      longitude,
    })),
  };
}
