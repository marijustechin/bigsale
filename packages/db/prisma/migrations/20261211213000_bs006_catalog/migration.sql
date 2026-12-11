-- BS-006: storefront catalog. One product per intake item; internal AI notes
-- stay on the row and are never exposed by the public API.

CREATE TYPE "ProductStatus" AS ENUM ('draft', 'published', 'hidden');

CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "intake_item_id" UUID NOT NULL,
    "run_id" UUID,
    "status" "ProductStatus" NOT NULL DEFAULT 'draft',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "condition" "ItemCondition",
    "condition_note" TEXT,
    "price_cents" INTEGER NOT NULL,
    "attributes" JSONB NOT NULL DEFAULT '[]',
    "internal_notes" JSONB NOT NULL DEFAULT '{}',
    "publication_issues" JSONB NOT NULL DEFAULT '[]',
    "published_at" TIMESTAMPTZ(6),
    "hidden_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "products_intake_item_id_key" ON "products"("intake_item_id");
CREATE UNIQUE INDEX "products_run_id_key" ON "products"("run_id");
CREATE INDEX "products_status_published_at_idx" ON "products"("status", "published_at" DESC);
CREATE INDEX "products_category_idx" ON "products"("category");

ALTER TABLE "products"
    ADD CONSTRAINT "products_intake_item_id_fkey"
    FOREIGN KEY ("intake_item_id") REFERENCES "intake_items"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "products"
    ADD CONSTRAINT "products_run_id_fkey"
    FOREIGN KEY ("run_id") REFERENCES "exp_runs"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
