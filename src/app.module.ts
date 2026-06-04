import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SNSService } from './sns.service';
import { SMSController } from './sms.controller';
import { SMSService } from './sms.service';

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [SMSController],
  providers: [SNSService, SMSService],
})
export class AppModule {}
