-- BS-005 · OpenAI SOL adapter – forward-only migration.
-- Adds no table and no index: three nullable columns on exp_runs.
--   cost_reserved_micro_usd – in-flight worst-case reservation for the budget guard
--   accepted_at / feedback  – human decision on the AI result

-- AlterTable
ALTER TABLE "exp_runs"
    ADD COLUMN "cost_reserved_micro_usd" INTEGER,
    ADD COLUMN "accepted_at" TIMESTAMPTZ(6),
    ADD COLUMN "feedback" TEXT;
