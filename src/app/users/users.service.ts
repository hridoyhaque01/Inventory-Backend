import { HttpStatus, Injectable } from '@nestjs/common';
import { instanceToPlain, plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { DbService } from './db.service';
import { SerializedUserData } from './serialize.model';
import {
  ForgotOtpDto,
  LoginUserDto,
  OtpUserDto,
  PasswordChangeDto,
  RegisterUserDto,
  UserProfileUpdateDto,
} from './users.dto';
import { IProfileUpdate, ISignUp } from './users.types';

@Injectable()
export class UsersService {
  constructor(private readonly db: DbService) {}
  async userSignIn(formData: string): Promise<any> {
    try {
      loggerConfig.error(`User sign in request data: ${formData}`);
      if (!formData) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(formData);
      const data = plainToClass(LoginUserDto, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(data);
      const user = await this.db.userSignIn(data);
      const serializedUser = new SerializedUserData(user);
      const response = instanceToPlain(serializedUser);
      return response;
    } catch (error) {
      loggerConfig.error(`User sign in error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async userSignUp(data: string): Promise<any> {
    try {
      loggerConfig.info(`User sign up request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData: ISignUp = plainToClass(RegisterUserDto, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      await this.db.userSignUp(formData);
      return { email: formData?.email };
    } catch (error) {
      loggerConfig.error(`User sign up error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async resendSignupOtp(email: string): Promise<any> {
    try {
      loggerConfig.error(`Resend OTP request data: ${email}`);
      if (!email) {
        throw new ErrorResponse('Email not found', HttpStatus.BAD_REQUEST);
      }
      const user = await this.db.resendSignUpOtp(email);
      return user;
    } catch (error) {
      loggerConfig.error(`Resend OTP error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async verifyOtp(data: string): Promise<any> {
    try {
      loggerConfig.error(`Verify OTP request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(OtpUserDto, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const user = await this.db.verifySignupOtp(parsedData);
      const serializedUser = new SerializedUserData(user);
      const response = instanceToPlain(serializedUser);
      return response;
    } catch (error) {
      loggerConfig.error(`Verify OTP error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async forgotPassword(email: string): Promise<any> {
    try {
      if (!email) {
        throw new ErrorResponse('Email not found', HttpStatus.BAD_REQUEST);
      }
      loggerConfig.error(`Forgot password request data====: ${email}`);
      return await this.db.forgotPassword(email);
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async verifyForgotOtp(data: string): Promise<any> {
    try {
      loggerConfig.error(`Verify forgot OTP request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(ForgotOtpDto, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      return await this.db.verifyForgotPasswordOtp(parsedData);
    } catch (error) {
      loggerConfig.error(`Verify forgot OTP error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async changePassword(data: string, id: string): Promise<any> {
    try {
      loggerConfig.error(`Change password request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      if (!id) {
        throw new ErrorResponse('Invalid token', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(PasswordChangeDto, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      return await this.db.changePassword(parsedData, id);
    } catch (error) {
      loggerConfig.error(`Change password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async removeUser(id: string): Promise<any> {
    try {
      loggerConfig.error(`Remove user request data: ${id}`);
      if (!id) {
        throw new ErrorResponse('Invalid token', HttpStatus.BAD_REQUEST);
      }
      return await this.db.removeUser(id);
    } catch (error) {
      loggerConfig.error(`Remove user error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateProfile(data: string, id: string): Promise<any> {
    try {
      let formData: IProfileUpdate;
      if (data) {
        const parsedData = JSON.parse(data);
        formData = plainToClass(UserProfileUpdateDto, parsedData, {
          excludeExtraneousValues: true,
        });
        await validateOrReject(formData);
      }
      if (formData?.username || formData?.image_url) {
        const user = await this.db.updateProfile(formData, id);
        const serializedUser = new SerializedUserData(user);
        const response = instanceToPlain(serializedUser);
        return response;
      } else {
        throw new ErrorResponse('No field to update', HttpStatus.BAD_REQUEST);
      }
    } catch (error) {
      loggerConfig.error(`Update profile error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async getUserProfile(id: string): Promise<any> {
    try {
      if (!id) {
        throw new ErrorResponse('User id not found', HttpStatus.BAD_REQUEST);
      }
      const user = await this.db.getUserById(id);
      const serializedUser = new SerializedUserData(user);
      const response = instanceToPlain(serializedUser);
      return response;
    } catch (error) {
      loggerConfig.error(`Get user profile error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error.message || error, HttpStatus.BAD_REQUEST);
    }
  }
}
