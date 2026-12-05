import brandsRaw from './brands.json';
import packagesRaw from './packages.json';
import priceHistoryRaw from './price-history.json';
import {
  BrandSchema,
  BrandPackageSchema,
  BrandPriceHistorySchema,
  type BrandRecord,
  type BrandPackageRecord,
  type BrandPriceHistoryRecord,
} from '../../schemas/wiki';

export const ALL_BRANDS: BrandRecord[] = brandsRaw
  .map((item) => BrandSchema.parse(item))
  .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

export const ALL_PACKAGES: BrandPackageRecord[] = packagesRaw.map((item) =>
  BrandPackageSchema.parse(item)
);
export const ALL_PRICE_HISTORY: BrandPriceHistoryRecord[] = priceHistoryRaw.map((item) =>
  BrandPriceHistorySchema.parse(item)
);

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return ALL_BRANDS.find((b) => b.brand_slug === slug);
}

export function getPackagesByBrandId(brandId: string): BrandPackageRecord[] {
  return ALL_PACKAGES.filter((p) => p.brand_id === brandId);
}

export function getPriceHistoryByBrandId(brandId: string): BrandPriceHistoryRecord[] {
  return ALL_PRICE_HISTORY.filter((h) => h.brand_id === brandId);
}

export function computeCostPerGb(priceCny: number | null, trafficGb: number | null): string {
  if (priceCny === null || trafficGb === null || trafficGb <= 0) {
    return '以官网为准';
  }
  return `¥${(priceCny / trafficGb).toFixed(3)} / GB`;
}
