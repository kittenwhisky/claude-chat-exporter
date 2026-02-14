"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ClaudeCodeStreamParser_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaudeCodeStreamParser = void 0;
const common_1 = require("@nestjs/common");
const events_1 = require("events");
let ClaudeCodeStreamParser = ClaudeCodeStreamParser_1 = class ClaudeCodeStreamParser extends events_1.EventEmitter {
    constructor(options = {}) {
        super();
        this.logger = new common_1.Logger(ClaudeCodeStreamParser_1.name);
        this.buffer = '';
        this.chunkIndex = 0;
        this.totalMessagesProcessed = 0;
        this.totalBytesProcessed = 0;
        this.options = {
            bufferSize: options.bufferSize || 64 * 1024,
            maxMessageSize: options.maxMessageSize || 10 * 1024 * 1024,
            skipInvalidMessages: options.skipInvalidMessages ?? true,
            emitEvents: options.emitEvents ?? false,
            validateSchema: options.validateSchema ?? true,
        };
    }
    async *parse(stream) {
        const reader = stream.getReader();
        const startTime = Date.now();
        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                const chunk = await this.processChunk(value);
                if (chunk.messages.length > 0 || chunk.errors.length > 0) {
                    yield chunk;
                }
            }
            if (this.buffer.length > 0) {
                const finalChunk = await this.processRemainingBuffer();
                if (finalChunk) {
                    yield finalChunk;
                }
            }
        }
        finally {
            reader.releaseLock();
            this.logger.debug(`Parsing completed: ${this.totalMessagesProcessed} messages, ` +
                `${this.totalBytesProcessed} bytes in ${Date.now() - startTime}ms`);
        }
    }
    async processChunk(value) {
        const chunkStartTime = Date.now();
        this.buffer += value;
        this.totalBytesProcessed += value.length;
        const messages = [];
        const errors = [];
        const extractResult = this.extractMessages();
        for (const { raw, position } of extractResult.messages) {
            try {
                const parsed = await this.parseMessage(raw);
                if (parsed) {
                    messages.push(parsed);
                    this.totalMessagesProcessed++;
                    if (this.options.emitEvents) {
                        this.emit('message', parsed);
                    }
                }
            }
            catch (error) {
                const parseError = {
                    type: 'json_parse',
                    message: error.message,
                    rawData: raw.substring(0, 200),
                    position,
                };
                errors.push(parseError);
                if (!this.options.skipInvalidMessages) {
                    throw error;
                }
            }
        }
        errors.push(...extractResult.errors);
        const metadata = {
            chunkIndex: this.chunkIndex++,
            messagesProcessed: messages.length,
            bytesProcessed: value.length,
            processingTime: Date.now() - chunkStartTime,
            timestamp: new Date(),
        };
        if (this.options.emitEvents) {
            this.emit('chunk', { messages, errors, metadata });
        }
        return { messages, errors, metadata };
    }
    extractMessages() {
        const messages = [];
        const errors = [];
        const lines = this.buffer.split('\n');
        this.buffer = lines[lines.length - 1];
        for (let i = 0; i < lines.length - 1; i++) {
            const line = lines[i].trim();
            if (line.length === 0)
                continue;
            if (line.startsWith('data: ')) {
                const jsonStr = line.substring(6);
                if (jsonStr === '[DONE]')
                    continue;
                messages.push({ raw: jsonStr, position: i });
            }
            else if (line.startsWith('{') && line.endsWith('}')) {
                messages.push({ raw: line, position: i });
            }
            else {
                try {
                    JSON.parse(line);
                    messages.push({ raw: line, position: i });
                }
                catch (e) {
                    if (!this.options.skipInvalidMessages) {
                        errors.push({
                            type: 'invalid_format',
                            message: `Invalid JSON line: ${e.message}`,
                            rawData: line.substring(0, 100),
                            position: i,
                        });
                    }
                }
            }
        }
        return { messages, errors };
    }
    async parseMessage(raw) {
        if (raw.length > this.options.maxMessageSize) {
            throw new Error(`Message size exceeds limit: ${raw.length} bytes`);
        }
        let data;
        try {
            data = JSON.parse(raw);
        }
        catch (e) {
            throw new Error(`Invalid JSON: ${e.message}`);
        }
        if (this.options.validateSchema && !this.validateMessageSchema(data)) {
            throw new Error('Message does not match expected schema');
        }
        const claudeMessage = this.normalizeMessage(data);
        const messageType = this.classifyMessage(claudeMessage);
        if (!messageType) {
            return null;
        }
        return {
            type: messageType,
            content: this.extractContent(claudeMessage),
            metadata: this.extractMetadata(claudeMessage),
            raw: data,
        };
    }
    normalizeMessage(data) {
        if (data.message) {
            return {
                id: data.id || this.generateMessageId(),
                type: data.type || 'message',
                role: data.message.role,
                content: data.message.content,
                tool_use_id: data.tool_use_id,
                parent_tool_use_id: data.parent_tool_use_id,
                tool_name: data.tool_name,
                tool_input: data.tool_input,
                tool_output: data.tool_output,
                timestamp: data.timestamp || new Date().toISOString(),
                metadata: data.metadata,
            };
        }
        return {
            id: data.id || this.generateMessageId(),
            type: data.type || 'message',
            role: data.role,
            content: data.content,
            tool_use_id: data.tool_use_id,
            parent_tool_use_id: data.parent_tool_use_id,
            tool_name: data.tool_name,
            tool_input: data.tool_input,
            tool_output: data.tool_output,
            timestamp: data.timestamp || new Date().toISOString(),
            metadata: data.metadata,
        };
    }
    classifyMessage(message) {
        if (message.tool_use_id && message.tool_output) {
            return 'tool_result';
        }
        if (message.tool_name && message.tool_input) {
            return 'tool_use';
        }
        if (message.type === 'error' || message.metadata?.error) {
            return 'error';
        }
        if (message.metadata?.thinking ||
            (typeof message.content === 'string' &&
                message.content.includes('<thinking>'))) {
            return 'thinking';
        }
        if (message.role === 'assistant' && message.content) {
            return 'response';
        }
        if (message.role === 'user' && message.content) {
            return 'response';
        }
        if (message.parent_tool_use_id ||
            (typeof message.content === 'string' &&
                /spawn|create.*agent|sub-agent/i.test(message.content))) {
            return 'agent_creation';
        }
        return 'status_update';
    }
    extractContent(message) {
        if (message.tool_input) {
            return {
                tool: message.tool_name,
                input: message.tool_input,
                output: message.tool_output,
            };
        }
        return message.content;
    }
    extractMetadata(message) {
        return {
            agent_id: this.inferAgentId(message),
            agent_type: this.inferAgentType(message),
            thinking: message.metadata?.thinking,
            error: message.type === 'error',
            token_count: this.estimateTokenCount(message.content),
            ...message.metadata,
        };
    }
    inferAgentId(message) {
        if (message.metadata?.agent_id) {
            return message.metadata.agent_id;
        }
        if (message.parent_tool_use_id) {
            return `sub-${message.parent_tool_use_id}`;
        }
        return 'main';
    }
    inferAgentType(message) {
        if (message.parent_tool_use_id || message.metadata?.agent_type === 'sub') {
            return 'sub';
        }
        return 'main';
    }
    estimateTokenCount(content) {
        if (typeof content === 'string') {
            return Math.ceil(content.length / 4);
        }
        if (Array.isArray(content)) {
            return content.reduce((total, item) => total + this.estimateTokenCount(item), 0);
        }
        if (typeof content === 'object' && content !== null) {
            return this.estimateTokenCount(JSON.stringify(content));
        }
        return 0;
    }
    validateMessageSchema(data) {
        return (typeof data === 'object' &&
            data !== null &&
            (data.message || data.role || data.type));
    }
    generateMessageId() {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    async processRemainingBuffer() {
        if (this.buffer.length === 0)
            return null;
        try {
            const parsed = await this.parseMessage(this.buffer);
            if (parsed) {
                return {
                    messages: [parsed],
                    errors: [],
                    metadata: {
                        chunkIndex: this.chunkIndex++,
                        messagesProcessed: 1,
                        bytesProcessed: this.buffer.length,
                        processingTime: 0,
                        timestamp: new Date(),
                    },
                };
            }
        }
        catch (error) {
            return {
                messages: [],
                errors: [
                    {
                        type: 'json_parse',
                        message: `Final buffer parse error: ${error.message}`,
                        rawData: this.buffer.substring(0, 200),
                    },
                ],
                metadata: {
                    chunkIndex: this.chunkIndex++,
                    messagesProcessed: 0,
                    bytesProcessed: this.buffer.length,
                    processingTime: 0,
                    timestamp: new Date(),
                },
            };
        }
        return null;
    }
    getStatistics() {
        return {
            totalMessagesProcessed: this.totalMessagesProcessed,
            totalBytesProcessed: this.totalBytesProcessed,
            chunksProcessed: this.chunkIndex,
            bufferSize: this.buffer.length,
            options: { ...this.options },
        };
    }
    reset() {
        this.buffer = '';
        this.chunkIndex = 0;
        this.totalMessagesProcessed = 0;
        this.totalBytesProcessed = 0;
        this.removeAllListeners();
    }
};
exports.ClaudeCodeStreamParser = ClaudeCodeStreamParser;
exports.ClaudeCodeStreamParser = ClaudeCodeStreamParser = ClaudeCodeStreamParser_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], ClaudeCodeStreamParser);
//# sourceMappingURL=stream-parser.js.map