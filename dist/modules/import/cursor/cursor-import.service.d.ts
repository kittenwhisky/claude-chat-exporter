import { Repository } from 'typeorm';
import { ProjectEntity } from '../../projects/infrastructure/entities/project.entity';
import { ConversationEntity } from './entities/conversation.entity';
import { ConversationTurnEntity } from './entities/conversation-turn.entity';
import { ProvidersService } from '../../providers/providers.service';
interface CursorImportResult {
    projectsImported: number;
    conversationsImported: number;
    turnsImported: number;
    errors: string[];
}
export declare class CursorImportService {
    private projectRepo;
    private conversationRepo;
    private turnRepo;
    private providersService;
    private readonly logger;
    constructor(projectRepo: Repository<ProjectEntity>, conversationRepo: Repository<ConversationEntity>, turnRepo: Repository<ConversationTurnEntity>, providersService: ProvidersService);
    importFromDirectory(projectPath: string): Promise<CursorImportResult>;
    private importConversation;
    private parseConversationTurns;
    importAllCursorProjects(basePath?: string): Promise<CursorImportResult>;
    private scanForSpecStoryProjects;
    private encodePath;
}
export {};
