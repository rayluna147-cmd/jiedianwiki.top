import fs from 'node:fs';
import path from 'node:path';
import {
  BrandSchema,
  BrandPackageSchema,
  BrandPriceHistorySchema,
} from '../../src/schemas/wiki';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands/brands.json'), 'utf-8'));
const packages = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands/packages.json'), 'utf-8'));
const history = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands/price-history.json'), 'utf-8'));

const parsedBrands = brands.map((b: unknown) => BrandSchema.parse(b));
const parsedPackages = packages.map((p: unknown) => BrandPackageSchema.parse(p));
const parsedHistory = history.map((h: unknown) => BrandPriceHistorySchema.parse(h));

const brandIds = new Set(parsedBrands.map((b: { brand_id: string }) => b.brand_id));
const pkgIds = new Set(parsedPackages.map((p: { package_id: string }) => p.package_id));

for (const p of parsedPackages) {
  if (!brandIds.has(p.brand_id)) {
    throw new Error(`Package ${p.package_id} references missing brand_id ${p.brand_id}`);
  }
}

for (const h of parsedHistory) {
  if (!brandIds.has(h.brand_id) || !pkgIds.has(h.package_id)) {
    throw new Error(`PriceHistory ${h.record_id} references missing brand or package`);
  }
}

console.log(
  `[DATA VALIDATION PASS] Brands: ${parsedBrands.length}, Packages: ${parsedPackages.length}, PriceHistory: ${parsedHistory.length}`
);
