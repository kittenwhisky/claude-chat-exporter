import { ProjectEntity } from '../../../projects/infrastructure/entities/project.entity';
import { MessageEntity } from './message.entity';
import { ExportEntity } from '../../../export/infrastructure/entities/export.entity';
export declare class SessionEntity {
    id: string;
    projectId: string;
    sessionId: string;
    title: string;
    messageCount: number;
    userMessageCount: number;
    assistantMessageCount: number;
    startedAt: Date;
    endedAt: Date;
    importedAt: Date;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    project: ProjectEntity;
    messages: MessageEntity[];
    exports: ExportEntity[];
}
