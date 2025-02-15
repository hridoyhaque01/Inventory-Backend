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

export type { ICreateDealer, IUpdateDealer };
