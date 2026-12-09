-- Rate limiting for public actions (checkout first, admin login later).
-- Each row is one attempt by one visitor; the visitor is a salted SHA-256 hash of their IP.

-- CreateTable
CREATE TABLE "rate_limit_hits" (
    "id" BIGSERIAL NOT NULL,
    "bucket" VARCHAR(32) NOT NULL,
    "key_hash" CHAR(64) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rate_limit_hits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rate_limit_hits_bucket_key_hash_created_at_idx" ON "rate_limit_hits"("bucket", "key_hash", "created_at");

-- CreateIndex
CREATE INDEX "rate_limit_hits_created_at_idx" ON "rate_limit_hits"("created_at");


-- ---------------------------------------------------------------------------
-- Hand-written rules
-- ---------------------------------------------------------------------------

-- Only a hex hash can be stored here, never a raw IP address.
ALTER TABLE "rate_limit_hits"
  ADD CONSTRAINT "rate_limit_hits_key_is_sha256_hex" CHECK ("key_hash" ~ '^[0-9a-f]{64}$');

-- Same as every other table: no access through Supabase's public APIs.
ALTER TABLE "rate_limit_hits" ENABLE ROW LEVEL SECURITY;
