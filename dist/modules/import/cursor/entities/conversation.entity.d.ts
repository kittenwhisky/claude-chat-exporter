import { ProjectEntity } from '../../../projects/infrastructure/entities/project.entity';
import { ConversationTurnEntity } from './conversation-turn.entity';
export declare class ConversationEntity {
    id: string;
    projectId: string;
    project: ProjectEntity;
    filename: string;
    title: string;
    conversationDate: Date;
    isSummary: boolean;
    parentConversationId: string | null;
    parentConversation: ConversationEntity | null;
    turns: ConversationTurnEntity[];
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}
