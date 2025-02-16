import { HttpStatus, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { filterUndefined, isEmptyObj } from 'src/utils';
import { DbService } from './db.service';
import { CreateProduct, PurchaseProduct, UpdateProduct } from './products.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly db: DbService) {}
  async all() {
    return await this.db.getAllProducts();
  }

  async create(data: string, user_id: string) {
    try {
      loggerConfig.info(`Create product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateProduct, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const product = await this.db.createProduct(formData, user_id);
      return product;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async update(data: string, productId: string) {
    try {
      loggerConfig.info(`Create product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);

      const formData = plainToClass(UpdateProduct, parsedData, {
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
      loggerConfig.info(`Filtered data: ${JSON.stringify(filteredData)}`);
      const product = await this.db.updateProduct(productId, filteredData);
      return product;
    } catch (error) {
      loggerConfig.error(`Forgot password error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async purchase(data: string) {
    try {
      loggerConfig.info(`Purchase product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(PurchaseProduct, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const product = await this.db.purchaseProduct(formData);
      return product;
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async history() {
    try {
      return await this.db.purchaseHistory();
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async findHistory(productId: string) {
    try {
      return await this.db.findProductPurchaseHistory(productId);
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updatePurchase(purchaseId: string, data: string) {
    try {
      loggerConfig.info(`Purchase product request data: ${data}`);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(PurchaseProduct, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const product = await this.db.updatePurchaseHistory(purchaseId, formData);
      return product;
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }
}
