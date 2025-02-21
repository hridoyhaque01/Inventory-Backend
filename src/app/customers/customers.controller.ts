import {
  Body,
  Controller,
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
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  @UseGuards(AuthGuard)
  @Get('/all')
  async getAllCustomers(@Res() res: Response) {
    const customers = await this.service.all();
    if (customers.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No customers found',
      });
    }
    return res.status(200).json({
      data: customers,
      status: HttpStatus.OK,
      message: 'All customers fetched successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/create')
  async createCustomer(
    @Body('data') data: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const auth = req['user'];
    const { id = 0 } = auth || {};
    const customer = await this.service.create(data, id);
    return res.status(201).json({
      data: customer,
      status: HttpStatus.CREATED,
      message: 'customer created successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/update/:id')
  async updateCustomer(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const customer = await this.service.update(data, id);
    return res.status(201).json({
      data: customer,
      status: HttpStatus.OK,
      message: 'customer update successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/payment/:id')
  async payCustomer(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const customer = await this.service.pay(id, data);
    return res.status(201).json({
      data: customer,
      status: HttpStatus.OK,
      message: 'customer payment successfully',
    });
  }
}
