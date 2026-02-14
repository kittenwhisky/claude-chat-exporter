import { Prompt } from '../../prompts/domain/prompt.entity';
export interface TopicRulesData {
    keywords: string[];
    patterns: string[];
    excludeKeywords: string[];
    minConfidence?: number;
}
export declare class TopicRules {
    readonly keywords: string[];
    readonly patterns: RegExp[];
    readonly excludeKeywords: string[];
    readonly minConfidence: number;
    constructor(data: TopicRulesData);
    private validate;
    calculateConfidence(prompt: Prompt): number;
    calculateConfidenceForContent(content: string): number;
    hasKeyword(keyword: string): boolean;
    hasPattern(pattern: string): boolean;
    hasExcludeKeyword(keyword: string): boolean;
    addKeyword(keyword: string): TopicRules;
    removeKeyword(keyword: string): TopicRules;
    isEmpty(): boolean;
    toJSON(): TopicRulesData;
}
