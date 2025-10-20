import { Expose, Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { Category } from 'src/config';

export class CreateProduct {
  @IsNotEmpty({ message: 'Brand name is required' })
  @Expose()
  brand_name: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  sub_brand_name: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  sub_brand_code: string;

  @IsNotEmpty({ message: 'Product name is required' })
  @Expose()
  product_name: string;

  @IsNotEmpty({ message: 'Product code is required' })
  @Expose()
  product_code: string;

  @IsEnum(Category, { message: 'Invalid category' })
  @IsNotEmpty({ message: 'Product category is required' })
  @Expose()
  category: Category;
}

export class UpdateProduct {
  @Expose()
  brand_name: string;

  @Expose()
  sub_brand_name?: string;

  @Expose()
  sub_brand_code?: string;

  @Expose()
  product_name: string;

  @IsEnum(Category, { message: 'Invalid category' })
  @Expose()
  category: Category;
}

export class PurchaseProduct {
  @IsNotEmpty({ message: 'Product id is required' })
  @Expose()
  product_id: string;

  @IsNotEmpty({ message: 'Dealer id is required' })
  @Expose()
  dealer_id: string;

  @Expose()
  stock_id?: string;

  @IsNumber({}, { message: 'Quantity must be a number' })
  @IsNotEmpty({ message: 'Quantity is required' })
  @Expose()
  quantity: number;

  @IsNumber({}, { message: 'Price must be a number' })
  @IsNotEmpty({ message: 'Price is required' })
  @Expose()
  price: number;

  @IsNumber({}, { message: 'Total amount be a number' })
  @IsNotEmpty({ message: 'Total amount is required' })
  @Expose()
  total_amount: number;

  @IsNumber({}, { message: 'Paid amount be a number' })
  @IsNotEmpty({ message: 'Paid amount is required' })
  @Expose()
  paid_amount: number;

  @IsNumber({}, { message: 'Due amount be a number' })
  @IsNotEmpty({ message: 'Due amount is required' })
  @Expose()
  due_amount: number;

  @IsNotEmpty({ message: 'Purchase date is required' })
  @Expose()
  purchase_date: Date;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  guaranty_date?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  warranty_date?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  guaranty_duration?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  warranty_duration?: string;
}
