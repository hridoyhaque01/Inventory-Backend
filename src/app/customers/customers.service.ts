import { HttpStatus, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { filterUndefined, isEmptyObj } from 'src/utils';
import { DbService } from './db.service';
import { CreateCustomer, CustomerPayment } from './customers.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly db: DbService) {}
  async all() {
    return await this.db.getAllCustomers();
  }

  async create(data: string, user_id: string) {
    try {
      loggerConfig.info(`Create customer request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateCustomer, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const customer = await this.db.createCustomer(formData, user_id);
      return customer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async update(data: string, customerId: string) {
    try {
      loggerConfig.info(`Create product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateCustomer, parsedData, {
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
      const customer = await this.db.updateCustomer(filteredData, customerId);
      return customer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async pay(customerId: string, data: string) {
    try {
      loggerConfig.info(`Pay customer request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('Invalid data', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CustomerPayment, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const customer = await this.db.payCustomer(customerId, formData);
      return customer;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }
}
