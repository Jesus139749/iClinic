import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const STORAGE_KEY = "iclinic.hiddenPatientAppointmentIds";

function parseIds(value: string | null): number[] {
  if (value === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("A lista local de consultas ocultas está inválida.");
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (id) => typeof id === "number" && Number.isSafeInteger(id) && id > 0,
    )
  ) {
    throw new Error("A lista local de consultas ocultas está inválida.");
  }

  const ids = parsed.filter(
    (id): id is number =>
      typeof id === "number" && Number.isSafeInteger(id) && id > 0,
  );
  return [...new Set(ids)];
}

async function readStoredValue(): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof localStorage === "undefined") {
      throw new Error("O armazenamento local não está disponível.");
    }
    return localStorage.getItem(STORAGE_KEY);
  }

  if (!(await SecureStore.isAvailableAsync())) {
    throw new Error("O armazenamento local não está disponível neste dispositivo.");
  }

  return SecureStore.getItemAsync(STORAGE_KEY);
}

async function writeStoredValue(value: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage === "undefined") {
      throw new Error("O armazenamento local não está disponível.");
    }
    localStorage.setItem(STORAGE_KEY, value);
    return;
  }

  if (!(await SecureStore.isAvailableAsync())) {
    throw new Error("O armazenamento local não está disponível neste dispositivo.");
  }

  await SecureStore.setItemAsync(STORAGE_KEY, value);
}

export async function getHiddenPatientAppointmentIds(): Promise<number[]> {
  return parseIds(await readStoredValue());
}

export async function addHiddenPatientAppointmentId(id: number): Promise<number[]> {
  const ids = await getHiddenPatientAppointmentIds();
  if (ids.includes(id)) return ids;

  const updatedIds = [...ids, id];
  await writeStoredValue(JSON.stringify(updatedIds));
  return updatedIds;
}
