import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import type { SMSMessageType } from '../types';

const SMS_MESSAGE_TYPES = ['Transactional', 'Promotional'] as const;

export class SendSmsDto {
  @ApiProperty({
    example: '+5517999998888',
    description: 'Número no formato E.164',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'phoneNumber must be in E.164 format (e.g. +5517999998888)',
  })
  phoneNumber: string;

  @ApiProperty({
    example: 'Your verification code is 123456',
    description: 'Conteúdo da mensagem SMS',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1600)
  message: string;

  @ApiPropertyOptional({
    enum: SMS_MESSAGE_TYPES,
    default: 'Transactional',
    description:
      'Transactional — OTP/alertas (maior confiabilidade). Promotional — marketing.',
  })
  @IsOptional()
  @IsIn(SMS_MESSAGE_TYPES)
  messageType?: SMSMessageType;

  @ApiPropertyOptional({
    example: 'MyApp',
    maxLength: 11,
    description: 'Nome do remetente (nem todas operadoras/países exibem)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(11)
  senderId?: string;
}
