import { pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core'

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
  imageUrl: text('image_url'),
  caption: text('caption'),
  hashtags: text('hashtags'), // stored as JSON.stringify array by n8n
  status: text('status').default('draft').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type BrandProfile = typeof brandProfiles.$inferSelect
export type Draft = typeof drafts.$inferSelect
