import { ConversationEntity } from './conversation.entity';
export type RoleType = 'user' | 'assistant' | 'system' | 'tool';
export declare class ConversationTurnEntity {
    id: string;
    conversationId: string;
    conversation: ConversationEntity;
    turnNumber: number;
    role: RoleType;
    content: string;
    metadata: Record<string, any>;
    createdAt: Date;
}
