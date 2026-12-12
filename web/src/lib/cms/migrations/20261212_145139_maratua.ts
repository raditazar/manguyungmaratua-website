import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_maratua_jaga_tab" AS ENUM('alam', 'masyarakat', 'ekonomi');
  CREATE TABLE "maratua_galeri" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "foto_id" integer NOT NULL,
    "keterangan" varchar
  );

  CREATE TABLE "maratua_profil" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "judul" varchar NOT NULL,
    "isi" varchar NOT NULL
  );

  CREATE TABLE "maratua_jaga" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "tab" "enum_maratua_jaga_tab" NOT NULL,
    "judul" varchar NOT NULL,
    "isi" varchar NOT NULL,
    "foto_id" integer,
    "program_id" integer
  );

  CREATE TABLE "maratua_cara_ke_sana_dari_berau" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "judul" varchar NOT NULL,
    "isi" varchar NOT NULL
  );

  CREATE TABLE "maratua_cara_ke_sana_dari_luar" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "judul" varchar NOT NULL,
    "isi" varchar NOT NULL
  );

  CREATE TABLE "maratua" (
    "id" serial PRIMARY KEY NOT NULL,
    "foto_hero_id" integer,
    "kartu_hero_judul" varchar DEFAULT 'Dua kampung, satu pulau' NOT NULL,
    "kartu_hero_isi" varchar DEFAULT 'Teluk Harapan dan Payung-Payung' NOT NULL,
    "kartu_hero_foto_id" integer,
    "foto_profil_id" integer,
    "kampung_teluk_harapan_ringkasan" varchar,
    "kampung_teluk_harapan_foto_id" integer,
    "kampung_teluk_harapan_kalimat_warga" varchar,
    "kampung_teluk_harapan_pin_x" numeric DEFAULT 31 NOT NULL,
    "kampung_teluk_harapan_pin_y" numeric DEFAULT 43 NOT NULL,
    "kampung_payung_payung_ringkasan" varchar,
    "kampung_payung_payung_foto_id" integer,
    "kampung_payung_payung_kalimat_warga" varchar,
    "kampung_payung_payung_pin_x" numeric DEFAULT 46 NOT NULL,
    "kampung_payung_payung_pin_y" numeric DEFAULT 69 NOT NULL,
    "contoh" boolean DEFAULT false,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  ALTER TABLE "maratua_galeri" ADD CONSTRAINT "maratua_galeri_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua_galeri" ADD CONSTRAINT "maratua_galeri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."maratua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maratua_profil" ADD CONSTRAINT "maratua_profil_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."maratua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maratua_jaga" ADD CONSTRAINT "maratua_jaga_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua_jaga" ADD CONSTRAINT "maratua_jaga_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua_jaga" ADD CONSTRAINT "maratua_jaga_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."maratua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maratua_cara_ke_sana_dari_berau" ADD CONSTRAINT "maratua_cara_ke_sana_dari_berau_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."maratua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maratua_cara_ke_sana_dari_luar" ADD CONSTRAINT "maratua_cara_ke_sana_dari_luar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."maratua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "maratua" ADD CONSTRAINT "maratua_foto_hero_id_media_id_fk" FOREIGN KEY ("foto_hero_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua" ADD CONSTRAINT "maratua_kartu_hero_foto_id_media_id_fk" FOREIGN KEY ("kartu_hero_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua" ADD CONSTRAINT "maratua_foto_profil_id_media_id_fk" FOREIGN KEY ("foto_profil_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua" ADD CONSTRAINT "maratua_kampung_teluk_harapan_foto_id_media_id_fk" FOREIGN KEY ("kampung_teluk_harapan_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "maratua" ADD CONSTRAINT "maratua_kampung_payung_payung_foto_id_media_id_fk" FOREIGN KEY ("kampung_payung_payung_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "maratua_galeri_order_idx" ON "maratua_galeri" USING btree ("_order");
  CREATE INDEX "maratua_galeri_parent_id_idx" ON "maratua_galeri" USING btree ("_parent_id");
  CREATE INDEX "maratua_galeri_foto_idx" ON "maratua_galeri" USING btree ("foto_id");
  CREATE INDEX "maratua_profil_order_idx" ON "maratua_profil" USING btree ("_order");
  CREATE INDEX "maratua_profil_parent_id_idx" ON "maratua_profil" USING btree ("_parent_id");
  CREATE INDEX "maratua_jaga_order_idx" ON "maratua_jaga" USING btree ("_order");
  CREATE INDEX "maratua_jaga_parent_id_idx" ON "maratua_jaga" USING btree ("_parent_id");
  CREATE INDEX "maratua_jaga_foto_idx" ON "maratua_jaga" USING btree ("foto_id");
  CREATE INDEX "maratua_jaga_program_idx" ON "maratua_jaga" USING btree ("program_id");
  CREATE INDEX "maratua_cara_ke_sana_dari_berau_order_idx" ON "maratua_cara_ke_sana_dari_berau" USING btree ("_order");
  CREATE INDEX "maratua_cara_ke_sana_dari_berau_parent_id_idx" ON "maratua_cara_ke_sana_dari_berau" USING btree ("_parent_id");
  CREATE INDEX "maratua_cara_ke_sana_dari_luar_order_idx" ON "maratua_cara_ke_sana_dari_luar" USING btree ("_order");
  CREATE INDEX "maratua_cara_ke_sana_dari_luar_parent_id_idx" ON "maratua_cara_ke_sana_dari_luar" USING btree ("_parent_id");
  CREATE INDEX "maratua_foto_hero_idx" ON "maratua" USING btree ("foto_hero_id");
  CREATE INDEX "maratua_kartu_hero_kartu_hero_foto_idx" ON "maratua" USING btree ("kartu_hero_foto_id");
  CREATE INDEX "maratua_foto_profil_idx" ON "maratua" USING btree ("foto_profil_id");
  CREATE INDEX "maratua_kampung_teluk_harapan_kampung_teluk_harapan_foto_idx" ON "maratua" USING btree ("kampung_teluk_harapan_foto_id");
  CREATE INDEX "maratua_kampung_payung_payung_kampung_payung_payung_foto_idx" ON "maratua" USING btree ("kampung_payung_payung_foto_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "maratua_galeri" CASCADE;
  DROP TABLE "maratua_profil" CASCADE;
  DROP TABLE "maratua_jaga" CASCADE;
  DROP TABLE "maratua_cara_ke_sana_dari_berau" CASCADE;
  DROP TABLE "maratua_cara_ke_sana_dari_luar" CASCADE;
  DROP TABLE "maratua" CASCADE;
  DROP TYPE "public"."enum_maratua_jaga_tab";`)
}
