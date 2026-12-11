import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_programs_kampung" AS ENUM('teluk-harapan', 'payung-payung');
  CREATE TYPE "public"."enum_programs_klaster" AS ENUM('saintek', 'soshum', 'agro', 'medika', 'multidisipliner');
  CREATE TYPE "public"."tahap_program" AS ENUM('rencana', 'persiapan', 'berjalan', 'selesai');
  CREATE TYPE "public"."enum_programs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__programs_v_version_kampung" AS ENUM('teluk-harapan', 'payung-payung');
  CREATE TYPE "public"."enum__programs_v_version_klaster" AS ENUM('saintek', 'soshum', 'agro', 'medika', 'multidisipliner');
  CREATE TYPE "public"."enum__programs_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "programs_kampung" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_programs_kampung",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "programs_tujuan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"teks" varchar
  );
  
  CREATE TABLE "programs_kegiatan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"teks" varchar
  );
  
  CREATE TABLE "programs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar,
  	"slug" varchar,
  	"pernah_terbit" boolean,
  	"klaster" "enum_programs_klaster",
  	"status" "tahap_program" DEFAULT 'rencana',
  	"subjudul" varchar,
  	"kenapa" varchar,
  	"bersama_siapa" varchar,
  	"waktu" varchar,
  	"foto_utama_id" integer,
  	"urutan" numeric,
  	"contoh" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_programs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_programs_v_version_kampung" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__programs_v_version_kampung",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_programs_v_version_tujuan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"teks" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_kegiatan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"teks" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nama" varchar,
  	"version_slug" varchar,
  	"version_pernah_terbit" boolean,
  	"version_klaster" "enum__programs_v_version_klaster",
  	"version_status" "tahap_program" DEFAULT 'rencana',
  	"version_subjudul" varchar,
  	"version_kenapa" varchar,
  	"version_bersama_siapa" varchar,
  	"version_waktu" varchar,
  	"version_foto_utama_id" integer,
  	"version_urutan" numeric,
  	"version_contoh" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__programs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "programs_kampung" ADD CONSTRAINT "programs_kampung_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_tujuan" ADD CONSTRAINT "programs_tujuan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_kegiatan" ADD CONSTRAINT "programs_kegiatan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs" ADD CONSTRAINT "programs_foto_utama_id_media_id_fk" FOREIGN KEY ("foto_utama_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v_version_kampung" ADD CONSTRAINT "_programs_v_version_kampung_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_tujuan" ADD CONSTRAINT "_programs_v_version_tujuan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_kegiatan" ADD CONSTRAINT "_programs_v_version_kegiatan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_parent_id_programs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_version_foto_utama_id_media_id_fk" FOREIGN KEY ("version_foto_utama_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "programs_kampung_order_idx" ON "programs_kampung" USING btree ("order");
  CREATE INDEX "programs_kampung_parent_idx" ON "programs_kampung" USING btree ("parent_id");
  CREATE INDEX "programs_tujuan_order_idx" ON "programs_tujuan" USING btree ("_order");
  CREATE INDEX "programs_tujuan_parent_id_idx" ON "programs_tujuan" USING btree ("_parent_id");
  CREATE INDEX "programs_kegiatan_order_idx" ON "programs_kegiatan" USING btree ("_order");
  CREATE INDEX "programs_kegiatan_parent_id_idx" ON "programs_kegiatan" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "programs_slug_idx" ON "programs" USING btree ("slug");
  CREATE INDEX "programs_foto_utama_idx" ON "programs" USING btree ("foto_utama_id");
  CREATE INDEX "programs_updated_at_idx" ON "programs" USING btree ("updated_at");
  CREATE INDEX "programs_created_at_idx" ON "programs" USING btree ("created_at");
  CREATE INDEX "programs__status_idx" ON "programs" USING btree ("_status");
  CREATE INDEX "_programs_v_version_kampung_order_idx" ON "_programs_v_version_kampung" USING btree ("order");
  CREATE INDEX "_programs_v_version_kampung_parent_idx" ON "_programs_v_version_kampung" USING btree ("parent_id");
  CREATE INDEX "_programs_v_version_tujuan_order_idx" ON "_programs_v_version_tujuan" USING btree ("_order");
  CREATE INDEX "_programs_v_version_tujuan_parent_id_idx" ON "_programs_v_version_tujuan" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_kegiatan_order_idx" ON "_programs_v_version_kegiatan" USING btree ("_order");
  CREATE INDEX "_programs_v_version_kegiatan_parent_id_idx" ON "_programs_v_version_kegiatan" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_parent_idx" ON "_programs_v" USING btree ("parent_id");
  CREATE INDEX "_programs_v_version_version_slug_idx" ON "_programs_v" USING btree ("version_slug");
  CREATE INDEX "_programs_v_version_version_foto_utama_idx" ON "_programs_v" USING btree ("version_foto_utama_id");
  CREATE INDEX "_programs_v_version_version_updated_at_idx" ON "_programs_v" USING btree ("version_updated_at");
  CREATE INDEX "_programs_v_version_version_created_at_idx" ON "_programs_v" USING btree ("version_created_at");
  CREATE INDEX "_programs_v_version_version__status_idx" ON "_programs_v" USING btree ("version__status");
  CREATE INDEX "_programs_v_created_at_idx" ON "_programs_v" USING btree ("created_at");
  CREATE INDEX "_programs_v_updated_at_idx" ON "_programs_v" USING btree ("updated_at");
  CREATE INDEX "_programs_v_latest_idx" ON "_programs_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_programs_id_idx" ON "payload_locked_documents_rels" USING btree ("programs_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "programs_kampung" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_tujuan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_kegiatan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_kampung" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_tujuan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_kegiatan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "programs_kampung" CASCADE;
  DROP TABLE "programs_tujuan" CASCADE;
  DROP TABLE "programs_kegiatan" CASCADE;
  DROP TABLE "programs" CASCADE;
  DROP TABLE "_programs_v_version_kampung" CASCADE;
  DROP TABLE "_programs_v_version_tujuan" CASCADE;
  DROP TABLE "_programs_v_version_kegiatan" CASCADE;
  DROP TABLE "_programs_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programs_fk";
  
  DROP INDEX "payload_locked_documents_rels_programs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programs_id";
  DROP TYPE "public"."enum_programs_kampung";
  DROP TYPE "public"."enum_programs_klaster";
  DROP TYPE "public"."tahap_program";
  DROP TYPE "public"."enum_programs_status";
  DROP TYPE "public"."enum__programs_v_version_kampung";
  DROP TYPE "public"."enum__programs_v_version_klaster";
  DROP TYPE "public"."enum__programs_v_version_status";`)
}
