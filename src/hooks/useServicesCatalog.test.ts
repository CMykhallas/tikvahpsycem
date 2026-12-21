import { describe, expect, it } from "vitest";
import { normalizeCatalogService } from "./useServicesCatalog";

describe("normalizeCatalogService", () => {
  it("aceita o esquema original sem active, slug ou sort_order", () => {
    const service = normalizeCatalogService({
      id: "service-1",
      title: "Psicoterapia Individual",
      description: "Acompanhamento psicológico confidencial.",
      icon: "heart",
    });

    expect(service).toMatchObject({
      id: "service-1",
      title: "Psicoterapia Individual",
      slug: "psicoterapia-individual",
      short_description: "Acompanhamento psicológico confidencial.",
      long_description: "Acompanhamento psicológico confidencial.",
      price_from: null,
      currency: "MZN",
      active: true,
    });
  });

  it("preserva os campos comerciais do esquema alargado", () => {
    const service = normalizeCatalogService({
      id: "service-2",
      slug: "consultoria-organizacional",
      title: "Consultoria Organizacional",
      short_description: "Apoio às equipas.",
      long_description: "Diagnóstico e acompanhamento.",
      area_name: "Consultoria",
      price_from: 35000,
      currency: "MZN",
      duration_label: "60 minutos",
      active: true,
      sort_order: 2,
    });

    expect(service).toMatchObject({
      slug: "consultoria-organizacional",
      area_name: "Consultoria",
      price_from: 35000,
      duration_label: "60 minutos",
      sort_order: 2,
    });
  });

  it("mantém compatibilidade com name, price e duration_minutes", () => {
    const service = normalizeCatalogService({
      id: "service-3",
      name: "Terapia de Casal",
      description: "Sessão para casal.",
      price: 3500,
      duration_minutes: 90,
      active: false,
    });

    expect(service).toMatchObject({
      title: "Terapia de Casal",
      slug: "terapia-de-casal",
      price_from: 3500,
      duration_label: "90 minutos",
      active: false,
    });
  });

  it("rejeita linhas sem identificador ou título utilizável", () => {
    expect(normalizeCatalogService({ title: "Sem ID" })).toBeNull();
    expect(normalizeCatalogService({ id: "sem-titulo" })).toBeNull();
    expect(normalizeCatalogService(null)).toBeNull();
  });
});
