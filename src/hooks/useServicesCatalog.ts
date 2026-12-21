import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CatalogService {
  id: string;
  slug: string;
  area_code: string | null;
  area_name: string | null;
  title: string;
  short_description: string | null;
  long_description: string | null;
  price_from: number | null;
  currency: string | null;
  duration_label: string | null;
  modalities: string[] | null;
  target_audience: string[] | null;
  hero_image_url: string | null;
  benefits: string[] | null;
  sort_order: number | null;
  active: boolean;
}

type ServiceRow = Record<string, unknown>;

const asRecord = (value: unknown): ServiceRow | null =>
  typeof value === "object" && value !== null ? value as ServiceRow : null;

const asText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const asNumber = (value: unknown): number | null => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const asStringList = (value: unknown): string[] | null =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : null;

const slugify = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Accepts both the original services schema (title/description/icon) and the
 * extended catalogue schema. Optional columns are deliberately read from the
 * returned row instead of being required in the PostgREST query.
 */
export const normalizeCatalogService = (value: unknown): CatalogService | null => {
  const row = asRecord(value);
  const id = asText(row?.id);
  const title = asText(row?.title) ?? asText(row?.name);

  if (!row || !id || !title) return null;

  const slug = asText(row.slug) ?? slugify(title) ?? id;
  const durationMinutes = asNumber(row.duration_minutes);

  return {
    id,
    slug: slug || id,
    area_code: asText(row.area_code),
    area_name: asText(row.area_name) ?? asText(row.category),
    title,
    short_description: asText(row.short_description) ?? asText(row.description),
    long_description: asText(row.long_description) ?? asText(row.description),
    price_from: asNumber(row.price_from) ?? asNumber(row.price),
    currency: asText(row.currency) ?? "MZN",
    duration_label:
      asText(row.duration_label) ??
      (durationMinutes !== null ? `${durationMinutes} minutos` : null),
    modalities: asStringList(row.modalities),
    target_audience: asStringList(row.target_audience),
    hero_image_url: asText(row.hero_image_url),
    benefits: asStringList(row.benefits),
    sort_order: asNumber(row.sort_order),
    active: row.active !== false,
  };
};

export const fetchCatalogServices = async (): Promise<CatalogService[]> => {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("title", { ascending: true });

  if (error) throw error;

  return (data ?? [])
    .map(normalizeCatalogService)
    .filter((service): service is CatalogService => service !== null)
    .filter((service) => service.active)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.title.localeCompare(b.title, "pt"));
};

export const useServicesCatalog = () =>
  useQuery({
    queryKey: ["services-catalog"],
    queryFn: fetchCatalogServices,
    staleTime: 60_000,
    retry: 1,
  });

export const useServiceBySlug = (slug: string | undefined) =>
  useQuery({
    queryKey: ["services-catalog"],
    queryFn: fetchCatalogServices,
    enabled: Boolean(slug),
    staleTime: 60_000,
    retry: 1,
    select: (services) => services.find((service) => service.slug === slug) ?? null,
  });
