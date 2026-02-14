import { SessionEntity } from './session.entity';
export declare enum MessageRole {
    USER = "user",
    ASSISTANT = "assistant",
    SYSTEM = "system"
}
export declare class MessageEntity {
    id: string;
    sessionId: string;
    sequenceNumber: number;
    role: MessageRole;
    content: string;
    structuredContent: any;
    createdAt: Date;
    isToolResult: boolean;
    isSystemGenerated: boolean;
    metadata: Record<string, any>;
    session: SessionEntity;
}
