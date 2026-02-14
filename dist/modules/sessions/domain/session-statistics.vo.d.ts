export interface SessionStatisticsData {
    totalPrompts: number;
    userPrompts: number;
    assistantPrompts: number;
    firstPromptAt?: Date;
    lastPromptAt?: Date;
}
export declare class SessionStatistics {
    readonly totalPrompts: number;
    readonly userPrompts: number;
    readonly assistantPrompts: number;
    readonly firstPromptAt?: Date;
    readonly lastPromptAt?: Date;
    constructor(data: SessionStatisticsData);
    getResponseRatio(): number;
    getDuration(): number | null;
    getDurationInMinutes(): number | null;
    getAveragePromptsPerMinute(): number | null;
    isEmpty(): boolean;
}
