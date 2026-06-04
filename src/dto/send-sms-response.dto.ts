import { ApiProperty } from '@nestjs/swagger';

export class SendSmsResponseDto {
  @ApiProperty({ example: 'abc123-message-id' })
  messageId: string;

  @ApiProperty({ example: '+5517999998888' })
  phoneNumber: string;

  @ApiProperty({ example: true })
  success: boolean;
}
