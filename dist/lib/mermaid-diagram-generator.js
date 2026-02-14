"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MermaidDiagramGenerator = void 0;
const claude_prompt_exporter_v1_1 = require("./claude-prompt-exporter-v1");
class MermaidDiagramGenerator {
    generateMermaidDiagram(messages) {
        const parsedBlocks = this.parseMessages(messages);
        return this.generateSequenceDiagram(parsedBlocks, messages);
    }
    parseMessages(messages) {
        const blocks = [];
        for (const message of messages) {
            if (message.role === claude_prompt_exporter_v1_1.MessageRole.USER) {
                blocks.push({
                    type: 'user',
                    content: this.truncateContent(message.content),
                    timestamp: message.timestamp,
                });
            }
            if (message.role === claude_prompt_exporter_v1_1.MessageRole.ASSISTANT) {
                if (message.structuredContent) {
                    this.extractStructuredBlocks(message.structuredContent, message.timestamp, blocks);
                }
                if (!message.structuredContent ||
                    (message.content && message.content.trim())) {
                    blocks.push({
                        type: 'agent_response',
                        content: this.truncateContent(message.content),
                        timestamp: message.timestamp,
                    });
                }
            }
        }
        return blocks.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }
    extractStructuredBlocks(structured, timestamp, blocks) {
        if (structured.thinking && structured.thinking.length > 0) {
            blocks.push({
                type: 'thinking',
                content: this.truncateContent(structured.thinking[0].content),
                timestamp,
            });
        }
        if (structured.insights && structured.insights.length > 0) {
            blocks.push({
                type: 'insight',
                content: this.truncateContent(structured.insights[0].content),
                timestamp,
            });
        }
        if (structured.tasks && structured.tasks.length > 0) {
            blocks.push({
                type: 'task',
                content: this.truncateContent(structured.tasks[0].title),
                timestamp,
            });
        }
        if (structured.fileActions && structured.fileActions.length > 0) {
            const fileAction = structured.fileActions[0];
            const actionContent = `${fileAction.action}: ${this.extractFilename(fileAction.filePath)}`;
            blocks.push({
                type: 'file_action',
                content: this.truncateContent(actionContent),
                timestamp,
            });
        }
        if (structured.bashCommands && structured.bashCommands.length > 0) {
            for (const bashCmd of structured.bashCommands) {
                const commandContent = bashCmd.description || bashCmd.command;
                const bashBlock = {
                    type: 'bash_command',
                    content: this.truncateContent(`Bash: ${commandContent}`),
                    timestamp,
                    isError: bashCmd.isError,
                };
                if (bashCmd.isError && bashCmd.stderr) {
                    bashBlock.stderr = bashCmd.stderr;
                }
                blocks.push(bashBlock);
            }
        }
        if (structured.agentResponses && structured.agentResponses.length > 0) {
            const response = structured.agentResponses[0];
            blocks.push({
                type: 'agent_response',
                content: this.truncateContent(response.output || response.status),
                timestamp,
            });
        }
    }
    extractFilename(filePath) {
        if (!filePath)
            return '';
        const parts = filePath.split('/');
        return parts[parts.length - 1];
    }
    truncateContent(content) {
        if (!content)
            return '';
        const cleaned = content.replace(/\n+/g, ' ').trim();
        if (cleaned.length <= 100)
            return cleaned;
        const firstX = cleaned.substring(0, 25);
        const lastY = cleaned.substring(cleaned.length - 25);
        const skippedCount = cleaned.length - 100;
        return `${firstX}...{skipped ${skippedCount} chars}...${lastY}`;
    }
    getModelEmoji(messages) {
        const assistantMessages = messages.filter((m) => m.role === claude_prompt_exporter_v1_1.MessageRole.ASSISTANT);
        const modelCounts = {};
        for (const message of assistantMessages) {
            if (message.model) {
                modelCounts[message.model] = (modelCounts[message.model] || 0) + 1;
            }
        }
        const mostUsedModel = Object.keys(modelCounts).reduce((a, b) => (modelCounts[a] > modelCounts[b] ? a : b), '');
        if (mostUsedModel.includes('opus')) {
            return '🧠';
        }
        else if (mostUsedModel.includes('sonnet')) {
            return '👷';
        }
        else if (mostUsedModel.includes('haiku')) {
            return '🐕';
        }
        return '🤖';
    }
    escapeMermaidContent(content) {
        if (!content)
            return '';
        return content
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\n/g, '<br/>')
            .replace(/\r/g, '')
            .replace(/\t/g, ' ')
            .replace(/[\x00-\x1f\x7f]/g, '');
    }
    generateSequenceDiagram(blocks, messages) {
        const lines = [];
        const modelEmoji = this.getModelEmoji(messages);
        lines.push('sequenceDiagram');
        lines.push('    participant U as User');
        lines.push(`    participant A as ${modelEmoji} Assistant`);
        lines.push('    participant S as SubAgent');
        lines.push('    participant F as FileSystem');
        lines.push('');
        let messageCounter = 1;
        for (const block of blocks) {
            const escapedContent = this.escapeMermaidContent(block.content);
            switch (block.type) {
                case 'user':
                    lines.push(`    U->>A: "${escapedContent}"`);
                    break;
                case 'thinking':
                    lines.push(`    Note right of A: THINKING<br/>"${escapedContent}"`);
                    break;
                case 'insight':
                    lines.push(`    A->>A: Generate insight`);
                    lines.push(`    Note right of A: INSIGHTS<br/>"${escapedContent}"`);
                    break;
                case 'task':
                    lines.push(`    A->>S: TASK "${escapedContent}"`);
                    break;
                case 'bash_command':
                    lines.push(`    S->>F: "${escapedContent}"`);
                    if (block.isError) {
                        const errorMessage = block.stderr || 'Command failed';
                        const truncatedError = this.truncateContent(errorMessage);
                        const escapedError = this.escapeMermaidContent(truncatedError);
                        lines.push(`    Note over F: Error: ${escapedError}`);
                    }
                    break;
                case 'file_action':
                    lines.push(`    S->>F: "${escapedContent}"`);
                    break;
                case 'agent_response':
                    if (block.content && block.content.trim()) {
                        lines.push(`    F-->>A: "${escapedContent}"`);
                    }
                    else {
                        lines.push(`    A->>U: SUCCESS`);
                    }
                    break;
            }
        }
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.type !== 'agent_response') {
            lines.push(`    A->>U: SUCCESS`);
        }
        return lines.join('\n');
    }
}
exports.MermaidDiagramGenerator = MermaidDiagramGenerator;
//# sourceMappingURL=mermaid-diagram-generator.js.map