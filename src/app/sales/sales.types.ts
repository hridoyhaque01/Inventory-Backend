interface ISalesOrder {
  stock_id: string;
  price: number;
  quantity: number;
}

interface ICreateSales {
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  purchase_date: string;
  orders: ISalesOrder[];
  customer_id: string;
}

export type { ICreateSales };
