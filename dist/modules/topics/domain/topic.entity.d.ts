import { AggregateRoot } from '../../common/domain/aggregate-root';
import { TopicId } from '../../common/domain/value-objects';
import { Prompt } from '../../prompts/domain/prompt.entity';
import { TopicRules } from './topic-rules.vo';
export interface CreateTopicParams {
    id?: TopicId;
    name: string;
    description?: string;
    rules: TopicRules;
    createdAt?: Date;
    createdBy?: string;
}
export declare class Topic extends AggregateRoot {
    readonly id: TopicId;
    readonly name: string;
    readonly description: string;
    readonly rules: TopicRules;
    readonly createdAt: Date;
    readonly createdBy: string;
    constructor(params: CreateTopicParams);
    private validate;
    matchesPrompt(prompt: Prompt): number;
    wouldMatchPrompt(content: string): number;
    hasKeyword(keyword: string): boolean;
    hasPattern(pattern: string): boolean;
    updateRules(newRules: TopicRules): Topic;
    updateDescription(newDescription: string): Topic;
    isSystemTopic(): boolean;
    isUserTopic(): boolean;
    toJSON(): Record<string, any>;
}
