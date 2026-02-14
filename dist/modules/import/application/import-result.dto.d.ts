export interface ImportResultData {
    sessionCount: number;
    promptCount: number;
    errors: string[];
    duration: number;
}
export declare class ImportResult {
    readonly sessionCount: number;
    readonly promptCount: number;
    readonly errors: string[];
    readonly duration: number;
    constructor(data: ImportResultData);
    hasErrors(): boolean;
    isSuccess(): boolean;
    getAveragePromptsPerSession(): number;
    getDurationInSeconds(): number;
    toJSON(): Record<string, any>;
}
