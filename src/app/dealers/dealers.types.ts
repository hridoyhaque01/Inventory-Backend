interface ICreateDealer {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  provide_service?: string;
}

interface IUpdateDealer {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  provide_service?: string;
}

interface IDealerPayment {
  amount?: number;
  payment_date?: string;
}

export type { ICreateDealer, IDealerPayment, IUpdateDealer };
