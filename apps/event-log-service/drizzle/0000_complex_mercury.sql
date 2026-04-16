CREATE TABLE "api_keys" (
	"id" text PRIMARY KEY NOT NULL,
	"service_name" text NOT NULL,
	"key_hash" text NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"request_id" text,
	"event_type" text NOT NULL,
	"service" text NOT NULL,
	"actor_type" text,
	"actor_id" text,
	"resource_type" text,
	"resource_id" text,
	"metadata" jsonb,
	"event_timestamp" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_api_keys_key_hash" ON "api_keys" USING btree ("key_hash");--> statement-breakpoint
CREATE INDEX "idx_api_keys_service_name" ON "api_keys" USING btree ("service_name");--> statement-breakpoint
CREATE INDEX "idx_events_service" ON "events" USING btree ("service");--> statement-breakpoint
CREATE INDEX "idx_events_event_type" ON "events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "idx_events_actor" ON "events" USING btree ("actor_type","actor_id");--> statement-breakpoint
CREATE INDEX "idx_events_resource" ON "events" USING btree ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "idx_events_request" ON "events" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "idx_events_timestamp" ON "events" USING btree ("event_timestamp");