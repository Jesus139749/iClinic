import { Ionicons } from "@expo/vector-icons";
import { cssInterop } from "nativewind";
import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { Button } from "../../../../../components/Button";
import { Loading } from "../../../../../components/Feedback";
import { useLoad } from "../../../../../hooks/useLoad";
import { formatDistance, formatDuration } from "../../../../../utils/format";
import { getCurrentCoordinates } from "../../../../../utils/location";
import { openDirections } from "../../../../../utils/openInMaps";
import { getRoute } from "../../../../../utils/osrmRoute";
import type { ClinicLocationMapProps } from "./interfaces/ClinicLocationMapProps";

cssInterop(MapView, { className: "style" });

const MAP_PADDING = { top: 40, right: 40, bottom: 40, left: 40 };

export function ClinicLocationMap({ name, latitude, longitude }: ClinicLocationMapProps) {
  const clinic = { latitude, longitude };
  const mapRef = useRef<MapView>(null);

  const { data: position, loading: locating } = useLoad(getCurrentCoordinates, []);
  const { data: route, error: routeError } = useLoad(
    () => (position ? getRoute(position, clinic) : Promise.resolve(null)),
    [position, latitude, longitude],
  );

  const calculating = locating || (position && !route && !routeError);

  useEffect(() => {
    if (route) mapRef.current?.fitToCoordinates(route.coordinates, { edgePadding: MAP_PADDING, animated: true });
  }, [route]);

  return (
    <View className="rounded-2xl bg-white p-3">
      <View className="h-48 overflow-hidden rounded-xl">
        <MapView
          ref={mapRef}
          className="flex-1"
          initialRegion={{ ...clinic, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
          showsUserLocation={!!position}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          toolbarEnabled={false}
        >
          <Marker coordinate={clinic} title={name} pinColor="#2F80ED" />
          {route ? <Polyline coordinates={route.coordinates} strokeColor="#2F80ED" strokeWidth={4} /> : null}
        </MapView>
      </View>

      {calculating ? (
        <Loading label="Calculando rota..." />
      ) : route ? (
        <View className="mt-3 flex-row gap-3">
          <View className="flex-1 flex-row items-center rounded-xl bg-blue-50 px-3 py-2.5">
            <Ionicons name="navigate" size={16} color="#2F80ED" />
            <View className="ml-2">
              <Text className="text-[11px] text-slate-500">Distância</Text>
              <Text className="text-sm font-bold text-slate-800">{formatDistance(route.distanceMeters)}</Text>
            </View>
          </View>
          <View className="flex-1 flex-row items-center rounded-xl bg-blue-50 px-3 py-2.5">
            <Ionicons name="time" size={16} color="#2F80ED" />
            <View className="ml-2">
              <Text className="text-[11px] text-slate-500">De carro</Text>
              <Text className="text-sm font-bold text-slate-800">{formatDuration(route.durationSeconds)}</Text>
            </View>
          </View>
        </View>
      ) : (
        <View className="mt-3 flex-row items-center">
          <Ionicons name="information-circle-outline" size={16} color="#94A3B8" />
          <Text className="ml-2 flex-1 text-xs text-slate-500">
            {position ? routeError : "Ative a localização para ver a rota até a clínica."}
          </Text>
        </View>
      )}

      <Button
        label="Abrir no app de mapas"
        variant="outline"
        className="mt-3"
        onPress={() => openDirections(clinic, name)}
      />
    </View>
  );
}
