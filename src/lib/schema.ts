import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  unique,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const brandProfiles = pgTable('brand_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  // Nullable so existing rows migrate without a backfill; the UI falls back to niche.
  brandName: text('brand_name'),
  niche: text('niche').notNull(),
  toneOfVoice: text('tone_of_voice').notNull(),
  targetAudience: text('target_audience').notNull(),
  visualPreference: text('visual_preference').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const drafts = pgTable('drafts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  brandProfileId: integer('brand_profile_id').notNull(),
  // single_image | carousel | video_script — see CONTENT_TYPES below.
  // Defaults to single_image so existing rows (predating this column) stay valid.
  contentType: text('content_type').default('single_image').notNull(),
  imageUrl: text('image_url'),
  // JSON array of slide image URLs, only populated when contentType is
  // 'carousel'. Same convention as hashtags below — one caption for the whole
  // carousel, no per-slide text.
  imageUrls: text('image_urls'),
  caption: text('caption'),
  hashtags: text('hashtags'), // stored as JSON.stringify array by n8n
  // Same JSON-array-in-text convention as hashtags, e.g. ["instagram","facebook"].
  platforms: text('platforms'),
  // Structured filming script text, only populated when contentType is video_script.
  script: text('script'),
  // draft | scheduled | published | failed — see DRAFT_STATUSES below.
  status: text('status').default('draft').notNull(),
  scheduledAt: timestamp('scheduled_at'),
  publishedAt: timestamp('published_at'),
  postUrl: text('post_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const socialAccounts = pgTable(
  'social_accounts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id),
    // instagram | facebook | tiktok — see SOCIAL_PLATFORMS below.
    platform: text('platform').notNull(),
    // connected | disconnected | expired — see ACCOUNT_STATUSES below.
    status: text('status').default('disconnected').notNull(),
    accountHandle: text('account_handle'),
    accountId: text('account_id'),
    pageName: text('page_name'),
    accountType: text('account_type'),
    avatarUrl: text('avatar_url'),
    tokenExpiresAt: timestamp('token_expires_at'),
    lastPostAt: timestamp('last_post_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [unique('social_accounts_user_platform').on(table.userId, table.platform)]
)

export const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'tiktok'] as const
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export const ACCOUNT_STATUSES = ['connected', 'disconnected', 'expired'] as const
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export const DRAFT_STATUSES = ['draft', 'scheduled', 'published', 'failed'] as const
export type DraftStatus = (typeof DRAFT_STATUSES)[number]

// See CONTENT_TYPE_META in components/content-type.tsx for picker labels/icons.
export const CONTENT_TYPES = ['single_image', 'carousel', 'video_script'] as const
export type ContentType = (typeof CONTENT_TYPES)[number]

export const TONE_OPTIONS = [
  'Casual',
  'Professional',
  'Witty',
  'Educational',
] as const

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type BrandProfile = typeof brandProfiles.$inferSelect
export type Draft = typeof drafts.$inferSelect
export type SocialAccount = typeof socialAccounts.$inferSelect
