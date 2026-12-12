-- BS-006 fix: distinguish AI-generated drafts from cards edited by a human, so
-- a later AI attempt can safely refresh an auto-created draft without
-- overwriting an admin's corrections.

ALTER TABLE "products"
    ADD COLUMN "manually_edited_at" TIMESTAMPTZ(6);
