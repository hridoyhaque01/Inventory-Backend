enum Category {
  ELECTRONICS = 'ELECTRONICS',
  ELECTRICAL = 'ELECTRICAL',
}

enum PurchaseType {
  partial = 'PARTIAL',
  due = 'DUE',
  fullPay = 'FULLPAYMENT',
  duePay = 'DUEPAYMENT',
  extraPay = 'EXTRAPAYMENT',
  dueExtraPay = 'DUEEXTRAPAYMENT',
}

export { Category, PurchaseType };
