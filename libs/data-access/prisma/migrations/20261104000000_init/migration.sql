CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "skills" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "path" TEXT NOT NULL DEFAULT '',
  "description" TEXT,
  "category" TEXT,
  "version" TEXT,
  "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "is_personal" BOOLEAN NOT NULL DEFAULT true,
  "content" TEXT,
  "is_public" BOOLEAN NOT NULL DEFAULT false,
  "review_status" TEXT,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "skills_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "skills_category_check" CHECK ("category" IS NULL OR "category" IN ('localization', 'testing', 'security', 'architecture', 'performance', 'code-quality', 'devops', 'documentation', 'debugging', 'refactoring', 'custom')),
  CONSTRAINT "skills_review_status_check" CHECK ("review_status" IS NULL OR "review_status" IN ('draft', 'pending', 'approved', 'rejected')),
  CONSTRAINT "skills_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "favorites" (
  "user_id" TEXT NOT NULL,
  "skill_id" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "favorites_pkey" PRIMARY KEY ("user_id", "skill_id"),
  CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "skills_user_id_idx" ON "skills"("user_id");
CREATE INDEX "skills_is_public_review_status_idx" ON "skills"("is_public", "review_status");
CREATE INDEX "favorites_user_id_idx" ON "favorites"("user_id");
