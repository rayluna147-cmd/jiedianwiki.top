import { z } from 'astro/zod';

export const EvidenceTypeEnum = z.enum([
  'official',       // A. 官方资料
  'third_party',    // B. 第三方资料
  'independent',    // C. 独立实测
  'user_feedback',  // D. 用户反馈
  'editorial',      // E. 编辑分析
]);

export const SourceRefSchema = z.object({
  title: z.string(),
  url: z.string().optional(),
  type: EvidenceTypeEnum,
  note: z.string().optional(),
});

export const FaqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const WikiEntrySchema = z.object({
  title: z.string(),
  shortTitle: z.string().optional(),
  description: z.string(),
  category: z.enum([
    'recommend',
    'basics',
    'routes',
    'ip',
    'clients',
    'protocols',
    'guides',
    'troubleshooting',
    'research',
  ]),
  sectionCode: z.string(), // e.g., "01", "02", "03"
  entryCode: z.string(),   // e.g., "ARC-01", "CLI-04"
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()).default([]),
  answerFirst: z.string(),
  publishedAt: z.string(),
  updatedAt: z.string(),
  author: z.string().default('节点志技术编辑部'),
  status: z.enum(['active', 'deprecated', 'historical', 'draft']).default('active'),
  maintenanceNote: z.string().optional(),
  evidenceLevel: z.array(EvidenceTypeEnum).default(['official', 'editorial']),
  sources: z.array(SourceRefSchema).default([]),
  faqs: z.array(FaqItemSchema).default([]),
  relatedPaths: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  order: z.number().default(100),
});

export const BrandPackageSchema = z.object({
  package_id: z.string(),
  brand_id: z.string(),
  name: z.string(),
  billing_cycle: z.enum(['monthly', 'quarterly', 'semi_annual', 'annual', 'one_time', 'pending']),
  price_cny: z.number().nullable(),
  traffic_gb: z.number().nullable(),
  multiplier_note: z.string(),
  device_limit: z.string(),
  speed_limit: z.string(),
  last_verified: z.string().nullable(),
});

export const BrandPriceHistorySchema = z.object({
  record_id: z.string(),
  brand_id: z.string(),
  package_id: z.string(),
  recorded_at: z.string(),
  price_cny: z.number().nullable(),
  traffic_gb: z.number().nullable(),
  source_type: EvidenceTypeEnum,
  note: z.string(),
});

export const TestRecordSchema = z.object({
  test_id: z.string(),
  tested_at: z.string(),
  environment: z.string(),
  region: z.string(),
  isp: z.string(),
  device: z.string(),
  client: z.string(),
  method: z.string(),
  result: z.string(),
  limitations: z.string(),
});

export const BrandSchema = z.object({
  brand_id: z.string(),
  rank: z.number().int().positive().nullable().default(null),
  brand_name: z.string(),
  brand_slug: z.string(),
  slot_status: z.enum(['pending_import', 'verified', 'archived']),
  logo: z.string().nullable(),
  website: z.string().nullable(),
  affiliate_url: z.string().nullable().default(null),
  coupon_code: z.string().nullable().default(null),
  recommended_package: z.string().nullable().default(null),
  ranking_reason: z.string().nullable().default(null),
  description: z.string(),
  positioning: z.string(),
  packages: z.array(z.string()), // references BrandPackage.package_id
  prices: z.string(),
  traffic: z.string(),
  multiplier: z.string(),
  routes: z.array(z.string()),
  protocols: z.array(z.string()),
  supported_clients: z.array(z.string()),
  supported_regions: z.array(z.string()),
  advantages: z.array(z.string()),
  limitations: z.array(z.string()),
  official_sources: z.array(SourceRefSchema),
  test_records: z.array(TestRecordSchema),
  review_status: z.enum(['awaiting_source_data', 'editorial_review', 'independently_tested', 'commercial_disclosure']),
  is_sponsored: z.boolean().default(false),
  last_verified: z.string().nullable(),
});

export type BrandRecord = z.infer<typeof BrandSchema>;
export type BrandPackageRecord = z.infer<typeof BrandPackageSchema>;
export type BrandPriceHistoryRecord = z.infer<typeof BrandPriceHistorySchema>;
