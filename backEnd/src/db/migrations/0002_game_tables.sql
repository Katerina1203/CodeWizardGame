-- Skill categories table
CREATE TABLE "skill_categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- Add new columns to quests table
ALTER TABLE "quests" ADD COLUMN "xp_reward" integer DEFAULT 100 NOT NULL;
--> statement-breakpoint
ALTER TABLE "quests" ADD COLUMN "difficulty" text DEFAULT 'beginner' NOT NULL;
--> statement-breakpoint
ALTER TABLE "quests" ADD COLUMN "skill_category_id" text;
--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_skill_category_id_skill_categories_id_fk" FOREIGN KEY ("skill_category_id") REFERENCES "public"."skill_categories"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "quests_skill_category_idx" ON "quests" USING btree ("skill_category_id");
--> statement-breakpoint

-- NPCs table
CREATE TABLE "npcs" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"sprite" text NOT NULL,
	"description" text,
	"location_x" integer NOT NULL,
	"location_y" integer NOT NULL,
	"map_id" text DEFAULT 'basicMap' NOT NULL,
	"dialog_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "npcs_map_idx" ON "npcs" USING btree ("map_id");
--> statement-breakpoint

-- NPC Quests junction table
CREATE TABLE "npc_quests" (
	"id" text PRIMARY KEY NOT NULL,
	"npc_id" text NOT NULL,
	"quest_id" text NOT NULL,
	"dialog_text" jsonb,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "npc_quests" ADD CONSTRAINT "npc_quests_npc_id_npcs_id_fk" FOREIGN KEY ("npc_id") REFERENCES "public"."npcs"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "npc_quests" ADD CONSTRAINT "npc_quests_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "npc_quests_npc_idx" ON "npc_quests" USING btree ("npc_id");
--> statement-breakpoint
CREATE INDEX "npc_quests_quest_idx" ON "npc_quests" USING btree ("quest_id");
--> statement-breakpoint

-- User progress table
CREATE TABLE "user_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"quest_id" text NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"best_submission_id" text,
	"xp_earned" integer DEFAULT 0 NOT NULL,
	"completed_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_best_submission_id_submissions_id_fk" FOREIGN KEY ("best_submission_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "user_progress_user_idx" ON "user_progress" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "user_progress_quest_idx" ON "user_progress" USING btree ("quest_id");
--> statement-breakpoint

-- User stats table
CREATE TABLE "user_stats" (
	"user_id" text PRIMARY KEY NOT NULL,
	"total_xp" integer DEFAULT 0 NOT NULL,
	"level" integer DEFAULT 1 NOT NULL,
	"quests_completed" integer DEFAULT 0 NOT NULL,
	"perfect_solutions" integer DEFAULT 0 NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"longest_streak" integer DEFAULT 0 NOT NULL,
	"last_active_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_stats" ADD CONSTRAINT "user_stats_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

-- Achievements table
CREATE TABLE "achievements" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"icon" text,
	"xp_reward" integer DEFAULT 0 NOT NULL,
	"criteria_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

-- User achievements junction table
CREATE TABLE "user_achievements" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"achievement_id" text NOT NULL,
	"unlocked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "user_achievements_user_idx" ON "user_achievements" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "user_achievements_achievement_idx" ON "user_achievements" USING btree ("achievement_id");
