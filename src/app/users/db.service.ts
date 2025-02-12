import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  envConfig,
  ErrorResponse,
  HashService,
  loggerConfig,
  MailService,
  PrismaService,
  RedisService,
  UploadService,
} from 'src/config';
import { getOtp, getUnixTime } from 'src/utils/helpers';
import {
  IForgotOtp,
  IPasswordChange,
  IProfileUpdate,
  ISignUp,
  ISignupOtp,
} from './users.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redisService: RedisService,
    private readonly hashService: HashService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private uploadService: UploadService,
  ) {}

  async userSignIn(data: any) {
    const { email } = data;
    const user = await this.db.user.findUnique({
      where: {
        email,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const isPasswordMatch = await this.hashService.comparePasswords(
      data.password,
      user.password,
    );
    if (!isPasswordMatch) {
      throw new ErrorResponse('Invalid Credential', HttpStatus.BAD_REQUEST);
    }

    const env = envConfig();
    const token = await this.jwtService.signAsync(
      {
        id: user.id,
      },
      {
        expiresIn: env.jwt.expireIn,
      },
    );

    return { ...user, token };
  }

  async userSignUp(data: ISignUp) {
    const dbUser = await this.db.user.findFirst({
      where: {
        OR: [{ username: data.username }, { email: data.email }],
      },
    });
    if (dbUser) {
      throw new ErrorResponse(
        'Username or Email is already exist',
        HttpStatus.BAD_REQUEST,
      );
    }
    const password = await this.hashService.hashPassword(data.password);
    loggerConfig.info(`user first ${JSON.stringify(data)}`);

    loggerConfig.info(`user second ${JSON.stringify(data)}`);
    const otp = getOtp();
    const expireAt = getUnixTime('s', 2);
    const user: ISignUp = {
      ...data,
      password,
      otp,
      expireAt,
    };
    this.mailService.sendMail('otp-mail', data.email, {
      name: data.username,
      otp: otp?.toString(),
    });
    this.redisService.set(`signup:${data.email}`, JSON.stringify(user), 300);
    return;
  }

  async resendSignUpOtp(email: string) {
    const redisUser = await this.redisService.get(`signup:${email}`);
    console.log(`redisUser for ${email}`, redisUser);
    if (!redisUser) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const user = JSON.parse(redisUser);
    const otp = getOtp();
    const expireAt = getUnixTime('s', 2);
    user.otp = otp;
    user.expireAt = expireAt;
    this.mailService.sendMail('otp-mail', email, {
      name: user.username,
      otp: otp?.toString(),
    });
    this.redisService.set(`signup:${email}`, JSON.stringify(user), 300);
    return {
      email,
    };
  }

  async verifySignupOtp(data: ISignupOtp) {
    const redisUser = await this.redisService.get(`signup:${data.email}`);
    if (!redisUser) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const user = JSON.parse(redisUser);
    if (user.otp !== data.otp || user?.expireAt < getUnixTime('s')) {
      throw new ErrorResponse('Invalid otp', HttpStatus.BAD_REQUEST);
    }

    const dbUser = await this.db.user.create({
      data: {
        username: user.username,
        email: user.email,
        password: user.password,
      },
    });

    const env = envConfig();
    const token = await this.jwtService.signAsync(
      {
        id: dbUser.id,
      },
      {
        expiresIn: env.jwt.expireIn,
      },
    );
    this.redisService.delete(`signup:${data.email}`);

    return {
      token,
      ...dbUser,
    };
  }

  async forgotPassword(email: string) {
    const user = await this.db.user.findUnique({
      where: {
        email,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const otp = getOtp();
    const expireAt = getUnixTime('s', 2);
    const redisData = {
      email: email,
      otp: otp,
      expireAt: expireAt,
    };
    this.mailService.sendMail('otp-mail', email, {
      name: user.username,
      otp: otp?.toString(),
    });
    this.redisService.set(
      `forgot-password:${email}`,
      JSON.stringify(redisData),
      300,
    );
    return {
      email,
    };
  }

  async verifyForgotPasswordOtp(data: IForgotOtp) {
    const redisData = await this.redisService.get(
      `forgot-password:${data.email}`,
    );
    if (!redisData) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const user = JSON.parse(redisData);
    if (user.otp !== data.otp || user.expireAt < getUnixTime('s')) {
      throw new ErrorResponse('Invalid otp', HttpStatus.BAD_REQUEST);
    }
    const password = await this.hashService.hashPassword(data.password);
    await this.db.user.update({
      where: {
        email: data.email,
      },
      data: {
        password,
      },
    });
    return;
  }

  async changePassword(data: IPasswordChange, id: string) {
    const user = await this.db.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    const isPasswordMatch = await this.hashService.comparePasswords(
      data.oldPassword,
      user.password,
    );
    if (!isPasswordMatch) {
      throw new ErrorResponse('Invalid password', HttpStatus.BAD_REQUEST);
    }
    const password = await this.hashService.hashPassword(data.newPassword);
    await this.db.user.update({
      where: {
        id,
      },
      data: {
        password,
        updatedAt: new Date(),
      },
    });
    return;
  }

  async removeUser(id: string) {
    const user = await this.db.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    await this.db.user.delete({
      where: {
        id,
      },
    });
    await this.redisService.delete(`auth:${user}`);
    return;
  }

  async updateProfile(data: IProfileUpdate, id: string) {
    const user = await this.db.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }

    const { host } = envConfig().server;

    let imageUrl = user.imageUrl;
    if (data?.imageUrl) {
      const url = data?.imageUrl?.split(`${host}/`)[1];
      imageUrl = await this.uploadService.moveImage(url, 'users');
      this.uploadService.removeImage(user.imageUrl);
    }

    loggerConfig.info(`imageUrl ${imageUrl}`);

    return await this.db.user.update({
      where: {
        id,
      },
      data: {
        ...data,
        imageUrl,
        updatedAt: new Date(),
      },
    });
  }

  async getUserById(id: string) {
    const user = await this.db.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) {
      throw new ErrorResponse('User not found', HttpStatus.NOT_FOUND);
    }
    return user;
  }
}
