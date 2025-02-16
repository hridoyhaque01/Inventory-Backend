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
import { DealersService } from './dealers.service';

@Controller('dealers')
export class DealersController {
  constructor(private readonly service: DealersService) {}

  @UseGuards(AuthGuard)
  @Get('/all')
  async getAllDealers(@Res() res: Response) {
    const dealers = await this.service.all();
    if (dealers.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No dealers found',
      });
    }
    return res.status(200).json({
      data: dealers,
      status: HttpStatus.OK,
      message: 'All dealers fetched successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/create')
  async createDealer(
    @Body('data') data: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const auth = req['user'];
    const { id = 0 } = auth || {};
    const dealer = await this.service.create(data, id);
    return res.status(201).json({
      data: dealer,
      status: HttpStatus.CREATED,
      message: 'dealer created successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/update/:id')
  async updateDealer(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const dealer = await this.service.update(data, id);
    return res.status(201).json({
      data: dealer,
      status: HttpStatus.OK,
      message: 'dealer update successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/payment/:id')
  async payDealer(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const dealer = await this.service.pay(id, data);
    return res.status(201).json({
      data: dealer,
      status: HttpStatus.OK,
      message: 'dealer payment successfully',
    });
  }
}
