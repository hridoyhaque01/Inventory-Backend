import { Exclude } from 'class-transformer';
import { envConfig } from 'src/config';

export class SerializedUserData {
  @Exclude()
  password?: string;

  @Exclude()
  otp?: number;

  @Exclude()
  assignedTasks?: number;

  constructor(partial: Partial<SerializedUserData>) {
    const env = envConfig();
    Object.assign(this, partial);
    Object.keys(this).forEach((key) => {
      if (key == 'image_url') {
        if (this[key] == 'N/A') {
          this[key] = `${env.server.host}/uploads/common/profile.webp`;
        } else {
          this[key] = `${env.server.host}/${this[key]}`;
        }
      } else if (key == 'fileUrl' && this[key] !== 'N/A') {
        this[key] = `${env.server.host}/${this[key]}`;
      } else if (this[key] === 'N/A') {
        this[key] = '';
      } else if (key == 'createdAt' || key == 'updatedAt') {
        this[key] = Math.floor(new Date(this[key]).getTime() / 1000);
      }
    });
  }
}
