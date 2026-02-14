/// <reference types="node" />
import { EventEmitter } from 'events';
import { ParsedMessage } from '../domain/types';
export interface ParsedChunk {
    messages: ParsedMessage[];
    errors: ParsingError[];
    metadata: ChunkMetadata;
}
export interface ParsingError {
    type: 'json_parse' | 'invalid_format' | 'missing_field' | 'unknown_type';
    message: string;
    rawData?: string;
    position?: number;
}
export interface ChunkMetadata {
    chunkIndex: number;
    messagesProcessed: number;
    bytesProcessed: number;
    processingTime: number;
    timestamp: Date;
}
export interface StreamParserOptions {
    bufferSize?: number;
    maxMessageSize?: number;
    skipInvalidMessages?: boolean;
    emitEvents?: boolean;
    validateSchema?: boolean;
}
export declare class ClaudeCodeStreamParser extends EventEmitter {
    private readonly logger;
    private buffer;
    private chunkIndex;
    private totalMessagesProcessed;
    private totalBytesProcessed;
    private options;
    constructor(options?: StreamParserOptions);
    parse(stream: ReadableStream<string>): AsyncGenerator<ParsedChunk>;
    private processChunk;
    private extractMessages;
    private parseMessage;
    private normalizeMessage;
    private classifyMessage;
    private extractContent;
    private extractMetadata;
    private inferAgentId;
    private inferAgentType;
    private estimateTokenCount;
    private validateMessageSchema;
    private generateMessageId;
    private processRemainingBuffer;
    getStatistics(): ParserStatistics;
    reset(): void;
}
export interface ParserStatistics {
    totalMessagesProcessed: number;
    totalBytesProcessed: number;
    chunksProcessed: number;
    bufferSize: number;
    options: StreamParserOptions;
}
