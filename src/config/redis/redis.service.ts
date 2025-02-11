import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import Redis from 'ioredis';
import { envConfig, loggerConfig } from '..';

@Injectable()
export class RedisService implements OnApplicationShutdown {
  private redisClient: Redis;

  constructor() {
    const env = envConfig();
    this.redisClient = new Redis({
      host: env.redis.host,
      port: env.redis.port,
    });
  }

  /**
   * Set a value in Redis with optional expiration time.
   * @param key - Redis key
   * @param value - Value to store
   * @param expireTimeInSeconds - Expiration time in seconds (optional)
   */
  async set(
    key: string,
    value: string,
    expireTimeInSeconds?: number,
  ): Promise<void> {
    try {
      if (expireTimeInSeconds) {
        await this.redisClient.set(key, value, 'EX', expireTimeInSeconds); // Set with expiration
      } else {
        await this.redisClient.set(key, value); // Set without expiration
      }
    } catch (error) {
      loggerConfig.error(`Failed to set key "${key}" in Redis`, error);
      throw new Error('Redis set operation failed');
    }
  }

  /**
   * Get a value from Redis by key.
   * @param key - Redis key
   * @returns The value associated with the key, or null if not found
   */
  async get(key: string): Promise<string | null> {
    try {
      return await this.redisClient.get(key);
    } catch (error) {
      loggerConfig.error(`Failed to get key "${key}" from Redis`, error);
      throw new Error('Redis get operation failed');
    }
  }

  /**
   * Delete a key from Redis.
   * @param key - Redis key
   * @returns Number of keys deleted (1 if deleted, 0 if not found)
   */
  async delete(key: string): Promise<number> {
    try {
      return await this.redisClient.del(key);
    } catch (error) {
      loggerConfig.error(`Failed to delete key "${key}" from Redis`, error);
      throw new Error('Redis delete operation failed');
    }
  }

  /**
   * Set a JSON object in Redis with optional expiration time.
   * @param key - Redis key
   * @param value - Object to store
   * @param expireTimeInSeconds - Expiration time in seconds (optional)
   */
  async setObject(
    key: string,
    value: object,
    expireTimeInSeconds?: number,
  ): Promise<void> {
    const stringValue = JSON.stringify(value);
    await this.set(key, stringValue, expireTimeInSeconds);
  }

  /**
   * Get a JSON object from Redis by key.
   * @param key - Redis key
   * @returns The object associated with the key, or null if not found
   */
  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    return value ? JSON.parse(value) : null;
  }

  /**
   * Check if the Redis connection is healthy.
   * @returns True if healthy, false otherwise
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.redisClient.ping(); // Ping the Redis server
      return true;
    } catch (error) {
      loggerConfig.error('Redis connection health check failed', error);
      return false;
    }
  }

  /**
   * Close the Redis connection.
   */
  async closeConnection(): Promise<void> {
    try {
      await this.redisClient.quit(); // Gracefully close the Redis connection
    } catch (error) {
      loggerConfig.error('Failed to close Redis connection', error);
    }
  }

  /**
   * Lifecycle hook to handle application shutdown.
   * Closes the Redis connection gracefully.
   * @param signal - Shutdown signal (optional)
   */
  async onApplicationShutdown(signal?: string): Promise<void> {
    console.log(`Application is shutting down due to ${signal}`);
    await this.closeConnection();
  }
}
