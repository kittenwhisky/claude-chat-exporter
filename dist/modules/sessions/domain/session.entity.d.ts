import { AggregateRoot } from '../../common/domain/aggregate-root';
import { SessionId } from '../../common/domain/value-objects';
import { Prompt } from '../../prompts/domain/prompt.entity';
import { SessionStatistics } from './session-statistics.vo';
export interface SessionMetadata {
    version?: string;
    [key: string]: any;
}
export interface CreateSessionParams {
    id?: SessionId;
    projectPath: string;
    createdAt?: Date;
    metadata?: SessionMetadata;
}
export declare class Session extends AggregateRoot {
    readonly id: SessionId;
    readonly projectPath: string;
    readonly createdAt: Date;
    readonly metadata: SessionMetadata;
    private prompts;
    constructor(params: CreateSessionParams);
    private validate;
    addPrompt(prompt: Prompt): void;
    getPrompts(): readonly Prompt[];
    getStatistics(): SessionStatistics;
    markAsImported(): void;
    hasPrompts(): boolean;
    getPromptCount(): number;
    getTimeRange(): {
        start: Date;
        end: Date;
    } | null;
}
