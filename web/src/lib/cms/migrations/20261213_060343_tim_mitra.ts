import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_anggota_peran" AS ENUM('anggota', 'dpl');
  CREATE TYPE "public"."enum_anggota_klaster" AS ENUM('saintek', 'soshum', 'agro', 'medika', 'multidisipliner');
  CREATE TYPE "public"."enum_mitra_tingkat" AS ENUM('utama', 'pendukung', 'media');
  CREATE TABLE "anggota" (
    "id" serial PRIMARY KEY NOT NULL,
    "nama" varchar NOT NULL,
    "peran" "enum_anggota_peran" DEFAULT 'anggota' NOT NULL,
    "klaster" "enum_anggota_klaster",
    "prodi" varchar,
    "fakultas" varchar NOT NULL,
    "foto_id" integer,
    "urutan" numeric DEFAULT 0,
    "contoh" boolean DEFAULT false,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "mitra" (
    "id" serial PRIMARY KEY NOT NULL,
    "nama" varchar NOT NULL,
    "logo_id" integer NOT NULL,
    "tingkat" "enum_mitra_tingkat" NOT NULL,
    "tautan" varchar,
    "urutan" numeric DEFAULT 0,
    "contoh" boolean DEFAULT false,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "halaman_tim_divisi" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "nama" varchar NOT NULL
  );

  CREATE TABLE "halaman_tim" (
    "id" serial PRIMARY KEY NOT NULL,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE "halaman_mitra_alasan" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "judul" varchar NOT NULL,
    "isi" varchar NOT NULL
  );

  CREATE TABLE "halaman_mitra" (
    "id" serial PRIMARY KEY NOT NULL,
    "foto_alasan_id" integer,
    "label_tingkat_utama" varchar,
    "label_tingkat_pendukung" varchar,
    "label_tingkat_media" varchar,
    "email_sponsorship" varchar,
    "wa_sponsorship" varchar,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "anggota_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mitra_id" integer;
  ALTER TABLE "anggota" ADD CONSTRAINT "anggota_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mitra" ADD CONSTRAINT "mitra_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "halaman_tim_divisi" ADD CONSTRAINT "halaman_tim_divisi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."halaman_tim"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_mitra_alasan" ADD CONSTRAINT "halaman_mitra_alasan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."halaman_mitra"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_mitra" ADD CONSTRAINT "halaman_mitra_foto_alasan_id_media_id_fk" FOREIGN KEY ("foto_alasan_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "anggota_foto_idx" ON "anggota" USING btree ("foto_id");
  CREATE INDEX "anggota_updated_at_idx" ON "anggota" USING btree ("updated_at");
  CREATE INDEX "anggota_created_at_idx" ON "anggota" USING btree ("created_at");
  CREATE INDEX "mitra_logo_idx" ON "mitra" USING btree ("logo_id");
  CREATE INDEX "mitra_updated_at_idx" ON "mitra" USING btree ("updated_at");
  CREATE INDEX "mitra_created_at_idx" ON "mitra" USING btree ("created_at");
  CREATE INDEX "halaman_tim_divisi_order_idx" ON "halaman_tim_divisi" USING btree ("_order");
  CREATE INDEX "halaman_tim_divisi_parent_id_idx" ON "halaman_tim_divisi" USING btree ("_parent_id");
  CREATE INDEX "halaman_mitra_alasan_order_idx" ON "halaman_mitra_alasan" USING btree ("_order");
  CREATE INDEX "halaman_mitra_alasan_parent_id_idx" ON "halaman_mitra_alasan" USING btree ("_parent_id");
  CREATE INDEX "halaman_mitra_foto_alasan_idx" ON "halaman_mitra" USING btree ("foto_alasan_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_anggota_fk" FOREIGN KEY ("anggota_id") REFERENCES "public"."anggota"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mitra_fk" FOREIGN KEY ("mitra_id") REFERENCES "public"."mitra"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_anggota_id_idx" ON "payload_locked_documents_rels" USING btree ("anggota_id");
  CREATE INDEX "payload_locked_documents_rels_mitra_id_idx" ON "payload_locked_documents_rels" USING btree ("mitra_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "anggota" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "mitra" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "halaman_tim_divisi" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "halaman_tim" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "halaman_mitra_alasan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "halaman_mitra" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "anggota" CASCADE;
  DROP TABLE "mitra" CASCADE;
  DROP TABLE "halaman_tim_divisi" CASCADE;
  DROP TABLE "halaman_tim" CASCADE;
  DROP TABLE "halaman_mitra_alasan" CASCADE;
  DROP TABLE "halaman_mitra" CASCADE;
  DROP INDEX "payload_locked_documents_rels_anggota_id_idx";
  DROP INDEX "payload_locked_documents_rels_mitra_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "anggota_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mitra_id";
  DROP TYPE "public"."enum_anggota_peran";
  DROP TYPE "public"."enum_anggota_klaster";
  DROP TYPE "public"."enum_mitra_tingkat";`)
}
