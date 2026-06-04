import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendSmsDto } from './dto/send-sms.dto';
import { SendSmsResponseDto } from './dto/send-sms-response.dto';
import { SMSService } from './sms.service';

@ApiTags('sms')
@Controller('sms')
export class SMSController {
  constructor(private readonly smsService: SMSService) {}

  @Post('send')
  @ApiOperation({ summary: 'Enviar SMS via Amazon SNS' })
  @ApiCreatedResponse({
    description: 'SMS publicado com sucesso',
    type: SendSmsResponseDto,
  })
  async sendSMS(@Body() body: SendSmsDto) {
    return this.smsService.send(body);
  }
}
