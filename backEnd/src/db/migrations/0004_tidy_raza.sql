CREATE TABLE "cinematics" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"trigger_type" text DEFAULT 'manual' NOT NULL,
	"trigger_level_id" text,
	"script_json" jsonb NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_cinematics" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"cinematic_id" text NOT NULL,
	"watched_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cinematics" ADD CONSTRAINT "cinematics_trigger_level_id_levels_id_fk" FOREIGN KEY ("trigger_level_id") REFERENCES "public"."levels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cinematics" ADD CONSTRAINT "user_cinematics_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cinematics" ADD CONSTRAINT "user_cinematics_cinematic_id_cinematics_id_fk" FOREIGN KEY ("cinematic_id") REFERENCES "public"."cinematics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cinematics_trigger_type_idx" ON "cinematics" USING btree ("trigger_type");--> statement-breakpoint
CREATE INDEX "cinematics_trigger_level_idx" ON "cinematics" USING btree ("trigger_level_id");--> statement-breakpoint
CREATE INDEX "user_cinematics_user_idx" ON "user_cinematics" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_cinematics_cinematic_idx" ON "user_cinematics" USING btree ("cinematic_id");