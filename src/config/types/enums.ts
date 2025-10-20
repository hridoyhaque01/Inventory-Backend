enum Category {
  ELECTRONICS = 'ELECTRONICS',
  ELECTRICAL = 'ELECTRICAL',
}
enum CusomerRole {
  normal = 'NORMAL',
  reseller = 'RESELLER',
}

enum PurchaseType {
  partial = 'PARTIAL',
  due = 'DUE',
  fullPay = 'FULLPAYMENT',
  duePay = 'DUEPAYMENT',
  extraPay = 'EXTRAPAYMENT',
  dueExtraPay = 'DUEEXTRAPAYMENT',
}

enum IssueStatus {
  open = 'OPEN',
  hold = 'HOLD',
  pending = 'PENDING',
  resolved = 'RESOLVED',
}

enum IssueType {
  none = 'NONE',
  warenty = 'WARENTY',
  guarantee = 'GUARANTEE',
}

export { Category, CusomerRole, IssueStatus, IssueType, PurchaseType };
