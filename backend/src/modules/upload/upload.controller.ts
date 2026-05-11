import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileSizeGuard } from './guards/file-size.guard';
import { UploadService } from './upload.service';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';

@ApiTags('upload')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'upload', version: '1' })
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('zip')
  @UseGuards(FileSizeGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 50 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!file.originalname.endsWith('.zip')) {
          cb(new BadRequestException('Only ZIP files accepted'), false);
        } else {
          cb(null, true);
        }
      },
    })
  )
  @ApiOperation({ summary: 'Upload source code ZIP for analysis' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  public async uploadZip(
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: RequestUser,
  ): Promise<{ projectId: string }> {
    if (!file) throw new BadRequestException('No file provided');
    const { projectId } = await this.uploadService.saveZip(file, user.id);
    return { projectId };
  }
}
