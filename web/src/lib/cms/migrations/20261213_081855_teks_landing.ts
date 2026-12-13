import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "teks_landing" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"pemuat" varchar,
  	"bab1_judul" varchar,
  	"bab1_kalimat" varchar,
  	"bab1_ajakan" varchar,
  	"bab2_judul" varchar,
  	"bab2_isi" varchar,
  	"bab3_masalah_air_kata" varchar,
  	"bab3_masalah_air_kalimat" varchar,
  	"bab3_masalah_air_isi" varchar,
  	"bab3_masalah_air_program_id" integer,
  	"bab3_masalah_sampah_kata" varchar,
  	"bab3_masalah_sampah_kalimat" varchar,
  	"bab3_masalah_sampah_isi" varchar,
  	"bab3_masalah_sampah_program_id" integer,
  	"bab3_masalah_pesisir_kata" varchar,
  	"bab3_masalah_pesisir_kalimat" varchar,
  	"bab3_masalah_pesisir_isi" varchar,
  	"bab3_masalah_pesisir_program_id" integer,
  	"bab3_masalah_sehat_kata" varchar,
  	"bab3_masalah_sehat_kalimat" varchar,
  	"bab3_masalah_sehat_isi" varchar,
  	"bab3_masalah_sehat_program_id" integer,
  	"bab3_masalah_usaha_kata" varchar,
  	"bab3_masalah_usaha_kalimat" varchar,
  	"bab3_masalah_usaha_isi" varchar,
  	"bab3_masalah_usaha_program_id" integer,
  	"bab3_penutup" varchar,
  	"bab4_judul" varchar,
  	"bab4_isi" varchar,
  	"bab4_klaster_saintek_bidang" varchar,
  	"bab4_klaster_saintek_fokus" varchar,
  	"bab4_klaster_soshum_bidang" varchar,
  	"bab4_klaster_soshum_fokus" varchar,
  	"bab4_klaster_agro_bidang" varchar,
  	"bab4_klaster_agro_fokus" varchar,
  	"bab4_klaster_medika_bidang" varchar,
  	"bab4_klaster_medika_fokus" varchar,
  	"bab4_klaster_multidisipliner_bidang" varchar,
  	"bab4_klaster_multidisipliner_fokus" varchar,
  	"bab5_judul" varchar,
  	"bab5_isi" varchar,
  	"bab6_judul" varchar,
  	"bab6_persiapan" varchar,
  	"bab7_kalimat" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "teks_landing_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"programs_id" integer
  );
  
  ALTER TABLE "teks_landing" ADD CONSTRAINT "teks_landing_bab3_masalah_air_program_id_programs_id_fk" FOREIGN KEY ("bab3_masalah_air_program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teks_landing" ADD CONSTRAINT "teks_landing_bab3_masalah_sampah_program_id_programs_id_fk" FOREIGN KEY ("bab3_masalah_sampah_program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teks_landing" ADD CONSTRAINT "teks_landing_bab3_masalah_pesisir_program_id_programs_id_fk" FOREIGN KEY ("bab3_masalah_pesisir_program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teks_landing" ADD CONSTRAINT "teks_landing_bab3_masalah_sehat_program_id_programs_id_fk" FOREIGN KEY ("bab3_masalah_sehat_program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teks_landing" ADD CONSTRAINT "teks_landing_bab3_masalah_usaha_program_id_programs_id_fk" FOREIGN KEY ("bab3_masalah_usaha_program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teks_landing_rels" ADD CONSTRAINT "teks_landing_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."teks_landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teks_landing_rels" ADD CONSTRAINT "teks_landing_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "teks_landing_bab3_masalah_air_bab3_masalah_air_program_idx" ON "teks_landing" USING btree ("bab3_masalah_air_program_id");
  CREATE INDEX "teks_landing_bab3_masalah_sampah_bab3_masalah_sampah_pro_idx" ON "teks_landing" USING btree ("bab3_masalah_sampah_program_id");
  CREATE INDEX "teks_landing_bab3_masalah_pesisir_bab3_masalah_pesisir_p_idx" ON "teks_landing" USING btree ("bab3_masalah_pesisir_program_id");
  CREATE INDEX "teks_landing_bab3_masalah_sehat_bab3_masalah_sehat_progr_idx" ON "teks_landing" USING btree ("bab3_masalah_sehat_program_id");
  CREATE INDEX "teks_landing_bab3_masalah_usaha_bab3_masalah_usaha_progr_idx" ON "teks_landing" USING btree ("bab3_masalah_usaha_program_id");
  CREATE INDEX "teks_landing_rels_order_idx" ON "teks_landing_rels" USING btree ("order");
  CREATE INDEX "teks_landing_rels_parent_idx" ON "teks_landing_rels" USING btree ("parent_id");
  CREATE INDEX "teks_landing_rels_path_idx" ON "teks_landing_rels" USING btree ("path");
  CREATE INDEX "teks_landing_rels_programs_id_idx" ON "teks_landing_rels" USING btree ("programs_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "teks_landing" CASCADE;
  DROP TABLE "teks_landing_rels" CASCADE;`)
}
