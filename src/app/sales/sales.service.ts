import { HttpStatus, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { DbService } from './db.service';
import { CreateSales } from './sales.dto';

@Injectable()
export class SalesService {
  constructor(private readonly db: DbService) {}

  async getAll() {
    return this.db.getAllSales();
  }

  async create(data: string) {
    try {
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);

      const formData = plainToClass(CreateSales, parsedData, {
        excludeExtraneousValues: true,
      });

      await validateOrReject(formData);
      const sale = await this.db.createSale(formData);
      loggerConfig.info(`Sale created: ${JSON.stringify(sale)}`);
      return sale;
    } catch (error) {
      loggerConfig.error(`Create sale error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async delete(salesId: string) {
    try {
      if (!salesId) {
        throw new ErrorResponse('Sales id not found', HttpStatus.BAD_REQUEST);
      }
      return await this.db.removeSale(salesId);
    } catch (error) {
      loggerConfig.error(`Delete sale error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }
}
