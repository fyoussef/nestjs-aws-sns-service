import { Injectable } from '@nestjs/common';
import { SNSService } from './sns.service';
import { SendSMSOptions, SendSMSResult } from './types';
import {
  CheckIfPhoneNumberIsOptedOutCommand,
  MessageAttributeValue,
  PublishCommand,
  PublishCommandInput,
} from '@aws-sdk/client-sns';

@Injectable()
export class SMSService {
  constructor(private readonly snsService: SNSService) {}

  async send(options: SendSMSOptions): Promise<SendSMSResult> {
    const messageType = options.messageType ?? 'Transactional';
    const { senderId } = options;

    const messageAttributes: Record<string, MessageAttributeValue> = {
      'AWS.SNS.SMS.SMSType': {
        DataType: 'String',
        StringValue: messageType,
      },
    };

    if (senderId) {
      messageAttributes['AWS.SNS.SMS.SenderID'] = {
        DataType: 'String',
        StringValue: senderId,
      };
    }

    const input: PublishCommandInput = {
      Message: options.message,
      PhoneNumber: options.phoneNumber,
      MessageAttributes: messageAttributes,
    };

    const response = await this.snsService.snsClient.send(
      new PublishCommand(input),
    );

    return {
      messageId: response.MessageId ?? '',
      phoneNumber: options.phoneNumber,
      success: true,
    };
  }

  /**
   * Verifica se um número optou por não receber SMS (opt-out).
   */
  async isOptedOut(phoneNumber: string): Promise<boolean> {
    const command = new CheckIfPhoneNumberIsOptedOutCommand({ phoneNumber });
    const response = await this.snsService.snsClient.send(command);
    return response.isOptedOut ?? false;
  }
}
