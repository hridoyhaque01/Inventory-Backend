interface ISignUp {
  image_url?: string;
  username: string;
  email: string;
  password: string;
  otp?: number;
  expireAt?: number;
}

interface ISignupOtp {
  email: string;
  otp: number;
}

interface IForgotOtp {
  email: string;
  otp: number;
  password: string;
}

interface IPasswordChange {
  oldPassword: string;
  newPassword: string;
}

interface IProfileUpdate {
  username?: string;
  image_url?: string;
}

export type {
  IForgotOtp,
  IPasswordChange,
  IProfileUpdate,
  ISignUp,
  ISignupOtp,
};
