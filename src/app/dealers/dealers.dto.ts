import { Expose, Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class CreateDealer {
  @IsNotEmpty({ message: 'Dealer name is required' })
  @Expose()
  name: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  email?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  phone?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  address?: string;

  @Transform(({ value }) => (value === '' ? 'N/A' : value))
  @Expose()
  provide_service?: string;
}

export class UpdateDealer {
  @Expose()
  name: string;

  @Expose()
  email?: string;

  @Expose()
  phone?: string;

  @Expose()
  address?: string;

  @Expose()
  provide_service?: string;
}

export class DealerPayment {
  @IsNumber({}, { message: 'Amount must be a number' })
  @IsNotEmpty({ message: 'Amount is required' })
  @Expose()
  amount?: number;

  @IsNotEmpty({ message: 'Payment date is required' })
  @Expose()
  payment_date?: string;
}
