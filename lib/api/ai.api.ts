import { apiRequest, type QueryParams } from "./client";

export const aiApi = {
  listRecommendations: (storeId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/recommendations`,
      { query },
    ),
  generateRecommendations: (storeId: string) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/recommendations/generate`,
      { method: "POST", body: {} },
    ),
  listInventoryInsights: (storeId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/inventory-insights`,
      { query },
    ),
  generateInventoryInsights: (
    storeId: string,
    data: Record<string, unknown> = {},
  ) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/inventory-insights/generate`,
      { method: "POST", body: data },
    ),
  listPriceSuggestions: (storeId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/price-suggestions`,
      { query },
    ),
  generatePriceSuggestions: (
    storeId: string,
    data: Record<string, unknown> = {},
  ) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/price-suggestions/generate`,
      { method: "POST", body: data },
    ),
  decidePriceSuggestion: (
    suggestionId: string,
    data: Record<string, unknown>,
  ) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/ai/price-suggestions/${suggestionId}/decision`,
      { method: "PATCH", body: data },
    ),
  listForecasts: (storeId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/forecasts`,
      { query },
    ),
  generateForecasts: (storeId: string, data: Record<string, unknown> = {}) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/ai/stores/${storeId}/forecasts/generate`,
      { method: "POST", body: data },
    ),
};
