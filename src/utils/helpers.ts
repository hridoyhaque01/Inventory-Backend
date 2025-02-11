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
    Object.entries(obj).filter(([_, value]) => value !== undefined),
  );
};

const isEmptyObj = (obj: Record<string, any>) => {
  return Object.entries(obj).length === 0;
};

const getObjectId = (): string => {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const machineId = Math.random().toString(16).slice(2, 8);
  const processId = Math.floor(Math.random() * 65536)
    .toString(16)
    .padStart(4, '0');
  const counter = Math.floor(Math.random() * 16777216)
    .toString(16)
    .padStart(6, '0');
  const objectId = timestamp + machineId + processId + counter;
  return objectId;
};

export { filterUndefined, getObjectId, getOtp, getUnixTime, isEmptyObj };
