-- CreateEnum
CREATE TYPE "ModeVoyage" AS ENUM ('manuel', 'automatique');

-- CreateEnum
CREATE TYPE "StatutVoyage" AS ENUM ('brouillon', 'en_cours', 'confirme');

-- CreateEnum
CREATE TYPE "OrigineActivite" AS ENUM ('predefinie', 'ajoutee_client');

-- CreateEnum
CREATE TYPE "TypeLogement" AS ENUM ('hotel', 'ryokan', 'auberge_jeunesse', 'autre');

-- CreateEnum
CREATE TYPE "StatutGuide" AS ENUM ('non_demande', 'en_recherche', 'attribue');

-- CreateEnum
CREATE TYPE "TypeVol" AS ENUM ('direct', 'escale');

-- CreateTable
CREATE TABLE "client" (
    "id" UUID NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telephone" TEXT,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voyage" (
    "id" UUID NOT NULL,
    "client_id" UUID NOT NULL,
    "nom_dossier" TEXT NOT NULL,
    "mode" "ModeVoyage" NOT NULL,
    "statut" "StatutVoyage" NOT NULL DEFAULT 'brouillon',
    "date_debut" DATE,
    "date_fin" DATE,
    "budget_total" DECIMAL(12,2),
    "montant_deja_epargne" DECIMAL(12,2),
    "epargne_mensuelle" DECIMAL(12,2),
    "type_vol" "TypeVol",
    "consentement_sante" BOOLEAN NOT NULL DEFAULT false,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voyage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voyageur" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "allergies" TEXT,
    "aliments_exclus" TEXT,
    "mobilite_reduite" BOOLEAN NOT NULL DEFAULT false,
    "poussette" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "voyageur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "animal_compagnie" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "race" TEXT,
    "vaccins_a_jour" BOOLEAN,
    "noms_vaccins" TEXT,

    CONSTRAINT "animal_compagnie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ville_etape" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "nom_ville" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL,
    "nb_jours" INTEGER NOT NULL,

    CONSTRAINT "ville_etape_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activite" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "ville_etape_id" UUID,
    "titre" TEXT NOT NULL,
    "origine" "OrigineActivite" NOT NULL,

    CONSTRAINT "activite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logement" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "ville_etape_id" UUID NOT NULL,
    "type" "TypeLogement" NOT NULL,

    CONSTRAINT "logement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visa_guide" (
    "id" UUID NOT NULL,
    "voyage_id" UUID NOT NULL,
    "type_visa_recommande" TEXT,
    "souhaite_guide" BOOLEAN NOT NULL DEFAULT false,
    "statut_attribution_guide" "StatutGuide" NOT NULL DEFAULT 'non_demande',

    CONSTRAINT "visa_guide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "voyage_statut_idx" ON "voyage"("statut");

-- CreateIndex
CREATE INDEX "voyage_client_id_idx" ON "voyage"("client_id");

-- CreateIndex
CREATE UNIQUE INDEX "voyage_nom_dossier_key" ON "voyage"("nom_dossier");

-- CreateIndex
CREATE INDEX "voyageur_voyage_id_idx" ON "voyageur"("voyage_id");

-- CreateIndex
CREATE INDEX "animal_compagnie_voyage_id_idx" ON "animal_compagnie"("voyage_id");

-- CreateIndex
CREATE INDEX "ville_etape_voyage_id_idx" ON "ville_etape"("voyage_id");

-- CreateIndex
CREATE INDEX "activite_voyage_id_idx" ON "activite"("voyage_id");

-- CreateIndex
CREATE INDEX "logement_voyage_id_idx" ON "logement"("voyage_id");

-- CreateIndex
CREATE UNIQUE INDEX "visa_guide_voyage_id_key" ON "visa_guide"("voyage_id");

-- AddForeignKey
ALTER TABLE "voyage" ADD CONSTRAINT "voyage_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyageur" ADD CONSTRAINT "voyageur_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "animal_compagnie" ADD CONSTRAINT "animal_compagnie_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ville_etape" ADD CONSTRAINT "ville_etape_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activite" ADD CONSTRAINT "activite_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activite" ADD CONSTRAINT "activite_ville_etape_id_fkey" FOREIGN KEY ("ville_etape_id") REFERENCES "ville_etape"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logement" ADD CONSTRAINT "logement_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logement" ADD CONSTRAINT "logement_ville_etape_id_fkey" FOREIGN KEY ("ville_etape_id") REFERENCES "ville_etape"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visa_guide" ADD CONSTRAINT "visa_guide_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
