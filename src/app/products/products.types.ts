import { Category } from 'src/config';

interface ICreateProduct {
  brand_name: string;
  sub_brand_code: string;
  sub_brand_name?: string;
  product_name: string;
  product_code: string;
  category: Category;
}

interface IUpdateProduct {
  brand_name?: string;
  sub_brand_name?: string;
  product_name?: string;
  category?: Category;
}

interface IPurchaseProduct {
  product_id: string;
  dealer_id: string;
  stock_id?: string;
  quantity: number;
  price: number;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  purchase_date: Date;
  guaranty_date?: string;
  warranty_date?: string;
  guaranty_duration?: string;
  warranty_duration?: string;
}

export type { ICreateProduct, IPurchaseProduct, IUpdateProduct };
