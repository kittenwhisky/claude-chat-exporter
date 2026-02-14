export interface ClaudeCodeMessage {
    id: string;
    type: 'message' | 'tool_use' | 'tool_result' | 'error' | 'thinking';
    role: 'user' | 'assistant' | 'system';
    content?: string | ContentBlock[];
    tool_use_id?: string;
    parent_tool_use_id?: string;
    tool_name?: string;
    tool_input?: any;
    tool_output?: any;
    timestamp: string;
    metadata?: MessageMetadata;
}
export interface MessageMetadata {
    agent_id?: string;
    agent_type?: 'main' | 'sub';
    thinking?: boolean;
    error?: boolean;
    token_count?: number;
    duration_ms?: number;
}
export interface ContentBlock {
    type: 'text' | 'code' | 'thinking';
    text?: string;
    language?: string;
    metadata?: Record<string, any>;
}
export interface ParsingContext {
    currentAgent: string;
    agentStack: AgentInfo[];
    toolCallStack: ToolCall[];
    artifacts: Map<string, Artifact>;
    timeline: TimelineEvent[];
    fileOperations: Map<string, FileOperation[]>;
}
export interface AgentInfo {
    id: string;
    type: 'main' | 'sub';
    parentId?: string;
    createdAt: Date;
    purpose?: string;
    toolUseId?: string;
    status: 'active' | 'completed' | 'failed';
}
export interface ToolCall {
    id: string;
    agentId: string;
    toolName: string;
    input: any;
    status: 'pending' | 'executing' | 'completed' | 'failed';
    startTime: Date;
    endTime?: Date;
}
export interface FileOperation {
    type: 'read' | 'write' | 'edit' | 'delete' | 'create';
    path: string;
    timestamp: Date;
    agentId: string;
    toolId: string;
    content?: string;
    diff?: string;
    previousContent?: string;
    metadata?: {
        lineCount?: number;
        byteSize?: number;
        encoding?: string;
    };
}
export interface Artifact {
    id: string;
    type: 'file' | 'code' | 'data' | 'output' | 'error';
    name: string;
    path?: string;
    content?: string;
    contentHash?: string;
    metadata: ArtifactMetadata;
}
export interface ArtifactMetadata {
    created?: Date;
    modified?: Date;
    size?: number;
    mimeType?: string;
    toolId?: string;
    agentId?: string;
    encoding?: string;
    compressed?: boolean;
}
export interface TimelineEvent {
    id: string;
    index: number;
    type: TimelineEventType;
    timestamp: Date;
    duration?: number;
    agentId: string;
    description: string;
    metadata?: Record<string, any>;
    parentEventId?: string;
}
export type TimelineEventType = 'session_start' | 'session_end' | 'agent_start' | 'agent_end' | 'agent_thinking' | 'agent_response' | 'tool_start' | 'tool_end' | 'file_operation' | 'artifact_created' | 'error' | 'decision_point';
export interface ParsedMessage {
    type: MessageType;
    content: any;
    metadata: MessageMetadata;
    raw: any;
}
export type MessageType = 'agent_creation' | 'thinking' | 'response' | 'tool_use' | 'tool_result' | 'file_operation' | 'error' | 'status_update';
export interface DecompositionOptions {
    includeThinking?: boolean;
    extractArtifacts?: boolean;
    generateTimeline?: boolean;
    trackFileOperations?: boolean;
    preserveRawMessages?: boolean;
    maxMessageSize?: number;
    timelineGranularity?: 'fine' | 'medium' | 'coarse';
}
export interface ExportOptions {
    format: 'json' | 'markdown' | 'timeline' | 'bundle';
    includeArtifacts?: boolean;
    includeRawData?: boolean;
    prettify?: boolean;
    compression?: boolean;
}
