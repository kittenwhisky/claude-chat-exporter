import { ISessionRepository } from '../../sessions/domain/session.repository.interface';
import { IPromptRepository } from '../../prompts/domain/prompt.repository.interface';
import { FileSystemService } from '../../export/infrastructure/file-system.service';
import { AggregateByProjectCommand } from './commands/aggregate-by-project.command';
import { AggregateByProjectResult } from './aggregate-by-project-result.dto';
export declare class AggregateByProjectUseCase {
    private readonly sessionRepository;
    private readonly promptRepository;
    private readonly fileSystemService;
    private readonly logger;
    constructor(sessionRepository: ISessionRepository, promptRepository: IPromptRepository, fileSystemService: FileSystemService);
    execute(command: AggregateByProjectCommand): Promise<AggregateByProjectResult>;
    private groupSessionsByProject;
    private collectPromptsForProject;
    private saveAggregatedContent;
    private createHeader;
    private formatPrompts;
    private sanitizeFilename;
}
