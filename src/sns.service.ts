import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SNSClient } from '@aws-sdk/client-sns';

@Injectable()
export class SNSService implements OnModuleInit {
  public snsClient: SNSClient;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const isLocalStack =
      this.configService.get<string>('USE_LOCALSTACK') === 'true';

    this.snsClient = new SNSClient({
      region: this.configService.getOrThrow<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>(
          'AWS_SECRET_ACCESS_KEY',
        ),
      },
      ...(isLocalStack
        ? {
            endpoint: this.configService.getOrThrow<string>(
              'LOCALSTACK_ENDPOINT',
            ),
            forcePathStyle: true,
          }
        : {}),
    });
  }
}
