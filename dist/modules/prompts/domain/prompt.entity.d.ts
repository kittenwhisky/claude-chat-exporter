import { AggregateRoot } from '../../common/domain/aggregate-root';
import { PromptId, SessionId, TopicId } from '../../common/domain/value-objects';
import { TopicAssignment } from './topic-assignment.vo';
export declare enum Role {
    USER = "user",
    ASSISTANT = "assistant",
    SYSTEM = "system"
}
export interface PromptMetadata {
    [key: string]: any;
}
export interface CreatePromptParams {
    id?: PromptId;
    sessionId: SessionId;
    role: Role;
    content: string;
    timestamp: Date;
    metadata?: PromptMetadata;
    sequenceNumber?: number;
}
export declare class Prompt extends AggregateRoot {
    readonly id: PromptId;
    readonly sessionId: SessionId;
    readonly role: Role;
    readonly content: string;
    readonly timestamp: Date;
    readonly metadata: PromptMetadata;
    readonly sequenceNumber: number;
    private topics;
    constructor(params: CreatePromptParams);
    private validate;
    assignTopic(topicId: TopicId, confidence: number): void;
    getTopics(): readonly TopicAssignment[];
    hasTopics(): boolean;
    getTopicCount(): number;
    getHighConfidenceTopics(minConfidence?: number): TopicAssignment[];
    getContentLength(): number;
    getWordCount(): number;
    isUserRole(): boolean;
    isAssistantRole(): boolean;
    isSystemRole(): boolean;
    markAsAdded(): void;
    containsText(searchText: string, caseSensitive?: boolean): boolean;
    getPreview(maxLength?: number): string;
}
