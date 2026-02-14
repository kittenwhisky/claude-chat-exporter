import { StructuredContent } from './structured-content-parser';
export declare enum ExportMode {
    PROMPTS_ONLY = "prompts",
    FULL_CONVERSATION = "full",
    OUTPUTS_ONLY = "outputs"
}
export declare enum ExportFormat {
    MARKDOWN = "markdown",
    JSON = "json",
    TXT = "txt",
    BOTH = "both"
}
export declare enum MessageRole {
    USER = "user",
    ASSISTANT = "assistant",
    SYSTEM = "system"
}
export interface ExporterOptions {
    verbose?: boolean;
    exportMode?: ExportMode;
    exportFormat?: ExportFormat;
    interactive?: boolean;
    timeout?: number;
    claudeHome?: string;
    aggregate?: boolean;
    period?: string;
    periodGroup?: string;
    extractStructured?: boolean;
    generateMermaid?: boolean;
}
export interface Message {
    role: MessageRole;
    content: string;
    timestamp: string;
    index: number;
    isToolResult: boolean;
    isSystemGenerated: boolean;
    structuredContent?: StructuredContent;
    model?: string;
    isSidechain?: boolean;
}
export interface SessionStats {
    totalLines?: number;
    userMessages: number;
    assistantMessages: number;
    systemMessages: number;
    skippedMessages?: number;
}
export interface Session {
    sessionId: string;
    messages: Message[];
    stats: SessionStats;
    lastTimestamp: string | null;
}
export interface ExportResult {
    sessionsExported: number;
    totalMessages: number;
    totalPrompts?: number;
    projectsProcessed?: number;
}
export declare class ClaudePromptExporterV1 {
    private projectPath;
    private options;
    private claudeHome;
    private baseClaudeHome;
    private structuredParser;
    private mermaidGenerator;
    constructor(projectPath: string, options?: ExporterOptions);
    private log;
    private _resolveClaudeHome;
    private _detectClaudeHomes;
    private _promptForClaudeHome;
    promptForExportMode(): ExportMode;
    promptForExportFormat(): ExportFormat;
    private encodePath;
    findSessionDirectory(): string;
    private calculateSimilarity;
    private levenshteinDistance;
    extractMessages(): Session[];
    extractPrompts(): any[];
    private processSession;
    private extractMessage;
    private shouldIncludeMessage;
    private isToolResult;
    private isSystemGenerated;
    private extractModel;
    private detectSidechain;
    private filterMessagesForMode;
    exportToMarkdown(outputDir?: string): ExportResult;
    export(outputDir?: string): ExportResult;
    private exportSessionMarkdown;
    private exportSessionJSON;
    private exportSessionTXT;
    private exportSessionOverview;
    private getTimestamp;
    private generateTitle;
    private sanitizeFilename;
    private formatMarkdown;
    private formatStructuredContentTXT;
    private formatConversationMessage;
    private getExportModeLabel;
    private getModeSuffix;
    private getModePrefix;
    private _exportInBothFormats;
    aggregate(outputDir?: string): ExportResult;
    private findAllProjects;
    private getSessionFiles;
    private decodeProjectPath;
    private processSessionForAggregate;
    private extractTextContent;
    private exportAggregatedMarkdown;
    private exportAggregatedJSON;
    private exportAggregatedTXT;
    private aggregateNested;
    private processFullSessionForAggregate;
    private extractSessionTimestamp;
    private generateSessionTitle;
    private formatMessagesAsMarkdown;
    private formatMessagesAsText;
    private generateTitleFromContent;
    private parsePeriod;
    private validatePeriodGroup;
    private getGroupKey;
    private getWeekNumber;
    private isSessionInDateRange;
    private aggregateByPeriod;
    private exportSessionFiles;
    private exportGroupMarkdown;
    private exportGroupJSON;
    private exportGroupTXT;
    private extractBashCommandsFromSession;
    private createProjectCommandsFile;
    private createGlobalCommandsFile;
    static getVersion(): string;
    static get ExportMode(): typeof ExportMode;
    static get ExportFormat(): typeof ExportFormat;
}
