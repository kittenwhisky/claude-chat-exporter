import { ExportFormat, ExportMode } from '../modules/export/domain/export-format.enum';
interface LegacyOptions {
    verbose?: boolean;
    exportMode?: string;
    exportFormat?: string;
    interactive?: boolean;
    timeout?: number;
    claudeHome?: string;
}
export declare class ClaudePromptExporter {
    private app;
    private importUseCase;
    private exportUseCase;
    private projectPath;
    private options;
    static ExportMode: typeof ExportMode;
    static ExportFormat: typeof ExportFormat;
    static MessageRole: {
        USER: string;
        ASSISTANT: string;
        SYSTEM: string;
    };
    constructor(projectPath: string, options?: LegacyOptions);
    log(message: string): void;
    init(): Promise<void>;
    dispose(): Promise<void>;
    export(): Promise<{
        filesCreated: number;
        outputPath: string;
        statistics?: any;
    }>;
    extractMessages(): Promise<any[]>;
    extractPrompts(): Promise<any[]>;
    getModePrefix(mode: string): string;
    private _resolveClaudeHome;
}
export {};
