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
CREATE TABLE "level_npc_quests" (
	"id" text PRIMARY KEY NOT NULL,
	"level_npc_id" text NOT NULL,
	"quest_id" text NOT NULL,
	"dialog_text" jsonb,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "level_npcs" (
	"id" text PRIMARY KEY NOT NULL,
	"level_id" text NOT NULL,
	"npc_id" text NOT NULL,
	"position_x" integer NOT NULL,
	"position_y" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "levels" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"map_id" text NOT NULL,
	"order" integer NOT NULL,
	"description" text,
	"xp_reward" integer DEFAULT 100 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "npc_quests" (
	"id" text PRIMARY KEY NOT NULL,
	"npc_id" text NOT NULL,
	"quest_id" text NOT NULL,
	"dialog_text" jsonb,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "npcs" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"sprite" text NOT NULL,
	"description" text,
	"dialog_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quest_tests" (
	"id" text PRIMARY KEY NOT NULL,
	"quest_id" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"tests_json" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quests" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"starter_code" text,
	"function_name" text NOT NULL,
	"constraints_json" jsonb,
	"time_limit_ms" integer DEFAULT 2000 NOT NULL,
	"memory_limit_mb" integer DEFAULT 256 NOT NULL,
	"xp_reward" integer DEFAULT 100 NOT NULL,
	"difficulty" text DEFAULT 'beginner' NOT NULL,
	"skill_category_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skill_categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" text PRIMARY KEY NOT NULL,
	"quest_id" text NOT NULL,
	"user_id" text,
	"language" text NOT NULL,
	"code" text NOT NULL,
	"status" text NOT NULL,
	"runtime_ms" integer,
	"result_json" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_achievements" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"achievement_id" text NOT NULL,
	"unlocked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_level_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"level_id" text NOT NULL,
	"status" text DEFAULT 'locked' NOT NULL,
	"quests_completed" integer DEFAULT 0 NOT NULL,
	"total_quests" integer DEFAULT 0 NOT NULL,
	"unlocked_at" timestamp,
	"completed_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
ALTER TABLE "level_npc_quests" ADD CONSTRAINT "level_npc_quests_level_npc_id_level_npcs_id_fk" FOREIGN KEY ("level_npc_id") REFERENCES "public"."level_npcs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_npc_quests" ADD CONSTRAINT "level_npc_quests_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_npcs" ADD CONSTRAINT "level_npcs_level_id_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."levels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_npcs" ADD CONSTRAINT "level_npcs_npc_id_npcs_id_fk" FOREIGN KEY ("npc_id") REFERENCES "public"."npcs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "npc_quests" ADD CONSTRAINT "npc_quests_npc_id_npcs_id_fk" FOREIGN KEY ("npc_id") REFERENCES "public"."npcs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "npc_quests" ADD CONSTRAINT "npc_quests_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quest_tests" ADD CONSTRAINT "quest_tests_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_skill_category_id_skill_categories_id_fk" FOREIGN KEY ("skill_category_id") REFERENCES "public"."skill_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_level_progress" ADD CONSTRAINT "user_level_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_level_progress" ADD CONSTRAINT "user_level_progress_level_id_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."levels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_best_submission_id_submissions_id_fk" FOREIGN KEY ("best_submission_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_stats" ADD CONSTRAINT "user_stats_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "level_npc_quests_level_npc_idx" ON "level_npc_quests" USING btree ("level_npc_id");--> statement-breakpoint
CREATE INDEX "level_npc_quests_quest_idx" ON "level_npc_quests" USING btree ("quest_id");--> statement-breakpoint
CREATE INDEX "level_npcs_level_idx" ON "level_npcs" USING btree ("level_id");--> statement-breakpoint
CREATE INDEX "level_npcs_npc_idx" ON "level_npcs" USING btree ("npc_id");--> statement-breakpoint
CREATE INDEX "levels_order_idx" ON "levels" USING btree ("order");--> statement-breakpoint
CREATE INDEX "npc_quests_npc_idx" ON "npc_quests" USING btree ("npc_id");--> statement-breakpoint
CREATE INDEX "npc_quests_quest_idx" ON "npc_quests" USING btree ("quest_id");--> statement-breakpoint
CREATE INDEX "quest_tests_questId_idx" ON "quest_tests" USING btree ("quest_id");--> statement-breakpoint
CREATE INDEX "quests_name_idx" ON "quests" USING btree ("name");--> statement-breakpoint
CREATE INDEX "quests_skill_category_idx" ON "quests" USING btree ("skill_category_id");--> statement-breakpoint
CREATE INDEX "submissions_questId_idx" ON "submissions" USING btree ("quest_id");--> statement-breakpoint
CREATE INDEX "submissions_userId_idx" ON "submissions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_achievements_user_idx" ON "user_achievements" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_achievements_achievement_idx" ON "user_achievements" USING btree ("achievement_id");--> statement-breakpoint
CREATE INDEX "user_level_progress_user_idx" ON "user_level_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_level_progress_level_idx" ON "user_level_progress" USING btree ("level_id");--> statement-breakpoint
CREATE INDEX "user_progress_user_idx" ON "user_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_progress_quest_idx" ON "user_progress" USING btree ("quest_id");