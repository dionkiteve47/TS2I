import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  health() {
    return {
      status: 'ok',
      name: 'TS2I API',
      timestamp: new Date().toISOString(),
    };
  }
}
