import { ISessionRepository } from '../../sessions/domain/session.repository.interface';
import { IPromptRepository } from '../../prompts/domain/prompt.repository.interface';
import { MarkdownExporter } from '../infrastructure/markdown-exporter';
import { JsonExporter } from '../infrastructure/json-exporter';
import { FileSystemService } from '../infrastructure/file-system.service';
import { ExportSessionCommand } from './commands/export-session.command';
import { ExportResult } from './export-result.dto';
export declare class ExportSessionUseCase {
    private readonly sessionRepository;
    private readonly promptRepository;
    private readonly markdownExporter;
    private readonly jsonExporter;
    private readonly fileSystemService;
    private readonly logger;
    constructor(sessionRepository: ISessionRepository, promptRepository: IPromptRepository, markdownExporter: MarkdownExporter, jsonExporter: JsonExporter, fileSystemService: FileSystemService);
    execute(command: ExportSessionCommand): Promise<ExportResult>;
    private prepareExportData;
    private filterPromptsByMode;
    private performExport;
    private generateFilename;
    private getModePrefix;
}
