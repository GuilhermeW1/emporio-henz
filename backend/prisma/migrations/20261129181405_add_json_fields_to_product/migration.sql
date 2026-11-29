-- AlterTable
ALTER TABLE "products" ADD COLUMN     "characteristics" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "colors" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "images" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "productSpecs" JSONB NOT NULL DEFAULT '[]';
