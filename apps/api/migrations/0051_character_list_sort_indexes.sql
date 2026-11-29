DROP INDEX "characters_owner_level_idx";--> statement-breakpoint
CREATE INDEX "characters_owner_level_id_idx" ON "characters" USING btree ("owner_id","level","id");--> statement-breakpoint
CREATE INDEX "characters_owner_updated_at_id_idx" ON "characters" USING btree ("owner_id","updated_at","id");