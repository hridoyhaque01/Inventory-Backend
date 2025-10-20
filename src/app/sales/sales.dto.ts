import { Expose, Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, ValidateNested } from 'class-validator';

class SalesOrder {
  @IsNotEmpty({ message: 'Stock ID is required' })
  @Expose()
  stock_id: string;

  @IsNotEmpty({ message: 'Price is required' })
  @Expose()
  price: number;

  @IsNotEmpty({ message: 'Quantity is required' })
  @Expose()
  quantity: number;
}

export class CreateSales {
  @IsNumber()
  @IsNotEmpty({ message: 'Total amount is required' })
  @Expose()
  total_amount: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Paid amount is required' })
  @Expose()
  paid_amount: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Due amount is required' })
  @Expose()
  due_amount: number;

  @IsNotEmpty({ message: 'Purchase date is required' })
  @Expose()
  purchase_date: string;

  @ValidateNested({ each: true })
  @Type(() => SalesOrder)
  @IsNotEmpty({ message: 'Orders are required' })
  @Expose()
  orders: SalesOrder[];

  @IsNotEmpty({ message: 'Customer ID is required' })
  @Expose()
  customer_id: string;
}
