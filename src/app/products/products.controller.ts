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
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @UseGuards(AuthGuard)
  @Get('/all')
  async getAllProducts(@Res() res: Response) {
    const products = await this.service.all();
    if (products.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No products found',
      });
    }
    return res.status(200).json({
      data: products,
      status: HttpStatus.OK,
      message: 'All products fetched successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/create')
  async createProduct(
    @Body('data') data: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const auth = req['user'];
    const { id = 0 } = auth || {};
    const product = await this.service.create(data, id);
    return res.status(201).json({
      data: product,
      status: HttpStatus.CREATED,
      message: 'Product created successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/update/:id')
  async updateProduct(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const product = await this.service.update(data, id);
    return res.status(201).json({
      data: product,
      status: HttpStatus.OK,
      message: 'Product update successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Post('/purchase')
  async purchaseProduct(@Body('data') data: string, @Res() res: Response) {
    const purchase = await this.service.purchase(data);
    return res.status(201).json({
      data: purchase,
      status: HttpStatus.CREATED,
      message: 'Product purchased successfully',
    });
  }

  @UseGuards(AuthGuard)
  @Get('/purchase-history')
  async purchaseHistory(@Res() res: Response) {
    const history = await this.service.history();
    if (history?.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No purchase history found',
      });
    } else {
      return res.status(200).json({
        data: history,
        status: HttpStatus.OK,
        message: 'Purchase history fetched successfully',
      });
    }
  }

  @UseGuards(AuthGuard)
  @Get('/purchase-history/:id')
  async findPurchaseHistory(@Param('id') id: string, @Res() res: Response) {
    const history = await this.service.findHistory(id);
    if (history?.length === 0) {
      return res.status(404).json({
        data: null,
        status: 404,
        message: 'No purchase history found',
      });
    } else {
      return res.status(200).json({
        data: history,
        status: HttpStatus.OK,
        message: 'Purchase history fetched successfully',
      });
    }
  }

  @UseGuards(AuthGuard)
  @Patch('/update-purchase/:id')
  async updatePurchaseProduct(
    @Body('data') data: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const product = await this.service.updatePurchase(id, data);
    return res.status(201).json({
      data: product,
      status: HttpStatus.OK,
      message: 'Purchased Product update successfully',
    });
  }
}
