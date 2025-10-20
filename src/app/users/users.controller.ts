import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import AuthGuard from 'src/middlewares/auth.guard';
import { UsersService } from './users.service';

@Controller('auth')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Post('/signin')
  async signIn(@Body('data') data: string, @Res() res: Response) {
    console.log('data', data);
    const user = await this.service.userSignIn(data);
    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: 'Successfully signed in',
    });
  }

  @Post('/signup')
  async signUp(@Body('data') data: string, @Res() res: Response) {
    const user = await this.service.userSignUp(data);
    const message = user?.token
      ? 'User created successfully'
      : 'Otp sent successfully';
    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: message,
    });
  }

  @Get('/resend-otp/:email')
  async resendOtp(@Param('email') email: string, @Res() res: Response) {
    const user = await this.service.resendSignupOtp(email);
    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: 'Otp sent successfully',
    });
  }

  @Post('/verify-otp')
  async verifyOtp(@Body('data') data: string, @Res() res: Response) {
    const user = await this.service.verifyOtp(data);
    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: 'Registration successful',
    });
  }

  @Get('/forgot-password/:email')
  async forgotPassword(@Param('email') email: string, @Res() res: Response) {
    const user = await this.service.forgotPassword(email);
    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: 'Otp sent successfully',
    });
  }

  @Post('/reset-password')
  async verifyForgotOtp(@Body('data') data: string, @Res() res: Response) {
    await this.service.verifyForgotOtp(data);
    return res.status(HttpStatus.OK).json({
      data: null,
      status: HttpStatus.OK,
      message: 'Password reset successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/change-password')
  async changePassword(
    @Body('data') data: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const auth = req['user'];
    const { id = 0 } = auth || {};
    await this.service.changePassword(data, id);
    return res.status(HttpStatus.OK).json({
      data: null,
      status: HttpStatus.OK,
      message: 'Password changed successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/change-password')
  async updateProfile(
    @Body('data') data: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const auth = req['user'];
    const { id = 0 } = auth || {};
    await this.service.changePassword(data, id);
    return res.status(HttpStatus.OK).json({
      data: null,
      status: HttpStatus.OK,
      message: 'Password changed successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Delete('/remove-user/:id')
  async removeUser(@Param('id') id: string, @Res() res: Response) {
    await this.service.removeUser(id);
    return res.status(HttpStatus.OK).json({
      data: null,
      status: HttpStatus.OK,
      message: 'User removed successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/update-profile/:id')
  async updateUserProfile(
    @Param('id') id: string,
    @Body('data') data: string,
    @Res() res: Response,
  ) {
    const user = await this.service.updateProfile(data, id);

    return res.status(HttpStatus.OK).json({
      data: user,
      status: HttpStatus.OK,
      message: 'Profile updated successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Get('/profile/:id')
  async getUserProfileById(@Param('id') id: string, @Res() res: Response) {
    const users = await this.service.getUserProfile(id);
    return res.status(HttpStatus.OK).json({
      data: users,
      status: HttpStatus.OK,
      message: 'User fetched successfully',
    });
  }
}
