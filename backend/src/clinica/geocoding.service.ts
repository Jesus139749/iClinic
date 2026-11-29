import { Injectable, Logger } from '@nestjs/common';

export interface ClinicAddress {
  street: string;
  number: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const TIMEOUT_MS = 5000;

/** Converte o endereço da clínica em coordenadas usando o Nominatim (OpenStreetMap). */
@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);

  /** Nunca lança erro: devolve null se não encontrar ou se o serviço falhar. */
  async geocode(address: ClinicAddress): Promise<Coordinates | null> {
    const base = {
      city: address.city,
      state: address.state,
      postalcode: address.postalCode,
    };

    try {
      return (
        (await this.search({
          ...base,
          street: `${address.number} ${address.street}`,
        })) ?? (await this.search(base))
      );
    } catch (error) {
      this.logger.warn(
        `Falha ao geocodificar endereço: ${(error as Error).message}`,
      );
      return null;
    }
  }

  private async search(
    params: Record<string, string>,
  ): Promise<Coordinates | null> {
    const query = new URLSearchParams({
      ...params,
      country: 'Brasil',
      format: 'json',
      limit: '1',
    });

    const response = await fetch(`${NOMINATIM_URL}?${query}`, {
      // Regra: a política do Nominatim exige um User-Agent identificando a aplicação.
      headers: { 'User-Agent': 'iClinic-API', 'Accept-Language': 'pt-BR' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Nominatim respondeu ${response.status}`);
    }

    const results = (await response.json()) as { lat: string; lon: string }[];
    const first = results[0];
    if (!first) return null;

    const latitude = Number(first.lat);
    const longitude = Number(first.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

    return { latitude, longitude };
  }
}
