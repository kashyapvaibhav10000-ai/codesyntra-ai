import {
  CanActivate,
  ExecutionContext,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Request } from 'express';

const MAX_BYTES = 50 * 1024 * 1024; // 50MB

@Injectable()
export class FileSizeGuard implements CanActivate {
  public canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const contentLength = parseInt(req.headers['content-length'] ?? '0', 10);
    if (contentLength > MAX_BYTES) {
      throw new PayloadTooLargeException('File exceeds 50MB limit');
    }
    return true;
  }
}
