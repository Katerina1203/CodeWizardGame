CREATE TABLE "quests" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"starter_code" text,
	"function_name" text NOT NULL,
	"constraints_json" jsonb,
	"time_limit_ms" integer DEFAULT 2000 NOT NULL,
	"memory_limit_mb" integer DEFAULT 256 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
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
ALTER TABLE "quest_tests" ADD CONSTRAINT "quest_tests_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "quests_name_idx" ON "quests" USING btree ("name");
--> statement-breakpoint
CREATE INDEX "quest_tests_questId_idx" ON "quest_tests" USING btree ("quest_id");
--> statement-breakpoint
CREATE INDEX "submissions_questId_idx" ON "submissions" USING btree ("quest_id");
--> statement-breakpoint
CREATE INDEX "submissions_userId_idx" ON "submissions" USING btree ("user_id");

