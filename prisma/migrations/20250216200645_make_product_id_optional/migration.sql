-- AlterTable
ALTER TABLE "ProductHistory" ALTER COLUMN "product_id" DROP NOT NULL,
ALTER COLUMN "dealer_id" DROP NOT NULL,
ALTER COLUMN "stock_id" DROP NOT NULL;
