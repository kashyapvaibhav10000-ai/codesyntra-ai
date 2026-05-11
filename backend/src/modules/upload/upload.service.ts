import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { hashProjectContent } from '@codesyntra/shared';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly tempDir: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.tempDir = config.get<string>('UPLOAD_TEMP_DIR', '/tmp/codesyntra-uploads');
  }

  public async saveZip(
    file: Express.Multer.File,
    userId: string,
  ): Promise<{ projectId: string; hash: string }> {
    if (!file.originalname.endsWith('.zip')) {
      throw new BadRequestException('Only ZIP files accepted');
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new BadRequestException('File exceeds 50MB limit');
    }

    await fs.mkdir(this.tempDir, { recursive: true });

    const hash = hashProjectContent(
      file.buffer ? file.buffer.toString('base64') : crypto.randomUUID()
    );
    const filename = `${hash}.zip`;
    const filePath = path.join(this.tempDir, filename);

    if (file.buffer) {
      await fs.writeFile(filePath, file.buffer);
    } else if (file.path) {
      await fs.copyFile(file.path, filePath);
    }

    const project = await this.prisma.uploadedProject.create({
      data: {
        userId,
        originalFilename: file.originalname,
        filePath,
        fileHash: hash,
        fileSizeBytes: file.size,
        status: 'pending',
      },
    });

    this.logger.log(`Saved ZIP upload: projectId=${project.id} userId=${userId}`);
    return { projectId: project.id, hash };
  }

  public async getProjectPath(projectId: string): Promise<string> {
    const project = await this.prisma.uploadedProject.findUniqueOrThrow({
      where: { id: projectId },
      select: { filePath: true },
    });
    return project.filePath;
  }
}
