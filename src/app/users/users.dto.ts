import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsNumber } from 'class-validator';

class LoginUserDto {
  @IsEmail({}, { message: 'Invalid email' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @Expose()
  email: string;

  @IsNotEmpty({ message: 'Password cannot be empty' })
  @Expose()
  password: string;
}

class RegisterUserDto {
  @IsNotEmpty({ message: 'Username cannot be empty' })
  @Expose()
  username: string;

  @IsEmail({}, { message: 'Invalid email' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @Expose()
  email: string;

  @IsNotEmpty({ message: 'Password cannot be empty' })
  @Expose()
  password: string;
}

class OtpUserDto {
  @IsEmail({}, { message: 'Invalid email' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @Expose()
  email: string;

  @IsNumber({}, { message: 'Otp must be a number' })
  @IsNotEmpty({ message: 'Otp cannot be empty' })
  @Expose()
  otp: number;
}

class ForgotOtpDto {
  @IsEmail({}, { message: 'Invalid email' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @Expose()
  email: string;

  @IsNumber({}, { message: 'Otp must be a number' })
  @IsNotEmpty({ message: 'Otp cannot be empty' })
  @Expose()
  otp: number;

  @IsNotEmpty({ message: 'Password cannot be empty' })
  @Expose()
  password: number;
}

class PasswordChangeDto {
  @IsNotEmpty({ message: 'Old password cannot be empty' })
  @Expose()
  oldPassword: string;

  @IsNotEmpty({ message: 'New password be empty' })
  @Expose()
  newPassword: number;
}

class UserProfileUpdateDto {
  @Expose()
  username: string;

  @Expose()
  image_url?: string;
}

export {
  ForgotOtpDto,
  LoginUserDto,
  OtpUserDto,
  PasswordChangeDto,
  RegisterUserDto,
  UserProfileUpdateDto,
};
