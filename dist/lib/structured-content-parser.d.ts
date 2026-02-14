export interface ThinkingBlock {
    type: 'thinking';
    content: string;
    signature?: string;
}
export interface InsightBlock {
    type: 'insight';
    content: string;
    timestamp?: string;
}
export interface TaskDetail {
    type: 'task';
    title: string;
    description?: string;
    prompt?: string;
    subagentType?: string;
}
export interface AgentResponse {
    type: 'agent_response';
    status: string;
    output?: string;
    stats?: AgentStats;
}
export interface AgentStats {
    toolUseCount?: number;
    tokens?: number;
    duration?: string;
}
export interface FileAction {
    type: 'file_action';
    action: 'Write' | 'Wrote' | 'Read' | 'Edit' | 'MultiEdit';
    filePath: string;
    lineCount?: number;
    content?: string;
}
export interface BashCommand {
    type: 'bash_command';
    command: string;
    description?: string;
    stdout?: string;
    stderr?: string;
    isError?: boolean;
    exitCode?: number;
    isSidechain?: boolean;
}
export interface StructuredContent {
    thinking?: ThinkingBlock[];
    insights?: InsightBlock[];
    tasks?: TaskDetail[];
    agentResponses?: AgentResponse[];
    fileActions?: FileAction[];
    bashCommands?: BashCommand[];
    rawContent?: string;
}
export declare class StructuredContentParser {
    parseMessageContent(content: any): StructuredContent;
    private extractInsightBlocks;
    private extractTaskDetail;
    private isFileAction;
    private extractFileAction;
    private extractAgentResponse;
    private extractAgentResponseFromResult;
    private extractBashCommand;
    private updateBashCommandWithResult;
    formatStructuredContent(structured: StructuredContent, format?: 'markdown' | 'json'): string;
}
