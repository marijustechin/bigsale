-- BS-004 · BS-001 experiment lab (mock AI) – forward-only migration.
-- Adds four tables: exp_items, exp_ground_truth, exp_runs (+ cost columns) and
-- exp_evaluations. No intake table is changed and no photo is copied.

-- CreateEnum
CREATE TYPE "ExperimentMode" AS ENUM ('A', 'B', 'C');

-- CreateEnum
CREATE TYPE "ExperimentRunStatus" AS ENUM ('queued', 'running', 'succeeded', 'failed');

-- CreateEnum
CREATE TYPE "EvaluationVerdict" AS ENUM ('PUBLISH', 'CORRECTION_REQUIRED', 'REJECT');

-- CreateTable
CREATE TABLE "exp_items" (
    "id" UUID NOT NULL,
    "intake_item_id" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "title_hint" TEXT,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exp_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exp_ground_truth" (
    "id" UUID NOT NULL,
    "exp_item_id" UUID NOT NULL,
    "model" TEXT NOT NULL,
    "manufacturer" TEXT,
    "attributes" JSONB NOT NULL DEFAULT '{}',
    "condition" TEXT,
    "defects" TEXT,
    "included" TEXT,
    "market_price_cents" INTEGER,
    "price_sources" JSONB NOT NULL DEFAULT '[]',
    "safety_flags" JSONB NOT NULL DEFAULT '[]',
    "evaluator" TEXT NOT NULL,
    "recorded_at" TIMESTAMPTZ(6) NOT NULL,
    "locked_at" TIMESTAMPTZ(6),

    CONSTRAINT "exp_ground_truth_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exp_runs" (
    "id" UUID NOT NULL,
    "exp_item_id" UUID NOT NULL,
    "mode" "ExperimentMode" NOT NULL,
    "attempt" INTEGER NOT NULL,
    "status" "ExperimentRunStatus" NOT NULL DEFAULT 'queued',
    "provider" TEXT NOT NULL,
    "model_id" TEXT NOT NULL,
    "prompt_version" TEXT NOT NULL,
    "parameters" JSONB NOT NULL DEFAULT '{}',
    "input_snapshot" JSONB NOT NULL,
    "output" JSONB,
    "error" TEXT,
    "started_at" TIMESTAMPTZ(6),
    "finished_at" TIMESTAMPTZ(6),
    "duration_ms" INTEGER,
    "input_tokens" INTEGER,
    "output_tokens" INTEGER,
    "reasoning_tokens" INTEGER,
    "search_calls" INTEGER,
    "cost_micro_usd" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exp_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exp_evaluations" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "verdict" "EvaluationVerdict" NOT NULL,
    "commercial_score" INTEGER NOT NULL,
    "lithuanian_score" INTEGER NOT NULL,
    "identification_ok" BOOLEAN NOT NULL,
    "attributes_ok" BOOLEAN NOT NULL,
    "price_ok" BOOLEAN NOT NULL,
    "critical_factual_errors" JSONB NOT NULL DEFAULT '[]',
    "critical_safety_errors" JSONB NOT NULL DEFAULT '[]',
    "noncritical_errors" JSONB NOT NULL DEFAULT '[]',
    "notes" TEXT,
    "evaluator" TEXT NOT NULL,
    "evaluated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "exp_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exp_items_intake_item_id_key" ON "exp_items"("intake_item_id");

-- CreateIndex
CREATE INDEX "exp_items_created_by_created_at_idx" ON "exp_items"("created_by", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "exp_ground_truth_exp_item_id_key" ON "exp_ground_truth"("exp_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "exp_runs_exp_item_id_mode_attempt_key" ON "exp_runs"("exp_item_id", "mode", "attempt");

-- CreateIndex
CREATE INDEX "exp_runs_exp_item_id_mode_attempt_idx" ON "exp_runs"("exp_item_id", "mode", "attempt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "exp_evaluations_run_id_key" ON "exp_evaluations"("run_id");

-- AddForeignKey
ALTER TABLE "exp_items" ADD CONSTRAINT "exp_items_intake_item_id_fkey" FOREIGN KEY ("intake_item_id") REFERENCES "intake_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exp_items" ADD CONSTRAINT "exp_items_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "admin_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exp_ground_truth" ADD CONSTRAINT "exp_ground_truth_exp_item_id_fkey" FOREIGN KEY ("exp_item_id") REFERENCES "exp_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exp_runs" ADD CONSTRAINT "exp_runs_exp_item_id_fkey" FOREIGN KEY ("exp_item_id") REFERENCES "exp_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exp_evaluations" ADD CONSTRAINT "exp_evaluations_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "exp_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Schema version marker (forward-only, data only).
INSERT INTO "app_meta" ("key", "value")
VALUES ('schema_version', '3')
ON CONFLICT ("key") DO UPDATE
SET "value" = '3', "updated_at" = CURRENT_TIMESTAMP;
