import { SessionEntity } from './session.entity';
import { TopicEntity } from './topic.entity';
export declare enum PromptRole {
    USER = "user",
    ASSISTANT = "assistant",
    SYSTEM = "system"
}
export declare class PromptEntity {
    id: string;
    session_id: string;
    role: string;
    content: string;
    timestamp: Date;
    sequence_number: number;
    file_count: number;
    metadata: Record<string, any> | null;
    created_at: Date;
    updated_at: Date;
    session: SessionEntity;
    topics: TopicEntity[];
}
