import { HttpStatus, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { filterUndefined, isEmptyObj } from 'src/utils';
import { DbService } from './db.service';
import { CreateDealer, DealerPayment } from './dealers.dto';

@Injectable()
export class DealersService {
  constructor(private readonly db: DbService) {}
  async all() {
    return await this.db.getAllDealers();
  }

  async create(data: string, user_id: string) {
    try {
      loggerConfig.info(`Create dealer request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateDealer, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const dealer = await this.db.createDealer(formData, user_id);
      return dealer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async update(data: string, dealerId: string) {
    try {
      loggerConfig.info(`Create product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateDealer, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const filteredData = filterUndefined(formData);
      const isEmpty = isEmptyObj(filteredData);
      if (isEmpty) {
        throw new ErrorResponse(
          'No valid data to update',
          HttpStatus.BAD_REQUEST,
        );
      }
      const dealer = await this.db.updateDealer(filteredData, dealerId);
      return dealer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async pay(dealerId: string, data: string) {
    try {
      loggerConfig.info(`Pay dealer request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(DealerPayment, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const dealer = await this.db.payDealer(dealerId, formData);
      return dealer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }
}
