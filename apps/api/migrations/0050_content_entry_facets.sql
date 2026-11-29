-- Hand-edited: only this comment. The facets are derived in TypeScript (`entryFacets`), so the rows already stored are
-- filled by `pioneer-api migrate` after the seed (`backfillEntryFacets`), not here (ADR-0090).
ALTER TABLE "content_entries" ADD COLUMN "facets" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
CREATE INDEX "content_entries_facets_idx" ON "content_entries" USING gin ("facets" jsonb_path_ops);