import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { extname } from 'path';

@Injectable()
export class UploadService {
  async saveImage(
    file: Express.Multer.File,
    folderName: string = 'common',
  ): Promise<string> {
    if (!file) {
      throw new HttpException('File not uploaded', HttpStatus.BAD_REQUEST);
    }

    const uploadDir = `uploads/${folderName}`;
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const timestamp = Date.now();
    const ext = extname(file.originalname);
    const uniqueFilename = `${timestamp}${ext}`;
    const filePath = `${uploadDir}/${uniqueFilename}`;

    await fs.promises.writeFile(filePath, file.buffer);

    return filePath;
  }

  async saveImages(
    files: Express.Multer.File[],
    folderName: string = 'common',
  ): Promise<string[]> {
    if (!files) {
      throw new HttpException('Files not uploaded', HttpStatus.BAD_REQUEST);
    }
    const uploadDir = `uploads/${folderName}`;
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const fileNames = [];
    for (const file of files) {
      const timestamp = Date.now();
      const ext = extname(file.originalname);
      const uniqueFilename = `${timestamp}${ext}`;
      const filePath = `${uploadDir}/${uniqueFilename}`;
      await fs.promises.writeFile(filePath, file.buffer);
      fileNames.push(filePath);
    }
    return fileNames;
  }

  async removeImage(filePath: string) {
    if (!fs.existsSync(filePath)) {
      return;
    }
    await fs.promises.unlink(filePath);
  }

  // move image and return new path
  async moveImage(oldPath: string, movedFolderName: string): Promise<string> {
    const movedFolder = `uploads/${movedFolderName}`;
    if (!fs.existsSync(movedFolder)) {
      fs.mkdirSync(movedFolder, { recursive: true });
    }
    const timestamp = Date.now();
    const ext = extname(oldPath);
    const uniqueFilename = `${timestamp}${ext}`;
    const newPath = `${movedFolder}/${uniqueFilename}`;
    await fs.promises.rename(oldPath, newPath);
    return newPath;
  }

  // move images and return new paths
  async moveImages(
    oldPaths: string[],
    movedFolderName: string,
  ): Promise<string[]> {
    const movedFolder = `uploads/${movedFolderName}`;
    if (!fs.existsSync(movedFolder)) {
      fs.mkdirSync(movedFolder, { recursive: true });
    }
    const newPaths = [];
    for (const oldPath of oldPaths) {
      const timestamp = Date.now();
      const ext = extname(oldPath);
      const uniqueFilename = `${timestamp}${ext}`;
      const newPath = `${movedFolder}/${uniqueFilename}`;
      await fs.promises.rename(oldPath, newPath);
      newPaths.push(newPath);
    }
    return newPaths;
  }
}
