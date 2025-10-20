// src/app/mail/mail.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fsPromises } from 'fs';
import * as nodemailer from 'nodemailer';
import * as path from 'path';
import { loggerConfig } from '..';
import createTransporter from '../../config/mails/mail.config';
import { AppConfig } from '../appConfig/AppConfig.config';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = createTransporter(this.configService);
  }

  async sendMail(
    fileName: string,
    to: string,
    placeholders: Record<string, string>,
  ): Promise<void> {
    const htmlTemplate = await this.loadTemplate(fileName, placeholders);

    const mailOptions = {
      from: this.configService.get<string>('mail.username'),
      to,
      subject: 'Email Verification',
      html: htmlTemplate,
    };

    await this.transporter.sendMail(mailOptions);
  }

  async loadTemplate(
    templateName: string,
    placeholders: Record<string, string>,
  ): Promise<string> {
    const modifiedTemplateName = templateName?.includes('.html')
      ? templateName
      : `${templateName}.html`;

    const basePath =
      AppConfig.get('common.nodeEnv') === 'production' ? 'dist' : 'src';
    loggerConfig.info(`basePath = ${basePath}`);
    loggerConfig.info(`nodeEnv =  ${AppConfig.get('common.nodeEnv')}`);
    const templatePath = path.join(
      process.cwd(),
      basePath,
      'views',
      `${modifiedTemplateName}`,
    );

    let html: string;

    try {
      html = await fsPromises.readFile(templatePath, 'utf8');
    } catch (error) {
      console.error('Error reading template:', error);

      const defaultPath = path.join(
        process.cwd(),
        basePath,
        'views',
        'default.html',
      );
      html = await fsPromises.readFile(defaultPath, 'utf8');
    }

    Object.keys(placeholders).forEach((key) => {
      const value = placeholders[key];
      const placeholder = `{{${key}}}`;
      html = html.replace(new RegExp(placeholder, 'g'), value);
    });

    return html;
  }
}
