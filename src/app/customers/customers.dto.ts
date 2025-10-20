import { Expose, Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';
import { CusomerRole } from 'src/config';

export class CreateCustomer {
  @IsNotEmpty({ message: 'Customer name is required' })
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

  @Transform(({ value }) => (value === '' ? CusomerRole.normal : value))
  @Expose()
  role?: CusomerRole;
}

export class UpdateCustomer {
  @Expose()
  name: string;

  @Expose()
  email?: string;

  @Expose()
  phone?: string;

  @Expose()
  address?: string;

  @Expose()
  role?: string;
}

export class CustomerPayment {
  @IsNumber({}, { message: 'Amount must be a number' })
  @IsNotEmpty({ message: 'Amount is required' })
  @Expose()
  amount?: number;

  @IsNotEmpty({ message: 'Payment date is required' })
  @Expose()
  payment_date?: string;
}
