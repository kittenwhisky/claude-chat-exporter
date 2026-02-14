import { EventBus } from '@nestjs/cqrs';
import { ISessionRepository } from '../../sessions/domain/session.repository.interface';
import { IPromptRepository } from '../../prompts/domain/prompt.repository.interface';
import { SessionFactory } from '../domain/session.factory';
import { IClaudeSessionParser } from '../domain/claude-session-parser.interface';
import { ImportSessionCommand } from './commands/import-session.command';
import { ImportResult } from './import-result.dto';
export declare class ImportSessionUseCase {
    private readonly parser;
    private readonly sessionRepository;
    private readonly promptRepository;
    private readonly sessionFactory;
    private readonly eventBus;
    private readonly logger;
    constructor(parser: IClaudeSessionParser, sessionRepository: ISessionRepository, promptRepository: IPromptRepository, sessionFactory: SessionFactory, eventBus: EventBus);
    execute(command: ImportSessionCommand): Promise<ImportResult>;
}
