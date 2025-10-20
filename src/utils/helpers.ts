import { PurchaseType } from 'src/config';

const getUnixTime = (type: string = 's', extraTime: number = 0): number => {
  const time = Date.now();
  const extraMilliseconds = extraTime * 60 * 1000;
  const convertedTime =
    type === 'ms'
      ? Math.floor((time + extraMilliseconds) / 1000)
      : time + extraMilliseconds;
  return convertedTime;
};

const getOtp = (digits: number = 6): number => {
  const otp = Math.floor(
    10 ** (digits - 1) + Math.random() * 9 * 10 ** (digits - 1),
  );
  return otp;
};

const filterUndefined = (obj: Record<string, any>) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
};

const isEmptyObj = (obj: Record<string, any>) => {
  return Object.entries(obj).length === 0;
};

const getPurchaseType = (amount: number = 0, totalAmount: number = 0) => {
  if (amount === 0) {
    return PurchaseType.fullPay;
  } else if (amount > 0) {
    return PurchaseType.partial;
  } else if (amount > totalAmount) {
    return PurchaseType.extraPay;
  } else {
    return PurchaseType.duePay;
  }
};

export { filterUndefined, getOtp, getPurchaseType, getUnixTime, isEmptyObj };
