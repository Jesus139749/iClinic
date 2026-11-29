import { Linking, Platform } from "react-native";
import type { Coordinates } from "./interfaces/Coordinates";

/** Abre o app de mapas do aparelho com a rota até o destino. */
export async function openDirections({ latitude, longitude }: Coordinates, label: string) {
  const destination = `${latitude},${longitude}`;
  const nativeUrl =
    Platform.OS === "ios"
      ? `maps://?daddr=${destination}&q=${encodeURIComponent(label)}`
      : `google.navigation:q=${destination}`;

  try {
    await Linking.openURL(nativeUrl);
  } catch {
    await Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${destination}`);
  }
}
