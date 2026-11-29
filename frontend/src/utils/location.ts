import * as Location from "expo-location";
import type { Coordinates } from "./interfaces/Coordinates";

/** Posição atual do dispositivo. Devolve null se o usuário negar a permissão. */
export async function getCurrentCoordinates(): Promise<Coordinates | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return null;

  const { coords } = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return { latitude: coords.latitude, longitude: coords.longitude };
}
