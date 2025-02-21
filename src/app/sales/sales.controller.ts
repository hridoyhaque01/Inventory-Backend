import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { loggerConfig } from 'src/config';
import AuthGuard from 'src/middlewares/auth.guard';
import { SalesService } from './sales.service';

@Controller('sales')
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @UseGuards(AuthGuard)
  @Get('/all')
  async getAllSales(@Res() res: Response) {
    const data = await this.service.getAll();
    if (data.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No sales found',
      });
    } else {
      return res.status(200).json({
        data: data,
        status: 200,
        message: 'All sales fetched successfully',
      });
    }
  }

  @UseGuards(AuthGuard)
  @Post('/create')
  async createSale(@Body('data') data: string, @Res() res: Response) {
    const sale = await this.service.create(data);
    loggerConfig.info(`Sale created: ${JSON.stringify(sale)}`);
    return res.status(201).json({
      data: sale,
      status: 201,
      message: 'Sale created successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Delete('/delete/:salesId')
  async deleteSale(@Param('salesId') salesId: string, @Res() res: Response) {
    await this.service.delete(salesId);
    return res.status(200).json({
      data: null,
      status: 200,
      message: 'Sale deleted successfully',
    });
  }
}
