import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_recruitment_benefits_icon_name" AS ENUM('Wallet', 'TrendingUp', 'Briefcase', 'ShieldCheck', 'Users', 'GraduationCap', 'CheckCircle2');
  CREATE TYPE "public"."enum_recruitment_gallery_orientation" AS ENUM('landscape', 'portrait');
  CREATE TABLE "homepage_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"short" varchar NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "recruitment_commitments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"tag" varchar,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "recruitment_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"icon_name" "enum_recruitment_benefits_icon_name" DEFAULT 'CheckCircle2' NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "recruitment_press" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"newspaper" varchar NOT NULL,
  	"published_at" varchar,
  	"title" varchar NOT NULL,
  	"author" varchar,
  	"excerpt" varchar NOT NULL,
  	"original_url" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "recruitment_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar,
  	"orientation" "enum_recruitment_gallery_orientation" DEFAULT 'landscape' NOT NULL
  );
  
  CREATE TABLE "recruitment" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "homepage" ADD COLUMN "hero_title_line1" varchar;
  ALTER TABLE "homepage" ADD COLUMN "hero_title_line2" varchar;
  ALTER TABLE "homepage" ADD COLUMN "hero_highlight" varchar;
  ALTER TABLE "homepage" ADD COLUMN "hero_subheading" varchar;
  ALTER TABLE "homepage_partners" ADD CONSTRAINT "homepage_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recruitment_commitments" ADD CONSTRAINT "recruitment_commitments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."recruitment"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recruitment_benefits" ADD CONSTRAINT "recruitment_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."recruitment"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recruitment_press" ADD CONSTRAINT "recruitment_press_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "recruitment_press" ADD CONSTRAINT "recruitment_press_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."recruitment"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recruitment_gallery" ADD CONSTRAINT "recruitment_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "recruitment_gallery" ADD CONSTRAINT "recruitment_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."recruitment"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "homepage_partners_order_idx" ON "homepage_partners" USING btree ("_order");
  CREATE INDEX "homepage_partners_parent_id_idx" ON "homepage_partners" USING btree ("_parent_id");
  CREATE INDEX "recruitment_commitments_order_idx" ON "recruitment_commitments" USING btree ("_order");
  CREATE INDEX "recruitment_commitments_parent_id_idx" ON "recruitment_commitments" USING btree ("_parent_id");
  CREATE INDEX "recruitment_benefits_order_idx" ON "recruitment_benefits" USING btree ("_order");
  CREATE INDEX "recruitment_benefits_parent_id_idx" ON "recruitment_benefits" USING btree ("_parent_id");
  CREATE INDEX "recruitment_press_order_idx" ON "recruitment_press" USING btree ("_order");
  CREATE INDEX "recruitment_press_parent_id_idx" ON "recruitment_press" USING btree ("_parent_id");
  CREATE INDEX "recruitment_press_image_idx" ON "recruitment_press" USING btree ("image_id");
  CREATE INDEX "recruitment_gallery_order_idx" ON "recruitment_gallery" USING btree ("_order");
  CREATE INDEX "recruitment_gallery_parent_id_idx" ON "recruitment_gallery" USING btree ("_parent_id");
  CREATE INDEX "recruitment_gallery_image_idx" ON "recruitment_gallery" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "homepage_partners" CASCADE;
  DROP TABLE "recruitment_commitments" CASCADE;
  DROP TABLE "recruitment_benefits" CASCADE;
  DROP TABLE "recruitment_press" CASCADE;
  DROP TABLE "recruitment_gallery" CASCADE;
  DROP TABLE "recruitment" CASCADE;
  ALTER TABLE "homepage" DROP COLUMN "hero_title_line1";
  ALTER TABLE "homepage" DROP COLUMN "hero_title_line2";
  ALTER TABLE "homepage" DROP COLUMN "hero_highlight";
  ALTER TABLE "homepage" DROP COLUMN "hero_subheading";
  DROP TYPE "public"."enum_recruitment_benefits_icon_name";
  DROP TYPE "public"."enum_recruitment_gallery_orientation";`)
}
