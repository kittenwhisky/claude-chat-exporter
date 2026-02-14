"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StructuredContentParser = void 0;
class StructuredContentParser {
    parseMessageContent(content) {
        const result = {};
        if (typeof content === 'string') {
            result.rawContent = content;
            result.insights = this.extractInsightBlocks(content);
            return result;
        }
        if (Array.isArray(content)) {
            result.thinking = [];
            result.insights = [];
            result.tasks = [];
            result.fileActions = [];
            result.agentResponses = [];
            result.bashCommands = [];
            const pendingBashCommands = new Map();
            for (const item of content) {
                if (item.type === 'thinking' && item.thinking) {
                    result.thinking.push({
                        type: 'thinking',
                        content: item.thinking,
                        signature: item.signature,
                    });
                }
                if (item.type === 'text' && item.text) {
                    const insights = this.extractInsightBlocks(item.text);
                    if (insights.length > 0) {
                        result.insights.push(...insights);
                    }
                    const agentResponse = this.extractAgentResponse(item.text);
                    if (agentResponse) {
                        result.agentResponses.push(agentResponse);
                    }
                }
                if (item.type === 'tool_use') {
                    if (item.name === 'Task') {
                        const task = this.extractTaskDetail(item);
                        if (task) {
                            result.tasks.push(task);
                        }
                    }
                    else if (this.isFileAction(item.name)) {
                        const fileAction = this.extractFileAction(item);
                        if (fileAction) {
                            result.fileActions.push(fileAction);
                        }
                    }
                    else if (item.name === 'Bash') {
                        const bashCommand = this.extractBashCommand(item);
                        if (bashCommand && item.id) {
                            pendingBashCommands.set(item.id, bashCommand);
                        }
                    }
                }
                if (item.type === 'tool_result' && item.content) {
                    if (item.tool_use_id && pendingBashCommands.has(item.tool_use_id)) {
                        const bashCommand = pendingBashCommands.get(item.tool_use_id);
                        this.updateBashCommandWithResult(bashCommand, item);
                        result.bashCommands.push(bashCommand);
                        pendingBashCommands.delete(item.tool_use_id);
                    }
                    else {
                        const agentResponse = this.extractAgentResponseFromResult(item.content);
                        if (agentResponse) {
                            result.agentResponses.push(agentResponse);
                        }
                    }
                }
            }
            for (const bashCommand of pendingBashCommands.values()) {
                result.bashCommands.push(bashCommand);
            }
            if (result.thinking?.length === 0)
                delete result.thinking;
            if (result.insights?.length === 0)
                delete result.insights;
            if (result.tasks?.length === 0)
                delete result.tasks;
            if (result.fileActions?.length === 0)
                delete result.fileActions;
            if (result.agentResponses?.length === 0)
                delete result.agentResponses;
            if (result.bashCommands?.length === 0)
                delete result.bashCommands;
        }
        return result;
    }
    extractInsightBlocks(text) {
        const insights = [];
        const markdownInsightPattern = /`★ Insight ─+`\n([\s\S]*?)\n`─+`/g;
        let match;
        while ((match = markdownInsightPattern.exec(text)) !== null) {
            insights.push({
                type: 'insight',
                content: match[1].trim(),
            });
        }
        const directInsightPattern = /★ Insight ─+\n([\s\S]*?)(?=\n─+|$)/g;
        while ((match = directInsightPattern.exec(text)) !== null) {
            const content = match[1].trim();
            if (content) {
                insights.push({
                    type: 'insight',
                    content: content,
                });
            }
        }
        const separatorInsightPattern = /★ Insight ─+\n([\s\S]*?)\n─+/g;
        while ((match = separatorInsightPattern.exec(text)) !== null) {
            const content = match[1].trim();
            if (content) {
                insights.push({
                    type: 'insight',
                    content: content,
                });
            }
        }
        const simpleInsightPattern = /\* Insight:? (.+?)(?:\n|$)/g;
        while ((match = simpleInsightPattern.exec(text)) !== null) {
            insights.push({
                type: 'insight',
                content: match[1].trim(),
            });
        }
        return insights;
    }
    extractTaskDetail(item) {
        if (item.name !== 'Task' || !item.input) {
            return null;
        }
        return {
            type: 'task',
            title: item.input.description || 'Untitled Task',
            description: item.input.prompt,
            subagentType: item.input.subagent_type || item.input.agent_type,
        };
    }
    isFileAction(name) {
        return ['Write', 'Read', 'Edit', 'MultiEdit', 'Create', 'Delete'].includes(name);
    }
    extractFileAction(item) {
        if (!item.input?.file_path && !item.input?.path) {
            return null;
        }
        const filePath = item.input.file_path || item.input.path;
        const action = {
            type: 'file_action',
            action: item.name,
            filePath: filePath,
        };
        if (item.name === 'Write' && item.input.content) {
            action.content = item.input.content;
            action.lineCount = item.input.content.split('\n').length;
        }
        if (item.name === 'Read' && item.input.limit) {
            action.lineCount = item.input.limit;
        }
        return action;
    }
    extractAgentResponse(text) {
        const agentResponsePattern = /Agent Response:?\s*([✅❌⚠️]?)\s*(.+)/;
        const match = text.match(agentResponsePattern);
        if (match) {
            const status = match[1] === '✅' ? 'success' : match[1] === '❌' ? 'error' : 'info';
            return {
                type: 'agent_response',
                status: status,
                output: match[2].trim(),
            };
        }
        return null;
    }
    extractAgentResponseFromResult(content) {
        const statsPattern = /Done \((\d+) tool use[s]? · ([\d.]+)k? tokens · ([\d.]+)s?\)/;
        const match = content.match(statsPattern);
        if (match) {
            return {
                type: 'agent_response',
                status: 'completed',
                stats: {
                    toolUseCount: parseInt(match[1]),
                    tokens: parseFloat(match[2]) * (match[2].includes('k') ? 1000 : 1),
                    duration: match[3],
                },
            };
        }
        if (content.includes('✅') ||
            content.includes('Complete') ||
            content.includes('Success')) {
            return {
                type: 'agent_response',
                status: 'success',
                output: content,
            };
        }
        return null;
    }
    extractBashCommand(item) {
        if (item.name !== 'Bash' || !item.input?.command) {
            return null;
        }
        const isSidechain = item.subagent || item.sidechain || false;
        return {
            type: 'bash_command',
            command: item.input.command,
            description: item.input.description,
            isSidechain: isSidechain,
        };
    }
    updateBashCommandWithResult(bashCommand, toolResult) {
        if (typeof toolResult.content === 'string') {
            bashCommand.stdout = toolResult.content;
        }
        else if (toolResult.content && typeof toolResult.content === 'object') {
            if (toolResult.content.stdout) {
                bashCommand.stdout = toolResult.content.stdout;
            }
            if (toolResult.content.stderr) {
                bashCommand.stderr = toolResult.content.stderr;
            }
            if (toolResult.content.exit_code !== undefined) {
                bashCommand.exitCode = toolResult.content.exit_code;
            }
        }
        bashCommand.isError =
            toolResult.is_error ||
                (bashCommand.exitCode !== undefined && bashCommand.exitCode !== 0);
    }
    formatStructuredContent(structured, format = 'markdown') {
        if (format === 'json') {
            return JSON.stringify(structured, null, 2);
        }
        let output = '';
        if (structured.thinking && structured.thinking.length > 0) {
            output += '### 🤔 Thinking\n\n';
            for (const thought of structured.thinking) {
                output += `> ${thought.content}\n`;
                if (thought.signature) {
                    output += `> *Signature: ${thought.signature.substring(0, 16)}...*\n`;
                }
                output += '\n';
            }
        }
        if (structured.insights && structured.insights.length > 0) {
            output += '### 💡 Insights\n\n';
            for (const insight of structured.insights) {
                output += `- ${insight.content}\n`;
            }
            output += '\n';
        }
        if (structured.tasks && structured.tasks.length > 0) {
            output += '### ✅ Tasks\n\n';
            for (const task of structured.tasks) {
                output += `**${task.title}**\n`;
                if (task.subagentType) {
                    output += `- Agent: ${task.subagentType}\n`;
                }
                if (task.description) {
                    output += `- Description: ${task.description.substring(0, 200)}${task.description.length > 200 ? '...' : ''}\n`;
                }
                output += '\n';
            }
        }
        if (structured.fileActions && structured.fileActions.length > 0) {
            output += '### 📁 File Actions\n\n';
            output += '| Action | File | Lines |\n';
            output += '|--------|------|-------|\n';
            for (const action of structured.fileActions) {
                const fileName = action.filePath.split('/').pop() || action.filePath;
                output += `| ${action.action} | ${fileName} | ${action.lineCount || '-'} |\n`;
            }
            output += '\n';
        }
        if (structured.bashCommands && structured.bashCommands.length > 0) {
            output += '### 💻 Bash Commands\n\n';
            for (const cmd of structured.bashCommands) {
                output += `**Command**: \`${cmd.command}\`\n`;
                if (cmd.description) {
                    output += `- Description: ${cmd.description}\n`;
                }
                if (cmd.isSidechain) {
                    output += `- Source: Sidechain\n`;
                }
                if (cmd.stdout) {
                    const truncatedStdout = cmd.stdout.length > 200
                        ? cmd.stdout.substring(0, 200) + '...'
                        : cmd.stdout;
                    output += `- Output: ${truncatedStdout}\n`;
                }
                if (cmd.stderr) {
                    output += `- Error: ${cmd.stderr}\n`;
                }
                if (cmd.exitCode !== undefined) {
                    output += `- Exit Code: ${cmd.exitCode}\n`;
                }
                output += '\n';
            }
        }
        if (structured.agentResponses && structured.agentResponses.length > 0) {
            output += '### 🤖 Agent Responses\n\n';
            for (const response of structured.agentResponses) {
                output += `- **Status**: ${response.status}\n`;
                if (response.output) {
                    output += `  - Output: ${response.output}\n`;
                }
                if (response.stats) {
                    output += `  - Stats: ${response.stats.toolUseCount} tools, ${response.stats.tokens} tokens, ${response.stats.duration}s\n`;
                }
                output += '\n';
            }
        }
        return output;
    }
}
exports.StructuredContentParser = StructuredContentParser;
//# sourceMappingURL=structured-content-parser.js.map