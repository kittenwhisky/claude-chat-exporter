"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaudePromptExporterV1 = exports.MessageRole = exports.ExportFormat = exports.ExportMode = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const readlineSync = __importStar(require("readline-sync"));
const structured_content_parser_1 = require("./structured-content-parser");
const mermaid_diagram_generator_1 = require("./mermaid-diagram-generator");
var ExportMode;
(function (ExportMode) {
    ExportMode["PROMPTS_ONLY"] = "prompts";
    ExportMode["FULL_CONVERSATION"] = "full";
    ExportMode["OUTPUTS_ONLY"] = "outputs";
})(ExportMode || (exports.ExportMode = ExportMode = {}));
var ExportFormat;
(function (ExportFormat) {
    ExportFormat["MARKDOWN"] = "markdown";
    ExportFormat["JSON"] = "json";
    ExportFormat["TXT"] = "txt";
    ExportFormat["BOTH"] = "both";
})(ExportFormat || (exports.ExportFormat = ExportFormat = {}));
var MessageRole;
(function (MessageRole) {
    MessageRole["USER"] = "user";
    MessageRole["ASSISTANT"] = "assistant";
    MessageRole["SYSTEM"] = "system";
})(MessageRole || (exports.MessageRole = MessageRole = {}));
class ClaudePromptExporterV1 {
    constructor(projectPath, options = {}) {
        if (!projectPath) {
            throw new Error('Project path is required');
        }
        this.projectPath = path.resolve(projectPath);
        this.options = {
            verbose: options.verbose || false,
            exportMode: options.exportMode || ExportMode.PROMPTS_ONLY,
            exportFormat: options.exportFormat || ExportFormat.MARKDOWN,
            interactive: options.interactive !== false,
            timeout: options.timeout || 10000,
            claudeHome: options.claudeHome || '',
            aggregate: options.aggregate || false,
            period: options.period || '',
            periodGroup: options.periodGroup || '',
            sessionDir: options.sessionDir || '',
            extractStructured: options.extractStructured || false,
            generateMermaid: options.generateMermaid || false,
        };
        this.structuredParser = new structured_content_parser_1.StructuredContentParser();
        this.mermaidGenerator = new mermaid_diagram_generator_1.MermaidDiagramGenerator();
        this.baseClaudeHome = this._resolveClaudeHome(options);
        const desktopSessionsPath = path.join(this.baseClaudeHome, 'claude_desktop_sessions');
        const legacyProjectsPath = path.join(this.baseClaudeHome, 'projects');
        if (fs.existsSync(desktopSessionsPath)) {
            this.claudeHome = desktopSessionsPath;
            this.log(`Using Claude Desktop sessions path: ${this.claudeHome}`);
        }
        else if (fs.existsSync(legacyProjectsPath)) {
            this.claudeHome = legacyProjectsPath;
            this.log(`Using legacy projects path: ${this.claudeHome}`);
        }
        else {
            throw new Error(`Claude sessions directory not found at ${desktopSessionsPath} or ${legacyProjectsPath}. Please ensure Claude Desktop is installed.`);
        }
    }
    log(message) {
        if (this.options.verbose) {
            console.log(`[DEBUG] ${message}`);
        }
    }
    _resolveClaudeHome(options) {
        if (options.claudeHome) {
            const resolved = path.resolve(options.claudeHome);
            this.log(`Using Claude home from CLI option: ${resolved}`);
            return resolved;
        }
        const preferredHome = path.join(os.homedir(), '.claude');
        if (fs.existsSync(path.join(preferredHome, 'projects'))) {
            this.log(`Using preferred Claude home: ${preferredHome}`);
            return preferredHome;
        }
        this.log(`Checking CLAUDE_HOME env var: '${process.env.CLAUDE_HOME}'`);
        if (process.env.CLAUDE_HOME) {
            const envPath = process.env.CLAUDE_HOME;
            const expandedPath = envPath.startsWith('~')
                ? path.join(os.homedir(), envPath.slice(1))
                : envPath;
            const resolved = path.resolve(expandedPath);
            this.log(`Using Claude home from CLAUDE_HOME environment variable: ${resolved}`);
            return resolved;
        }
        const availableHomes = this._detectClaudeHomes();
        this.log(`Detected Claude homes: ${JSON.stringify(availableHomes)}`);
        if (availableHomes.length === 0) {
            throw new Error('No Claude home directory found. Please ensure Claude Desktop is installed and sessions exist at ~/.claude/claude_desktop_sessions or ~/.config/claude/claude_desktop_sessions');
        }
        if (availableHomes.length === 1) {
            this.log(`Using detected Claude home: ${availableHomes[0]}`);
            return availableHomes[0];
        }
        return this._promptForClaudeHome(availableHomes);
    }
    _detectClaudeHomes() {
        const homes = [];
        const homeDir = os.homedir();
        const candidates = [
            path.join(homeDir, '.claude'),
            path.join(homeDir, '.config', 'claude'),
        ];
        for (const candidate of candidates) {
            const desktopSessionsPath = path.join(candidate, 'claude_desktop_sessions');
            if (fs.existsSync(desktopSessionsPath)) {
                homes.push(candidate);
                this.log(`Found Claude home at: ${candidate} (using claude_desktop_sessions)`);
                continue;
            }
            const projectsPath = path.join(candidate, 'projects');
            if (fs.existsSync(projectsPath)) {
                homes.push(candidate);
                this.log(`Found Claude home at: ${candidate} (using legacy projects path)`);
            }
        }
        return homes;
    }
    _promptForClaudeHome(availableHomes) {
        console.log('\nMultiple Claude home directories found:');
        availableHomes.forEach((home, index) => {
            console.log(`${index + 1}) ${home}`);
        });
        const bothIndex = availableHomes.length + 1;
        if (this.options.aggregate) {
            console.log(`${bothIndex}) Both directories`);
        }
        const defaultIndex = this.options.aggregate
            ? bothIndex
            : availableHomes.findIndex((home) => home.endsWith('.claude')) + 1 || 1;
        const defaultText = defaultIndex === bothIndex
            ? 'Both directories'
            : availableHomes[defaultIndex - 1];
        console.log(`Defaulting to: ${defaultIndex}) ${defaultText}`);
        let index;
        if (this.options.interactive) {
            const maxChoice = this.options.aggregate
                ? bothIndex
                : availableHomes.length;
            const answer = readlineSync.question(`Which would you like to use? [1-${maxChoice}]: `, {
                defaultInput: defaultIndex.toString(),
            });
            index = parseInt(answer) || defaultIndex;
            if (index < 1 || index > maxChoice) {
                index = defaultIndex;
            }
        }
        else {
            index = defaultIndex;
        }
        if (this.options.aggregate && index === bothIndex) {
            console.log(`Using: Both directories\n`);
            process.env.AGGREGATE_BOTH = 'true';
            return availableHomes[0];
        }
        const selected = availableHomes[index - 1];
        console.log(`Using: ${selected}\n`);
        return selected;
    }
    promptForExportMode() {
        if (!this.options.interactive || this.options.exportMode) {
            return this.options.exportMode;
        }
        console.log('\nChoose a mode:');
        console.log('1) Prompts Only');
        console.log('2) Outputs Only');
        console.log('3) Both: Prompts and Outputs');
        console.log('Defaulting to: 1) Prompts Only');
        const answer = readlineSync.question('What do you want to export? [1-3]: ', {
            defaultInput: '1',
        });
        const choice = parseInt(answer) || 1;
        const modes = [
            ExportMode.PROMPTS_ONLY,
            ExportMode.OUTPUTS_ONLY,
            ExportMode.FULL_CONVERSATION,
        ];
        const selected = modes[Math.min(Math.max(choice - 1, 0), 2)];
        const labels = {
            [ExportMode.PROMPTS_ONLY]: 'Prompts Only',
            [ExportMode.OUTPUTS_ONLY]: 'Outputs Only',
            [ExportMode.FULL_CONVERSATION]: 'Both: Prompts and Outputs',
        };
        console.log(`Using: ${Math.min(Math.max(choice, 1), 3)}) ${labels[selected]}\n`);
        this.options.exportMode = selected;
        return selected;
    }
    promptForExportFormat() {
        if (!this.options.interactive ||
            this.options.exportFormat !== ExportFormat.MARKDOWN) {
            return this.options.exportFormat;
        }
        console.log('\nChoose a format:');
        console.log('1) Markdown');
        console.log('2) JSON');
        console.log('3) Plain Text');
        console.log('4) All Formats');
        console.log('Defaulting to: 1) Markdown');
        const answer = readlineSync.question('What do you want to export? [1-4]: ', {
            defaultInput: '1',
        });
        const choice = parseInt(answer) || 1;
        const formats = [
            ExportFormat.MARKDOWN,
            ExportFormat.JSON,
            ExportFormat.TXT,
            ExportFormat.BOTH,
        ];
        const selected = formats[Math.min(Math.max(choice - 1, 0), 3)];
        const labels = {
            [ExportFormat.MARKDOWN]: 'Markdown',
            [ExportFormat.JSON]: 'JSON',
            [ExportFormat.TXT]: 'Plain Text',
            [ExportFormat.BOTH]: 'All Formats',
        };
        console.log(`Using: ${Math.min(Math.max(choice, 1), 4)}) ${labels[selected]}\n`);
        this.options.exportFormat = selected;
        return selected;
    }
    encodePath(projectPath) {
        return projectPath
            .replace(/\//g, '-')
            .replace(/_/g, '-');
    }
    findSessionDirectory() {
        if (this.options.sessionDir) {
            return this.options.sessionDir;
        }
        const isDesktopSessions = this.claudeHome.includes('claude_desktop_sessions');
        if (isDesktopSessions) {
            const projectName = path.basename(this.projectPath);
            const exactMatch = path.join(this.claudeHome, projectName);
            if (fs.existsSync(exactMatch)) {
                this.log(`Found exact match in claude_desktop_sessions: ${exactMatch}`);
                return exactMatch;
            }
            const fullPathAsDir = this.projectPath.replace(/\//g, '_');
            const fullPathMatch = path.join(this.claudeHome, fullPathAsDir);
            if (fs.existsSync(fullPathMatch)) {
                this.log(`Found full path match in claude_desktop_sessions: ${fullPathMatch}`);
                return fullPathMatch;
            }
        }
        const encodedPath = this.encodePath(this.projectPath);
        const sessionDir = path.join(this.claudeHome, encodedPath);
        this.log(`Looking for encoded path: ${encodedPath}`);
        if (fs.existsSync(sessionDir)) {
            this.log(`Found exact match: ${sessionDir}`);
            return sessionDir;
        }
        const projectName = path.basename(this.projectPath);
        const candidates = fs
            .readdirSync(this.claudeHome)
            .filter((dir) => dir.includes(projectName))
            .map((dir) => ({
            name: dir,
            path: path.join(this.claudeHome, dir),
            score: this.calculateSimilarity(dir, encodedPath),
        }))
            .sort((a, b) => b.score - a.score);
        if (candidates.length > 0) {
            this.log(`Found ${candidates.length} candidate(s), using best match: ${candidates[0].name}`);
            return candidates[0].path;
        }
        throw new Error(`No Claude sessions found for project: ${this.projectPath}`);
    }
    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        if (longer.length === 0)
            return 1.0;
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }
    levenshteinDistance(str1, str2) {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                }
                else {
                    matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
                }
            }
        }
        return matrix[str2.length][str1.length];
    }
    extractMessages() {
        const sessionDir = this.findSessionDirectory();
        const sessionFiles = fs
            .readdirSync(sessionDir)
            .filter((f) => f.endsWith('.jsonl'));
        if (sessionFiles.length === 0) {
            throw new Error('No session files found in the project directory');
        }
        this.log(`Found ${sessionFiles.length} session file(s)`);
        const sessions = sessionFiles
            .map((file) => {
            try {
                return this.processSession(path.join(sessionDir, file));
            }
            catch (error) {
                console.error(`Error processing ${file}: ${error.message}`);
                return null;
            }
        })
            .filter((s) => s !== null);
        return sessions.filter((s) => s.messages.length > 0);
    }
    extractPrompts() {
        const originalMode = this.options.exportMode;
        this.options.exportMode = ExportMode.PROMPTS_ONLY;
        const result = this.extractMessages();
        this.options.exportMode = originalMode;
        return result.map((session) => ({
            ...session,
            prompts: session.messages,
        }));
    }
    processSession(filepath) {
        const sessionId = path.basename(filepath, '.jsonl');
        const messages = [];
        const stats = {
            totalLines: 0,
            userMessages: 0,
            assistantMessages: 0,
            systemMessages: 0,
            skippedMessages: 0,
        };
        let customTitle = null;
        const content = fs.readFileSync(filepath, 'utf8');
        const lines = content.split('\n').filter((line) => line.trim());
        stats.totalLines = lines.length;
        lines.forEach((line, index) => {
            try {
                const data = JSON.parse(line);
                if (data.type === 'custom-title' && data.customTitle) {
                    customTitle = data.customTitle;
                }
                const message = this.extractMessage(data, index);
                if (message) {
                    if (this.shouldIncludeMessage(message)) {
                        messages.push(message);
                        switch (message.role) {
                            case MessageRole.USER:
                                stats.userMessages++;
                                break;
                            case MessageRole.ASSISTANT:
                                stats.assistantMessages++;
                                break;
                            case MessageRole.SYSTEM:
                                stats.systemMessages++;
                                break;
                        }
                    }
                    else {
                        stats.skippedMessages++;
                    }
                }
            }
            catch (error) {
                this.log(`Skipping invalid JSON at line ${index + 1}: ${error.message}`);
            }
        });
        const modeText = {
            [ExportMode.PROMPTS_ONLY]: `${stats.userMessages} prompts`,
            [ExportMode.FULL_CONVERSATION]: `${stats.userMessages} user, ${stats.assistantMessages} assistant messages`,
            [ExportMode.OUTPUTS_ONLY]: `${stats.assistantMessages} outputs`,
        };
        this.log(`Session ${sessionId}: ${modeText[this.options.exportMode]} found, ${stats.skippedMessages} skipped`);
        const lastTimestamp = messages.length > 0 ? messages[messages.length - 1].timestamp : null;
        return { sessionId, messages, stats, lastTimestamp, customTitle, sourceFile: filepath };
    }
    extractMessage(data, index) {
        if (!data.message || !data.message.role) {
            return null;
        }
        const { role, content } = data.message;
        let processedContent = content;
        let structuredContent;
        if (this.options.extractStructured && role === 'assistant') {
            structuredContent = this.structuredParser.parseMessageContent(content);
        }
        if (typeof content !== 'string') {
            if (Array.isArray(content)) {
                const textParts = content
                    .filter((part) => part.type === 'text')
                    .map((part) => part.text)
                    .join('\n\n');
                processedContent = textParts || JSON.stringify(content, null, 2);
            }
            else if (content && typeof content === 'object' && content.text) {
                processedContent = content.text;
            }
            else {
                processedContent = JSON.stringify(content, null, 2);
            }
        }
        if (role === 'assistant' && index < 5) {
            this.log(`Assistant message ${index}: content type=${typeof content}, extracted length=${processedContent?.length || 0}`);
        }
        const message = {
            role,
            content: processedContent,
            timestamp: data.timestamp || new Date().toISOString(),
            index,
            isToolResult: this.isToolResult(processedContent),
            isSystemGenerated: this.isSystemGenerated(processedContent),
            model: this.extractModel(data),
            isSidechain: this.detectSidechain(data, processedContent),
        };
        if (structuredContent) {
            message.structuredContent = structuredContent;
        }
        return message;
    }
    shouldIncludeMessage(message) {
        const { exportMode } = this.options;
        if (exportMode !== ExportMode.FULL_CONVERSATION) {
            if (message.isToolResult || message.isSystemGenerated) {
                return false;
            }
        }
        switch (exportMode) {
            case ExportMode.PROMPTS_ONLY:
                return message.role === MessageRole.USER;
            case ExportMode.OUTPUTS_ONLY:
                return message.role === MessageRole.ASSISTANT;
            case ExportMode.FULL_CONVERSATION:
                return true;
            default:
                return false;
        }
    }
    isToolResult(content) {
        if (typeof content !== 'string')
            return false;
        const trimmed = content.trim();
        return ((trimmed.startsWith('[') && trimmed.endsWith(']')) ||
            (trimmed.startsWith('{') && trimmed.endsWith('}')));
    }
    isSystemGenerated(content) {
        if (typeof content !== 'string')
            return false;
        const skipPatterns = [
            'Caveat: The messages below were generated by the user while running local commands',
            '<command-name>',
            '<local-command-stdout>',
            '<local-command-stderr>',
        ];
        return skipPatterns.some((pattern) => content.includes(pattern));
    }
    extractModel(data) {
        if (data.model) {
            return data.model;
        }
        if (data.message?.model) {
            return data.message.model;
        }
        if (data.metadata?.model) {
            return data.metadata.model;
        }
        if (data.ai_model) {
            return data.ai_model;
        }
        if (data.message?.content && Array.isArray(data.message.content)) {
            for (const item of data.message.content) {
                if (item.model) {
                    return item.model;
                }
            }
        }
        return undefined;
    }
    detectSidechain(data, content) {
        if (data.is_sidechain !== undefined) {
            return data.is_sidechain;
        }
        if (data.message?.is_sidechain !== undefined) {
            return data.message.is_sidechain;
        }
        if (typeof content === 'string') {
            const sidechainPatterns = [
                'antml:function_calls',
                'antml:invoke',
                'Agent Response:',
                'Subagent:',
                'Tool response:',
                'Done (',
                'task completed',
                'agent completed',
                'The file',
                'has been updated',
                'has been created',
                'File written to',
            ];
            const matchCount = sidechainPatterns.filter(pattern => content.toLowerCase().includes(pattern.toLowerCase())).length;
            if (matchCount >= 2) {
                return true;
            }
        }
        return false;
    }
    filterMessagesForMode(messages, mode) {
        return messages.filter((message) => {
            switch (mode) {
                case ExportMode.PROMPTS_ONLY:
                    return (message.role === MessageRole.USER &&
                        !message.isToolResult &&
                        !message.isSystemGenerated);
                case ExportMode.OUTPUTS_ONLY:
                    const includeOutput = message.role === MessageRole.ASSISTANT &&
                        !message.isToolResult &&
                        !message.isSystemGenerated;
                    if (message.role === MessageRole.ASSISTANT && !includeOutput) {
                        this.log(`Excluding assistant message: isToolResult=${message.isToolResult}, isSystemGenerated=${message.isSystemGenerated}`);
                    }
                    return includeOutput;
                case ExportMode.FULL_CONVERSATION:
                    return !message.isToolResult && !message.isSystemGenerated;
                default:
                    return false;
            }
        });
    }
    exportToMarkdown(outputDir = './claude-prompts') {
        return this.export(outputDir);
    }
    export(outputDir = './claude-prompts') {
        const absoluteOutputDir = path.resolve(outputDir);
        fs.mkdirSync(absoluteOutputDir, { recursive: true });
        let totalSessionsExported = 0;
        let totalMessagesExported = 0;
        if (this.options.exportFormat === ExportFormat.BOTH) {
            const modes = [
                ExportMode.PROMPTS_ONLY,
                ExportMode.OUTPUTS_ONLY,
                ExportMode.FULL_CONVERSATION,
            ];
            const originalMode = this.options.exportMode;
            this.options.exportMode = ExportMode.FULL_CONVERSATION;
            const allSessions = this.extractMessages();
            allSessions.forEach(({ sessionId, messages, stats, lastTimestamp, customTitle, sourceFile }) => {
                const title = customTitle || this.generateTitle(messages, ExportMode.PROMPTS_ONLY);
                const timestamp = this.getTimestamp();
                const dirName = `${timestamp}-${title}`;
                const sessionOutputDir = path.join(absoluteOutputDir, this.sanitizeFilename(dirName));
                fs.mkdirSync(sessionOutputDir, { recursive: true });
                modes.forEach((mode) => {
                    this.options.exportMode = mode;
                    const modeMessages = this.filterMessagesForMode(messages, mode);
                    this.log(`Mode ${mode}: filtered ${modeMessages.length} messages from ${messages.length} total`);
                    if (modeMessages.length > 0) {
                        const modeStats = {
                            userMessages: modeMessages.filter((m) => m.role === MessageRole.USER).length,
                            assistantMessages: modeMessages.filter((m) => m.role === MessageRole.ASSISTANT).length,
                            systemMessages: modeMessages.filter((m) => m.role === MessageRole.SYSTEM).length,
                        };
                        this.exportSessionMarkdown(sessionOutputDir, sessionId, modeMessages, modeStats, title, timestamp, sourceFile);
                        this.exportSessionJSON(sessionOutputDir, sessionId, modeMessages, modeStats, title, timestamp, sourceFile);
                        if (mode === ExportMode.OUTPUTS_ONLY ||
                            mode === ExportMode.FULL_CONVERSATION) {
                            this.exportSessionTXT(sessionOutputDir, sessionId, modeMessages, modeStats, title, timestamp, sourceFile);
                        }
                        if (this.options.generateMermaid) {
                            this.exportSessionOverview(sessionOutputDir, sessionId, modeMessages, modeStats, title, timestamp, sourceFile);
                        }
                    }
                });
                const lastActivity = lastTimestamp
                    ? new Date(lastTimestamp).toLocaleString()
                    : 'Unknown';
                console.log(`✓ ${sessionId}: ${stats.userMessages + stats.assistantMessages} messages (${stats.userMessages} user, ${stats.assistantMessages} assistant) last ${lastActivity}`);
                totalSessionsExported++;
                totalMessagesExported += stats.userMessages + stats.assistantMessages;
            });
            this.options.exportMode = originalMode;
        }
        else {
            const sessions = this.extractMessages();
            if (sessions.length === 0) {
                const modeText = {
                    [ExportMode.PROMPTS_ONLY]: 'user prompts',
                    [ExportMode.FULL_CONVERSATION]: 'messages',
                    [ExportMode.OUTPUTS_ONLY]: 'assistant outputs',
                };
                console.log(`No sessions with ${modeText[this.options.exportMode] || 'messages'} found.`);
                return { sessionsExported: 0, totalMessages: 0, projectsProcessed: 0 };
            }
            sessions.forEach(({ sessionId, messages, stats, lastTimestamp, customTitle, sourceFile }) => {
                const title = customTitle || this.generateTitle(messages, this.options.exportMode);
                const timestamp = this.getTimestamp();
                if (this.options.exportFormat === ExportFormat.MARKDOWN) {
                    this.exportSessionMarkdown(absoluteOutputDir, sessionId, messages, stats, title, timestamp, sourceFile);
                }
                else if (this.options.exportFormat === ExportFormat.JSON) {
                    this.exportSessionJSON(absoluteOutputDir, sessionId, messages, stats, title, timestamp, sourceFile);
                }
                else if (this.options.exportFormat === ExportFormat.TXT) {
                    this.exportSessionTXT(absoluteOutputDir, sessionId, messages, stats, title, timestamp, sourceFile);
                }
                if (this.options.generateMermaid) {
                    this.exportSessionOverview(absoluteOutputDir, sessionId, messages, stats, title, timestamp, sourceFile);
                }
                const lastActivity = lastTimestamp
                    ? new Date(lastTimestamp).toLocaleString()
                    : 'Unknown';
                if (this.options.exportMode === ExportMode.FULL_CONVERSATION) {
                    console.log(`✓ ${sessionId}: ${messages.length} messages (${stats.userMessages} user, ${stats.assistantMessages} assistant) last ${lastActivity}`);
                }
                else {
                    const countText = {
                        [ExportMode.PROMPTS_ONLY]: `${messages.length} prompts`,
                        [ExportMode.OUTPUTS_ONLY]: `${messages.length} outputs`,
                        [ExportMode.FULL_CONVERSATION]: `${messages.length} messages`,
                    };
                    console.log(`✓ ${sessionId}: ${countText[this.options.exportMode]}`);
                }
                totalMessagesExported += messages.length;
                totalSessionsExported++;
            });
        }
        const summaryText = this.options.exportFormat === ExportFormat.BOTH
            ? 'messages'
            : {
                [ExportMode.PROMPTS_ONLY]: `prompts`,
                [ExportMode.FULL_CONVERSATION]: `messages`,
                [ExportMode.OUTPUTS_ONLY]: `outputs`,
            }[this.options.exportMode];
        console.log(`\nExported ${totalSessionsExported} sessions (${totalMessagesExported} total ${summaryText}) to ${absoluteOutputDir}/`);
        return {
            sessionsExported: totalSessionsExported,
            totalMessages: totalMessagesExported,
            totalPrompts: totalMessagesExported,
        };
    }
    formatCreationDate(messages) {
        if (messages.length > 0 && messages[0].timestamp) {
            const d = new Date(messages[0].timestamp);
            const yy = String(d.getFullYear()).slice(2);
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            return `${yy}${mm}${dd}`;
        }
        return this.getTimestamp().slice(2, 8);
    }
    shouldWriteFile(destPath, sourceFile) {
        if (!sourceFile || !fs.existsSync(destPath)) return true;
        try {
            const destStat = fs.statSync(destPath);
            const srcStat = fs.statSync(sourceFile);
            if (destStat.birthtimeMs === srcStat.birthtimeMs || Math.abs(destStat.birthtimeMs - srcStat.birthtimeMs) < 1000) {
                if (srcStat.mtimeMs <= destStat.mtimeMs) {
                    this.log(`Skipping ${path.basename(destPath)}: already up to date`);
                    return false;
                }
            }
        }
        catch (e) {}
        return true;
    }
    copyFileTimestamps(destPath, sourcePath) {
        try {
            const stat = fs.statSync(sourcePath);
            fs.utimesSync(destPath, stat.atime, stat.mtime);
            if (process.platform === 'win32') {
                const { execSync } = require('child_process');
                const ps = `(Get-Item '${destPath.replace(/'/g, "''")}').CreationTime = (Get-Item '${sourcePath.replace(/'/g, "''")}').CreationTime`;
                execSync(`powershell -Command "${ps}"`, { stdio: 'ignore' });
            }
        }
        catch (e) {
            this.log(`Could not copy file timestamps: ${e.message}`);
        }
    }
    buildFilename(messages, title, ext, sessionId) {
        const date = this.formatCreationDate(messages);
        return this.sanitizeFilename(`${date} claude - ${title} - ${sessionId}.${ext}`);
    }
    exportSessionMarkdown(outputDir, sessionId, messages, stats, title, timestamp, sourceFile) {
        const filename = this.buildFilename(messages, title, 'md', sessionId);
        const filepath = path.join(outputDir, filename);
        if (!this.shouldWriteFile(filepath, sourceFile)) return;
        const content = this.formatMarkdown(sessionId, messages, stats, title);
        fs.writeFileSync(filepath, content);
        if (sourceFile) this.copyFileTimestamps(filepath, sourceFile);
    }
    exportSessionJSON(outputDir, sessionId, messages, stats, title, timestamp, sourceFile) {
        const filename = this.buildFilename(messages, title, 'json', sessionId);
        const filepath = path.join(outputDir, filename);
        if (!this.shouldWriteFile(filepath, sourceFile)) return;
        const jsonData = {
            sessionId,
            exportMode: this.options.exportMode,
            projectPath: this.projectPath,
            exportTimestamp: new Date().toISOString(),
            statistics: {
                total: messages.length,
                userMessages: stats.userMessages,
                assistantMessages: stats.assistantMessages,
                systemMessages: stats.systemMessages,
            },
            messages: messages.map((msg) => {
                const msgData = {
                    role: msg.role,
                    content: msg.content,
                    timestamp: msg.timestamp,
                    index: msg.index,
                };
                if (this.options.extractStructured && msg.structuredContent) {
                    msgData.structuredContent = msg.structuredContent;
                }
                if (msg.model) {
                    msgData.model = msg.model;
                }
                if (msg.isSidechain !== undefined) {
                    msgData.isSidechain = msg.isSidechain;
                }
                return msgData;
            }),
        };
        fs.writeFileSync(filepath, JSON.stringify(jsonData, null, 2));
        if (sourceFile) this.copyFileTimestamps(filepath, sourceFile);
    }
    exportSessionTXT(outputDir, sessionId, messages, stats, title, timestamp, sourceFile) {
        const filename = this.buildFilename(messages, title, 'txt', sessionId);
        const filepath = path.join(outputDir, filename);
        if (!this.shouldWriteFile(filepath, sourceFile)) return;
        let content = `Claude Session Export : ${title}
===================

Session Name: ${title}
Session ID: ${sessionId}
Export Mode: ${this.getExportModeLabel()}
Total Messages: ${messages.length}
Project Path: ${this.projectPath}
Export Date: ${new Date().toLocaleString()}

`;
        if (this.options.exportMode === ExportMode.OUTPUTS_ONLY) {
            content += 'ASSISTANT OUTPUTS\n';
            content += '=================\n\n';
            messages.forEach((msg, index) => {
                content += `Output ${index + 1} - ${new Date(msg.timestamp).toLocaleString()}\n`;
                content += '-'.repeat(50) + '\n';
                if (this.options.extractStructured && msg.structuredContent) {
                    const formatted = this.formatStructuredContentTXT(msg.structuredContent);
                    if (formatted) {
                        content += formatted + '\n';
                    }
                }
                content += msg.content + '\n\n';
            });
        }
        else if (this.options.exportMode === ExportMode.PROMPTS_ONLY) {
            content += 'USER PROMPTS\n';
            content += '============\n\n';
            messages.forEach((msg, index) => {
                content += `Prompt ${index + 1} - ${new Date(msg.timestamp).toLocaleString()}\n`;
                content += '-'.repeat(50) + '\n';
                content += msg.content + '\n\n';
            });
        }
        else {
            content += 'FULL CONVERSATION\n';
            content += '================\n\n';
            messages.forEach((msg, index) => {
                const roleLabel = msg.role.toUpperCase();
                content += `[${roleLabel}] - ${new Date(msg.timestamp).toLocaleString()}\n`;
                content += '-'.repeat(50) + '\n';
                if (this.options.extractStructured && msg.role === 'assistant' && msg.structuredContent) {
                    const formatted = this.formatStructuredContentTXT(msg.structuredContent);
                    if (formatted) {
                        content += formatted + '\n';
                    }
                }
                content += msg.content + '\n\n';
            });
        }
        fs.writeFileSync(filepath, content);
        if (sourceFile) this.copyFileTimestamps(filepath, sourceFile);
    }
    exportSessionOverview(outputDir, sessionId, messages, stats, title, timestamp, sourceFile) {
        const date = this.formatCreationDate(messages);
        const filename = this.sanitizeFilename(`${date} claude - ${title} overview - ${sessionId}.md`);
        const mermaidDiagram = this.mermaidGenerator.generateMermaidDiagram(messages);
        const thinkingBlocks = [];
        const insights = [];
        const readFiles = [];
        const writeFiles = [];
        const bashCommands = [];
        messages.forEach(message => {
            if (message.structuredContent) {
                if (message.structuredContent.thinking) {
                    message.structuredContent.thinking.forEach(think => {
                        thinkingBlocks.push(think.content);
                    });
                }
                if (message.structuredContent.insights) {
                    message.structuredContent.insights.forEach(insight => {
                        insights.push(insight.content);
                    });
                }
                if (message.structuredContent.fileActions) {
                    message.structuredContent.fileActions.forEach(action => {
                        if (action.action === 'Read') {
                            readFiles.push({ filePath: action.filePath, lineCount: action.lineCount });
                        }
                        else if (['Write', 'Wrote', 'Edit', 'MultiEdit'].includes(action.action)) {
                            writeFiles.push({ filePath: action.filePath, lineCount: action.lineCount });
                        }
                    });
                }
                if (message.structuredContent.bashCommands) {
                    message.structuredContent.bashCommands.forEach(cmd => {
                        bashCommands.push({
                            command: cmd.command,
                            description: cmd.description,
                            isSidechain: cmd.isSidechain
                        });
                    });
                }
            }
        });
        const truncateForPreview = (text, firstZ = 25, lastZ = 25) => {
            if (text.length <= firstZ + lastZ + 20) {
                return text;
            }
            const skipped = text.length - firstZ - lastZ;
            return `${text.substring(0, firstZ)}...{skipped ${skipped}}...${text.substring(text.length - lastZ)}`;
        };
        let markdownContent = `# Sequence Diagram\n\n\`\`\`mermaid\n${mermaidDiagram}\n\`\`\`\n\n`;
        if (thinkingBlocks.length > 0 || insights.length > 0) {
            markdownContent += `# Thinking and Insights\n\n`;
            let counter = 1;
            thinkingBlocks.forEach(thinking => {
                const preview = truncateForPreview(thinking, 25, 25);
                markdownContent += `## ${counter} ${preview}\n\`\`\`markdown\n${thinking}\n\`\`\`\n\n`;
                counter++;
            });
            insights.forEach(insight => {
                const preview = truncateForPreview(insight, 25, 25);
                markdownContent += `## ${counter} ${preview}\n\`\`\`markdown\n${insight}\n\`\`\`\n\n`;
                counter++;
            });
        }
        if (readFiles.length > 0 || writeFiles.length > 0) {
            markdownContent += `# Files\n\n`;
            if (readFiles.length > 0) {
                markdownContent += `## READ\n`;
                readFiles.forEach((file, index) => {
                    const lineInfo = file.lineCount ? `${file.lineCount} lines - ` : '';
                    markdownContent += `${index + 1}. ${lineInfo}${file.filePath}\n`;
                });
                markdownContent += `\n`;
            }
            if (writeFiles.length > 0) {
                markdownContent += `## WRITE\n`;
                writeFiles.forEach((file, index) => {
                    const lineInfo = file.lineCount ? `${file.lineCount} lines - ` : '';
                    markdownContent += `${index + 1}. ${lineInfo}${file.filePath}\n`;
                });
                markdownContent += `\n`;
            }
        }
        if (bashCommands.length > 0) {
            markdownContent += `# List of Commands\n\n\`\`\`bash\n`;
            bashCommands.forEach(cmd => {
                const sidechainInfo = cmd.isSidechain !== undefined ? `# {isSidechain ${cmd.isSidechain}}` : '';
                const description = cmd.description ? `: ${cmd.description}` : '';
                if (sidechainInfo || description) {
                    markdownContent += `${sidechainInfo}${description}\n`;
                }
                const firstCommandZ = 300;
                const commandToWrite = cmd.command.length > firstCommandZ
                    ? cmd.command.substring(0, firstCommandZ) + '...'
                    : cmd.command;
                markdownContent += `${commandToWrite}\n\n`;
            });
            markdownContent += `\`\`\`\n`;
        }
        const overviewPath = path.join(outputDir, filename);
        if (!this.shouldWriteFile(overviewPath, sourceFile)) return;
        fs.writeFileSync(overviewPath, markdownContent);
        if (sourceFile) this.copyFileTimestamps(overviewPath, sourceFile);
    }
    getTimestamp() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}${month}${day}-${hours}${minutes}${seconds}`;
    }
    generateTitle(messages, exportMode) {
        let sourceContent = messages[0].content;
        if (exportMode === ExportMode.FULL_CONVERSATION) {
            const firstUserMessage = messages.find((m) => m.role === MessageRole.USER);
            if (firstUserMessage) {
                sourceContent = firstUserMessage.content;
            }
        }
        const title = sourceContent
            .split('\n')[0]
            .replace(/^(drop it\.?|real|actually|honestly)[\s,.]*/i, '')
            .trim()
            .split(/[\s/]+/)
            .slice(0, 5)
            .join('-')
            .replace(/[^a-zA-Z0-9-]/g, '')
            .toLowerCase();
        return title.slice(0, 50) || 'untitled';
    }
    sanitizeFilename(filename) {
        return filename
            .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
            .replace(/--+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    formatMarkdown(sessionId, messages, stats, title) {
        const firstTimestamp = messages[0].timestamp;
        const lastTimestamp = messages[messages.length - 1].timestamp;
        let md = `# Claude Session Export : ${title}\n\n`;
        md += `## Session Information\n\n`;
        md += `- **Session Name**: \`${title}\`\n`;
        md += `- **Session ID**: \`${sessionId}\`\n`;
        md += `- **Export Mode**: ${this.getExportModeLabel()}\n`;
        if (this.options.exportMode === ExportMode.FULL_CONVERSATION) {
            md += `- **Total Messages**: ${messages.length} (${stats.userMessages} user, ${stats.assistantMessages} assistant)\n`;
        }
        else if (this.options.exportMode === ExportMode.PROMPTS_ONLY) {
            md += `- **Total Prompts**: ${messages.length}\n`;
        }
        else if (this.options.exportMode === ExportMode.OUTPUTS_ONLY) {
            md += `- **Total Outputs**: ${messages.length}\n`;
        }
        md += `- **First Message**: ${new Date(firstTimestamp).toLocaleString()}\n`;
        md += `- **Last Message**: ${new Date(lastTimestamp).toLocaleString()}\n`;
        md += `- **Project Path**: \`${this.projectPath}\`\n\n`;
        md += `---\n\n`;
        if (this.options.exportMode === ExportMode.FULL_CONVERSATION) {
            md += `## Conversation\n\n`;
            messages.forEach((message, i) => {
                md += this.formatConversationMessage(message);
                if (i < messages.length - 1) {
                    md += '---\n\n';
                }
            });
        }
        else {
            const titlePrefix = this.options.exportMode === ExportMode.OUTPUTS_ONLY
                ? 'Output'
                : 'Prompt';
            messages.forEach((message, i) => {
                md += `## ${titlePrefix} ${i + 1}\n\n`;
                md += `> ${new Date(message.timestamp).toLocaleString()}\n\n`;
                if (this.options.extractStructured && message.structuredContent) {
                    const formatted = this.structuredParser.formatStructuredContent(message.structuredContent, 'markdown');
                    if (formatted) {
                        md += formatted + '\n';
                    }
                }
                md += '```\n';
                md += message.content;
                md += '\n```\n\n';
                if (i < messages.length - 1) {
                    md += '---\n\n';
                }
            });
        }
        return md;
    }
    formatStructuredContentTXT(structured) {
        let output = '';
        if (structured.thinking && structured.thinking.length > 0) {
            output += '[THINKING]\n';
            for (const thought of structured.thinking) {
                output += thought.content + '\n';
                if (thought.signature) {
                    output += `Signature: ${thought.signature.substring(0, 16)}...\n`;
                }
            }
            output += '\n';
        }
        if (structured.insights && structured.insights.length > 0) {
            output += '[INSIGHTS]\n';
            for (const insight of structured.insights) {
                output += `* ${insight.content}\n`;
            }
            output += '\n';
        }
        if (structured.tasks && structured.tasks.length > 0) {
            output += '[TASKS]\n';
            for (const task of structured.tasks) {
                output += `Task: ${task.title}\n`;
                if (task.subagentType) {
                    output += `  Agent: ${task.subagentType}\n`;
                }
                if (task.description) {
                    output += `  Description: ${task.description.substring(0, 200)}${task.description.length > 200 ? '...' : ''}\n`;
                }
            }
            output += '\n';
        }
        if (structured.fileActions && structured.fileActions.length > 0) {
            output += '[FILE ACTIONS]\n';
            for (const action of structured.fileActions) {
                const fileName = action.filePath.split('/').pop() || action.filePath;
                output += `${action.action}: ${fileName}`;
                if (action.lineCount) {
                    output += ` (${action.lineCount} lines)`;
                }
                output += '\n';
            }
            output += '\n';
        }
        if (structured.agentResponses && structured.agentResponses.length > 0) {
            output += '[AGENT RESPONSES]\n';
            for (const response of structured.agentResponses) {
                output += `Status: ${response.status}\n`;
                if (response.output) {
                    output += `  Output: ${response.output}\n`;
                }
                if (response.stats) {
                    output += `  Stats: ${response.stats.toolUseCount} tools, ${response.stats.tokens} tokens, ${response.stats.duration}s\n`;
                }
            }
            output += '\n';
        }
        return output;
    }
    formatConversationMessage(message) {
        const roleLabel = {
            [MessageRole.USER]: 'User',
            [MessageRole.ASSISTANT]: 'Assistant',
            [MessageRole.SYSTEM]: 'System',
        };
        let md = `### ${roleLabel[message.role] || message.role}\n`;
        md += `> ${new Date(message.timestamp).toLocaleString()}\n\n`;
        if (this.options.extractStructured && message.structuredContent) {
            const formatted = this.structuredParser.formatStructuredContent(message.structuredContent, 'markdown');
            if (formatted) {
                md += formatted + '\n';
            }
        }
        if (message.content.includes('```') || message.isToolResult) {
            md += message.content + '\n\n';
        }
        else {
            md += message.content + '\n\n';
        }
        return md;
    }
    getExportModeLabel() {
        const labels = {
            [ExportMode.PROMPTS_ONLY]: 'User Prompts Only',
            [ExportMode.FULL_CONVERSATION]: 'Full Conversation',
            [ExportMode.OUTPUTS_ONLY]: 'Assistant Outputs Only',
        };
        return labels[this.options.exportMode] || 'Unknown';
    }
    getModeSuffix() {
        const suffixes = {
            [ExportMode.PROMPTS_ONLY]: '-prompts',
            [ExportMode.FULL_CONVERSATION]: '-full',
            [ExportMode.OUTPUTS_ONLY]: '-outputs',
        };
        return suffixes[this.options.exportMode] || '';
    }
    getModePrefix() {
        const prefixes = {
            [ExportMode.PROMPTS_ONLY]: 'prompts',
            [ExportMode.FULL_CONVERSATION]: 'full-output',
            [ExportMode.OUTPUTS_ONLY]: 'outputs',
        };
        return prefixes[this.options.exportMode] || '';
    }
    _exportInBothFormats(outputDir) {
        return this.export(outputDir);
    }
    aggregate(outputDir = './aggregated-prompts') {
        const absoluteOutputDir = path.resolve(outputDir);
        fs.mkdirSync(absoluteOutputDir, { recursive: true });
        console.log('Claude Session Aggregator\n');
        console.log(`Aggregating prompts from all projects...\n`);
        const dateRange = this.parsePeriod(this.options.period);
        if (dateRange) {
            console.log(`Filtering sessions from ${dateRange.start.toLocaleDateString()} to ${dateRange.end.toLocaleDateString()}\n`);
        }
        if (this.options.periodGroup) {
            this.validatePeriodGroup(this.options.period, this.options.periodGroup);
        }
        const useNestedStructure = process.env.AGGREGATE_NESTED === 'true' ||
            this.options.exportFormat === ExportFormat.BOTH;
        const processBothDirectories = process.env.AGGREGATE_BOTH === 'true';
        let allProjects = [];
        if (processBothDirectories) {
            const availableHomes = this._detectClaudeHomes();
            console.log(`Processing ${availableHomes.length} Claude directories...\n`);
            for (const home of availableHomes) {
                const projectsPath = path.join(home, 'projects');
                const desktopSessionsPath = path.join(home, 'claude_desktop_sessions');
                if (fs.existsSync(projectsPath)) {
                    const projects = this.findAllProjects(projectsPath);
                    allProjects = allProjects.concat(projects);
                }
                if (fs.existsSync(desktopSessionsPath)) {
                    const projects = this.findAllProjects(desktopSessionsPath);
                    allProjects = allProjects.concat(projects);
                }
            }
        }
        else {
            allProjects = this.findAllProjects(this.claudeHome);
        }
        if (allProjects.length === 0) {
            console.log('No projects found.');
            return { sessionsExported: 0, totalMessages: 0, projectsProcessed: 0 };
        }
        console.log(`Found ${allProjects.length} projects to aggregate.\n`);
        if (this.options.periodGroup) {
            return this.aggregateByPeriod(absoluteOutputDir, allProjects, dateRange, useNestedStructure);
        }
        if (useNestedStructure) {
            return this.aggregateNested(absoluteOutputDir, allProjects, dateRange);
        }
        const aggregatedData = new Map();
        let totalPromptsAggregated = 0;
        let totalSessionsProcessed = 0;
        allProjects.forEach((projectDir) => {
            const projectPath = this.decodeProjectPath(path.basename(projectDir));
            const sessions = this.getSessionFiles(projectDir);
            if (sessions.length === 0)
                return;
            const projectData = {
                projectPath,
                projectName: path.basename(projectPath),
                sessions: [],
                totalPrompts: 0,
                sessionCount: sessions.length,
                firstPrompt: null,
                lastPrompt: null,
            };
            sessions.forEach((sessionFile) => {
                const sessionData = this.processSessionForAggregate(sessionFile);
                if (sessionData && sessionData.prompts.length > 0) {
                    projectData.sessions.push(sessionData);
                    projectData.totalPrompts += sessionData.prompts.length;
                    totalPromptsAggregated += sessionData.prompts.length;
                    totalSessionsProcessed++;
                    const firstDate = new Date(sessionData.prompts[0].timestamp);
                    const lastDate = new Date(sessionData.prompts[sessionData.prompts.length - 1].timestamp);
                    if (!projectData.firstPrompt || firstDate < projectData.firstPrompt) {
                        projectData.firstPrompt = firstDate;
                    }
                    if (!projectData.lastPrompt || lastDate > projectData.lastPrompt) {
                        projectData.lastPrompt = lastDate;
                    }
                }
            });
            if (projectData.totalPrompts > 0) {
                projectData.sessions.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                aggregatedData.set(projectPath, projectData);
            }
        });
        if (aggregatedData.size === 0) {
            console.log('No prompts found to aggregate.');
            return { sessionsExported: 0, totalMessages: 0, projectsProcessed: 0 };
        }
        const timestamp = this.getTimestamp();
        if (this.options.exportFormat === ExportFormat.JSON) {
            this.exportAggregatedJSON(absoluteOutputDir, aggregatedData, timestamp);
        }
        else if (this.options.exportFormat === ExportFormat.TXT) {
            this.exportAggregatedTXT(absoluteOutputDir, aggregatedData, timestamp);
        }
        else {
            this.exportAggregatedMarkdown(absoluteOutputDir, aggregatedData, timestamp);
        }
        console.log(`\nAggregated ${aggregatedData.size} projects (${totalPromptsAggregated} total prompts from ${totalSessionsProcessed} sessions) to ${absoluteOutputDir}/`);
        return {
            sessionsExported: totalSessionsProcessed,
            totalMessages: totalPromptsAggregated,
            totalPrompts: totalPromptsAggregated,
            projectsProcessed: aggregatedData.size,
        };
    }
    findAllProjects(claudeProjectsPath) {
        const projects = [];
        try {
            const entries = fs.readdirSync(claudeProjectsPath);
            for (const entry of entries) {
                const fullPath = path.join(claudeProjectsPath, entry);
                if (fs.statSync(fullPath).isDirectory()) {
                    projects.push(fullPath);
                }
            }
        }
        catch (error) {
            this.log(`Error reading projects directory: ${error.message}`);
        }
        return projects;
    }
    getSessionFiles(projectDir) {
        const sessions = [];
        try {
            const entries = fs.readdirSync(projectDir);
            for (const entry of entries) {
                if (entry.endsWith('.jsonl')) {
                    sessions.push(path.join(projectDir, entry));
                }
            }
        }
        catch (error) {
            this.log(`Error reading session files: ${error.message}`);
        }
        return sessions;
    }
    decodeProjectPath(encodedPath) {
        return encodedPath.replace(/^-/, '/').replace(/-/g, '/').replace(/_/g, '_');
    }
    processSessionForAggregate(sessionFile) {
        const sessionId = path.basename(sessionFile, '.jsonl');
        const prompts = [];
        try {
            const content = fs.readFileSync(sessionFile, 'utf8');
            const lines = content.split('\n').filter((line) => line.trim());
            lines.forEach((line, index) => {
                try {
                    const data = JSON.parse(line);
                    if (data.message && data.message.role === 'user') {
                        const content = this.extractTextContent(data.message.content);
                        if (content && !this.isSystemGenerated(content)) {
                            prompts.push({
                                index: prompts.length,
                                timestamp: data.timestamp || new Date().toISOString(),
                                content: content,
                            });
                        }
                    }
                }
                catch (e) {
                }
            });
            if (prompts.length > 0) {
                return {
                    sessionId,
                    timestamp: prompts[0].timestamp,
                    prompts,
                };
            }
        }
        catch (error) {
            this.log(`Error processing session ${sessionId}: ${error.message}`);
        }
        return null;
    }
    extractTextContent(content) {
        if (typeof content === 'string')
            return content;
        if (Array.isArray(content)) {
            return content
                .filter((part) => part.type === 'text')
                .map((part) => part.text)
                .join('\n\n');
        }
        if (content && typeof content === 'object' && content.text) {
            return content.text;
        }
        return '';
    }
    exportAggregatedMarkdown(outputDir, aggregatedData, timestamp) {
        aggregatedData.forEach((projectData, projectPath) => {
            const filename = `aggregated-${timestamp}-${this.sanitizeFilename(projectData.projectName)}.md`;
            let content = `# Aggregated Prompts for ${projectData.projectName}\n\n`;
            content += `**Project**: \`${projectPath}\`\n`;
            content += `**Sessions**: ${projectData.sessionCount}\n`;
            content += `**Total Prompts**: ${projectData.totalPrompts}\n`;
            content += `**Date Range**: ${projectData.firstPrompt?.toLocaleDateString()} to ${projectData.lastPrompt?.toLocaleDateString()}\n\n`;
            projectData.sessions.forEach((session) => {
                content += `## Session: ${session.sessionId} (${new Date(session.timestamp).toLocaleDateString()})\n\n`;
                session.prompts.forEach((prompt, index) => {
                    content += `### Prompt ${index + 1} - ${new Date(prompt.timestamp).toLocaleString()}\n\n`;
                    content += '```\n';
                    content += prompt.content;
                    content += '\n```\n\n';
                    if (index < session.prompts.length - 1) {
                        content += '---\n\n';
                    }
                });
                content += '\n---\n\n';
            });
            fs.writeFileSync(path.join(outputDir, filename), content);
            console.log(`✓ ${projectData.projectName}: ${projectData.totalPrompts} prompts from ${projectData.sessionCount} sessions`);
        });
    }
    exportAggregatedJSON(outputDir, aggregatedData, timestamp) {
        const allData = {
            aggregationType: 'project',
            aggregatedAt: new Date().toISOString(),
            projects: Array.from(aggregatedData.values()),
        };
        const filename = `aggregated-${timestamp}.json`;
        fs.writeFileSync(path.join(outputDir, filename), JSON.stringify(allData, null, 2));
        aggregatedData.forEach((projectData) => {
            console.log(`✓ ${projectData.projectName}: ${projectData.totalPrompts} prompts from ${projectData.sessionCount} sessions`);
        });
    }
    exportAggregatedTXT(outputDir, aggregatedData, timestamp) {
        aggregatedData.forEach((projectData, projectPath) => {
            const filename = `aggregated-${timestamp}-${this.sanitizeFilename(projectData.projectName)}.txt`;
            let content = 'AGGREGATED PROMPTS\n';
            content += '==================\n\n';
            content += `Project: ${projectPath}\n`;
            content += `Sessions: ${projectData.sessionCount}\n`;
            content += `Total Prompts: ${projectData.totalPrompts}\n`;
            content += `Date Range: ${projectData.firstPrompt?.toLocaleDateString()} to ${projectData.lastPrompt?.toLocaleDateString()}\n\n`;
            projectData.sessions.forEach((session) => {
                content += '='.repeat(80) + '\n';
                content += `SESSION: ${session.sessionId} (${new Date(session.timestamp).toLocaleDateString()})\n`;
                content += '='.repeat(80) + '\n\n';
                session.prompts.forEach((prompt) => {
                    content += `[${new Date(prompt.timestamp).toLocaleString()}]\n`;
                    content += '-'.repeat(50) + '\n';
                    content += prompt.content + '\n\n';
                });
                content += '\n';
            });
            fs.writeFileSync(path.join(outputDir, filename), content);
            console.log(`✓ ${projectData.projectName}: ${projectData.totalPrompts} prompts from ${projectData.sessionCount} sessions`);
        });
    }
    aggregateNested(outputDir, allProjects, dateRange) {
        let totalMessagesExported = 0;
        let totalSessionsProcessed = 0;
        let projectsProcessed = 0;
        const globalCommands = [];
        allProjects.forEach((projectDir) => {
            const projectPath = this.decodeProjectPath(path.basename(projectDir));
            const projectName = this.sanitizeFilename(path.basename(projectPath));
            const projectTimestamp = this.getTimestamp();
            const projectOutputDir = path.join(outputDir, `aggregated-${projectTimestamp}-${projectName}`);
            const sessions = this.getSessionFiles(projectDir);
            if (sessions.length === 0)
                return;
            let projectMessageCount = 0;
            let projectSessionCount = 0;
            const projectCommands = [];
            sessions.forEach((sessionFile) => {
                if (!this.isSessionInDateRange(sessionFile, dateRange))
                    return;
                const sessionId = path.basename(sessionFile, '.jsonl');
                const fullSessionData = this.processFullSessionForAggregate(sessionFile);
                if (!fullSessionData)
                    return;
                const sessionCommands = this.extractBashCommandsFromSession(fullSessionData.messages);
                sessionCommands.forEach(cmd => {
                    projectCommands.push({ ...cmd, sessionId });
                    globalCommands.push({ ...cmd, projectName, sessionId });
                });
                const sessionTimestamp = this.extractSessionTimestamp(fullSessionData);
                const sessionTitle = this.generateSessionTitle(fullSessionData);
                const sessionFolderName = `${sessionTimestamp}-${sessionTitle}`;
                const sessionOutputDir = path.join(projectOutputDir, sessionFolderName);
                fs.mkdirSync(sessionOutputDir, { recursive: true });
                const useMarkdownForAll = this.options.exportFormat === ExportFormat.MARKDOWN;
                const defaultTextFormat = useMarkdownForAll ? 'md' : 'txt';
                const prompts = fullSessionData.messages.filter((m) => m.role === 'user');
                const outputs = fullSessionData.messages.filter((m) => m.role === 'assistant');
                const fileTimestamp = this.getTimestamp();
                if (prompts.length > 0) {
                    const promptsFilename = `prompts-${fileTimestamp}-${sessionTitle}-${sessionId}.md`;
                    const promptsContent = this.formatMessagesAsMarkdown(prompts, 'prompts', sessionId);
                    fs.writeFileSync(path.join(sessionOutputDir, promptsFilename), promptsContent);
                }
                if (outputs.length > 0) {
                    const outputsFilename = `outputs-${fileTimestamp}-${sessionTitle}-${sessionId}.${defaultTextFormat}`;
                    const outputsContent = useMarkdownForAll
                        ? this.formatMessagesAsMarkdown(outputs, 'outputs', sessionId)
                        : this.formatMessagesAsText(outputs, 'outputs', sessionId);
                    fs.writeFileSync(path.join(sessionOutputDir, outputsFilename), outputsContent);
                }
                const fullFilename = `full-${fileTimestamp}-${sessionTitle}-${sessionId}.${defaultTextFormat}`;
                const fullContent = useMarkdownForAll
                    ? this.formatMessagesAsMarkdown(fullSessionData.messages, 'full', sessionId)
                    : this.formatMessagesAsText(fullSessionData.messages, 'full', sessionId);
                fs.writeFileSync(path.join(sessionOutputDir, fullFilename), fullContent);
                const jsonFilename = `full-${fileTimestamp}-${sessionTitle}-${sessionId}.json`;
                const jsonContent = {
                    sessionId,
                    projectName,
                    exportTimestamp: new Date().toISOString(),
                    messageCount: fullSessionData.messages.length,
                    messages: fullSessionData.messages,
                };
                fs.writeFileSync(path.join(sessionOutputDir, jsonFilename), JSON.stringify(jsonContent, null, 2));
                if (this.options.generateMermaid) {
                    this.exportSessionOverview(sessionOutputDir, sessionId, fullSessionData.messages, {
                        userMessages: prompts.length,
                        assistantMessages: outputs.length,
                        systemMessages: 0,
                    }, sessionTitle, fileTimestamp);
                }
                projectMessageCount += fullSessionData.messages.length;
                projectSessionCount++;
                totalSessionsProcessed++;
            });
            if (projectMessageCount > 0) {
                if (projectCommands.length > 0) {
                    this.createProjectCommandsFile(projectOutputDir, projectCommands, projectTimestamp, projectName);
                }
                console.log(`✓ ${projectName}: ${projectMessageCount} messages from ${projectSessionCount} sessions`);
                projectsProcessed++;
                totalMessagesExported += projectMessageCount;
            }
        });
        if (globalCommands.length > 0) {
            const globalTimestamp = this.getTimestamp();
            this.createGlobalCommandsFile(outputDir, globalCommands, globalTimestamp);
        }
        console.log(`\nAggregated ${projectsProcessed} projects (${totalMessagesExported} total messages from ${totalSessionsProcessed} sessions) to ${outputDir}/`);
        return {
            sessionsExported: totalSessionsProcessed,
            totalMessages: totalMessagesExported,
            totalPrompts: totalMessagesExported,
        };
    }
    processFullSessionForAggregate(sessionFile) {
        const sessionId = path.basename(sessionFile, '.jsonl');
        const messages = [];
        try {
            const content = fs.readFileSync(sessionFile, 'utf8');
            const lines = content.split('\n').filter((line) => line.trim());
            lines.forEach((line) => {
                try {
                    const data = JSON.parse(line);
                    if (data.message && data.message.role) {
                        const textContent = this.extractTextContent(data.message.content);
                        let structuredContent = undefined;
                        if (data.message.role === 'assistant') {
                            structuredContent = this.structuredParser.parseMessageContent(data.message.content);
                        }
                        const hasContent = (textContent && !this.isSystemGenerated(textContent)) ||
                            (structuredContent && Object.keys(structuredContent).length > 0);
                        if (hasContent) {
                            const message = {
                                role: data.message.role,
                                content: textContent || '',
                                timestamp: data.timestamp || new Date().toISOString(),
                            };
                            if (structuredContent && Object.keys(structuredContent).length > 0) {
                                message.structuredContent = structuredContent;
                            }
                            messages.push(message);
                        }
                    }
                }
                catch (e) {
                }
            });
            if (messages.length > 0) {
                return {
                    sessionId,
                    messages,
                };
            }
        }
        catch (error) {
            this.log(`Error processing session ${sessionId}: ${error.message}`);
        }
        return null;
    }
    extractSessionTimestamp(sessionData) {
        if (sessionData.messages && sessionData.messages.length > 0) {
            const firstTimestamp = sessionData.messages[0].timestamp;
            const date = new Date(firstTimestamp);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}${month}${day}-${hours}${minutes}`;
        }
        return this.getTimestamp();
    }
    generateSessionTitle(sessionData) {
        const firstUserMessage = sessionData.messages.find((m) => m.role === 'user');
        if (firstUserMessage) {
            return this.generateTitleFromContent(firstUserMessage.content);
        }
        return 'session';
    }
    formatMessagesAsMarkdown(messages, type, sessionId) {
        let content = `# ${type.charAt(0).toUpperCase() + type.slice(1)} Export\n\n`;
        content += `**Session ID**: ${sessionId}\n`;
        content += `**Total Messages**: ${messages.length}\n\n`;
        content += `---\n\n`;
        messages.forEach((msg, index) => {
            const roleLabel = msg.role.charAt(0).toUpperCase() + msg.role.slice(1);
            content += `## ${roleLabel} ${index + 1}\n\n`;
            content += `> ${new Date(msg.timestamp).toLocaleString()}\n\n`;
            content += '```\n';
            content += msg.content;
            content += '\n```\n\n';
            if (index < messages.length - 1) {
                content += '---\n\n';
            }
        });
        return content;
    }
    formatMessagesAsText(messages, type, sessionId) {
        let content = `${type.toUpperCase()} EXPORT\n`;
        content += '='.repeat(50) + '\n\n';
        content += `Session ID: ${sessionId}\n`;
        content += `Total Messages: ${messages.length}\n\n`;
        content += '='.repeat(50) + '\n\n';
        messages.forEach((msg, index) => {
            content += `[${msg.role.toUpperCase()}] - ${new Date(msg.timestamp).toLocaleString()}\n`;
            content += '-'.repeat(50) + '\n';
            if (this.options.extractStructured && msg.role === 'assistant' && msg.structuredContent) {
                const formatted = this.formatStructuredContentTXT(msg.structuredContent);
                if (formatted) {
                    content += formatted;
                }
            }
            content += msg.content + '\n\n';
        });
        return content;
    }
    generateTitleFromContent(content) {
        return (content
            .split('\n')[0]
            .replace(/^(drop it\.?|real|actually|honestly)[\s,.]*/i, '')
            .trim()
            .split(/[\s/]+/)
            .slice(0, 3)
            .join('-')
            .replace(/[^a-zA-Z0-9-]/g, '')
            .toLowerCase()
            .slice(0, 30) || 'prompt');
    }
    parsePeriod(period) {
        if (!period)
            return null;
        const match = period.match(/^(\d+)([dwmy])$/);
        if (!match) {
            throw new Error(`Invalid period format: ${period}. Use format like 7d, 2w, 3m, 1y`);
        }
        const [, amount, unit] = match;
        const num = parseInt(amount);
        const now = new Date();
        const start = new Date();
        switch (unit) {
            case 'd':
                start.setDate(now.getDate() - num);
                break;
            case 'w':
                start.setDate(now.getDate() - num * 7);
                break;
            case 'm':
                start.setMonth(now.getMonth() - num);
                break;
            case 'y':
                start.setFullYear(now.getFullYear() - num);
                break;
        }
        return { start, end: now };
    }
    validatePeriodGroup(period, periodGroup) {
        if (!period) {
            throw new Error('--periodGroup requires --period to be specified');
        }
        const validGroups = ['d', 'w', 'm', 'y'];
        if (!validGroups.includes(periodGroup)) {
            throw new Error(`Invalid periodGroup: ${periodGroup}. Use one of: ${validGroups.join(', ')}`);
        }
        const match = period.match(/^(\d+)([dwmy])$/);
        if (!match)
            return;
        const [, amount, unit] = match;
        const num = parseInt(amount);
        if (periodGroup === 'w' && unit === 'd' && num < 7) {
            throw new Error('Cannot group by weeks when period is less than 1 week');
        }
        if (periodGroup === 'm' &&
            ((unit === 'd' && num < 30) || (unit === 'w' && num < 4))) {
            throw new Error('Cannot group by months when period is less than 1 month');
        }
        if (periodGroup === 'y' &&
            ((unit === 'd' && num < 365) ||
                (unit === 'w' && num < 52) ||
                (unit === 'm' && num < 12))) {
            throw new Error('Cannot group by years when period is less than 1 year');
        }
    }
    getGroupKey(date, periodGroup) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        switch (periodGroup) {
            case 'd':
                return `${year}${month}${day}-Dd`;
            case 'w':
                const weekNum = this.getWeekNumber(date);
                return `${year}-W${String(weekNum).padStart(2, '0')}`;
            case 'm':
                return `${year}-${month}M`;
            case 'y':
                return `${year}Y`;
            default:
                return `${year}${month}${day}`;
        }
    }
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    }
    isSessionInDateRange(sessionFile, dateRange) {
        if (!dateRange)
            return true;
        try {
            const content = fs.readFileSync(sessionFile, 'utf8');
            const lines = content.split('\n').filter((line) => line.trim());
            for (const line of lines) {
                try {
                    const data = JSON.parse(line);
                    if (data.timestamp) {
                        const sessionDate = new Date(data.timestamp);
                        return (sessionDate >= dateRange.start && sessionDate <= dateRange.end);
                    }
                }
                catch (e) {
                    continue;
                }
            }
        }
        catch (error) {
            this.log(`Error checking session date: ${error.message}`);
        }
        return false;
    }
    aggregateByPeriod(outputDir, allProjects, dateRange, useNestedStructure) {
        const sessionsByGroup = new Map();
        let totalMessagesExported = 0;
        let totalSessionsProcessed = 0;
        allProjects.forEach((projectDir) => {
            const sessions = this.getSessionFiles(projectDir);
            sessions.forEach((sessionFile) => {
                if (!this.isSessionInDateRange(sessionFile, dateRange))
                    return;
                const sessionData = this.processFullSessionForAggregate(sessionFile);
                if (!sessionData || sessionData.messages.length === 0)
                    return;
                const firstMessageDate = new Date(sessionData.messages[0].timestamp);
                const groupKey = this.getGroupKey(firstMessageDate, this.options.periodGroup);
                if (!sessionsByGroup.has(groupKey)) {
                    sessionsByGroup.set(groupKey, []);
                }
                sessionsByGroup.get(groupKey).push({
                    sessionFile,
                    sessionData,
                    projectPath: this.decodeProjectPath(path.basename(projectDir)),
                    projectName: this.sanitizeFilename(path.basename(this.decodeProjectPath(path.basename(projectDir)))),
                });
            });
        });
        sessionsByGroup.forEach((sessions, groupKey) => {
            if (useNestedStructure) {
                const groupOutputDir = path.join(outputDir, groupKey);
                sessions.forEach(({ sessionData, projectName }) => {
                    const sessionId = sessionData.sessionId;
                    const sessionTimestamp = this.extractSessionTimestamp(sessionData);
                    const sessionTitle = this.generateSessionTitle(sessionData);
                    const sessionFolderName = `${sessionTimestamp}-${sessionTitle}-${projectName}`;
                    const sessionOutputDir = path.join(groupOutputDir, sessionFolderName);
                    fs.mkdirSync(sessionOutputDir, { recursive: true });
                    this.exportSessionFiles(sessionOutputDir, sessionData, sessionId, projectName);
                    totalMessagesExported += sessionData.messages.length;
                    totalSessionsProcessed++;
                });
            }
            else {
                const timestamp = this.getTimestamp();
                const groupData = {
                    groupKey,
                    sessions: sessions.map((s) => ({
                        ...s.sessionData,
                        projectName: s.projectName,
                    })),
                    totalMessages: sessions.reduce((sum, s) => sum + s.sessionData.messages.length, 0),
                    sessionCount: sessions.length,
                };
                if (this.options.exportFormat === ExportFormat.JSON) {
                    this.exportGroupJSON(outputDir, groupData, timestamp);
                }
                else if (this.options.exportFormat === ExportFormat.TXT) {
                    this.exportGroupTXT(outputDir, groupData, timestamp);
                }
                else {
                    this.exportGroupMarkdown(outputDir, groupData, timestamp);
                }
                totalMessagesExported += groupData.totalMessages;
                totalSessionsProcessed += groupData.sessionCount;
            }
            console.log(`✓ ${groupKey}: ${sessions.length} sessions`);
        });
        console.log(`\nAggregated ${totalSessionsProcessed} sessions (${totalMessagesExported} total messages) grouped by ${this.options.periodGroup}`);
        return {
            sessionsExported: totalSessionsProcessed,
            totalMessages: totalMessagesExported,
            totalPrompts: totalMessagesExported,
        };
    }
    exportSessionFiles(sessionOutputDir, sessionData, sessionId, projectName) {
        const useMarkdownForAll = this.options.exportFormat === ExportFormat.MARKDOWN;
        const defaultTextFormat = useMarkdownForAll ? 'md' : 'txt';
        const prompts = sessionData.messages.filter((m) => m.role === 'user');
        const outputs = sessionData.messages.filter((m) => m.role === 'assistant');
        const fileTimestamp = this.getTimestamp();
        const sessionTitle = this.generateSessionTitle(sessionData);
        if (prompts.length > 0) {
            const promptsFilename = `prompts-${fileTimestamp}-${sessionTitle}-${sessionId}.md`;
            const promptsContent = this.formatMessagesAsMarkdown(prompts, 'prompts', sessionId);
            fs.writeFileSync(path.join(sessionOutputDir, promptsFilename), promptsContent);
        }
        if (outputs.length > 0) {
            const outputsFilename = `outputs-${fileTimestamp}-${sessionTitle}-${sessionId}.${defaultTextFormat}`;
            const outputsContent = useMarkdownForAll
                ? this.formatMessagesAsMarkdown(outputs, 'outputs', sessionId)
                : this.formatMessagesAsText(outputs, 'outputs', sessionId);
            fs.writeFileSync(path.join(sessionOutputDir, outputsFilename), outputsContent);
        }
        const fullFilename = `full-${fileTimestamp}-${sessionTitle}-${sessionId}.${defaultTextFormat}`;
        const fullContent = useMarkdownForAll
            ? this.formatMessagesAsMarkdown(sessionData.messages, 'full', sessionId)
            : this.formatMessagesAsText(sessionData.messages, 'full', sessionId);
        fs.writeFileSync(path.join(sessionOutputDir, fullFilename), fullContent);
        const jsonFilename = `full-${fileTimestamp}-${sessionTitle}-${sessionId}.json`;
        const jsonContent = {
            sessionId,
            projectName,
            exportTimestamp: new Date().toISOString(),
            messageCount: sessionData.messages.length,
            messages: sessionData.messages,
        };
        fs.writeFileSync(path.join(sessionOutputDir, jsonFilename), JSON.stringify(jsonContent, null, 2));
    }
    exportGroupMarkdown(outputDir, groupData, timestamp) {
        const filename = `aggregated-${timestamp}-${groupData.groupKey}.md`;
        let content = `# Aggregated Sessions for ${groupData.groupKey}\n\n`;
        content += `**Total Sessions**: ${groupData.sessionCount}\n`;
        content += `**Total Messages**: ${groupData.totalMessages}\n\n`;
        groupData.sessions.forEach((session) => {
            content += `## ${session.projectName} - Session ${session.sessionId}\n\n`;
            const prompts = session.messages.filter((m) => m.role === 'user');
            content += `### Prompts (${prompts.length})\n\n`;
            prompts.forEach((prompt, index) => {
                content += `#### Prompt ${index + 1} - ${new Date(prompt.timestamp).toLocaleString()}\n\n`;
                content += '```\n';
                content += prompt.content;
                content += '\n```\n\n';
            });
            content += '\n---\n\n';
        });
        fs.writeFileSync(path.join(outputDir, filename), content);
    }
    exportGroupJSON(outputDir, groupData, timestamp) {
        const filename = `aggregated-${timestamp}-${groupData.groupKey}.json`;
        const jsonData = {
            groupKey: groupData.groupKey,
            aggregatedAt: new Date().toISOString(),
            totalSessions: groupData.sessionCount,
            totalMessages: groupData.totalMessages,
            sessions: groupData.sessions,
        };
        fs.writeFileSync(path.join(outputDir, filename), JSON.stringify(jsonData, null, 2));
    }
    exportGroupTXT(outputDir, groupData, timestamp) {
        const filename = `aggregated-${timestamp}-${groupData.groupKey}.txt`;
        let content = `AGGREGATED SESSIONS FOR ${groupData.groupKey}\n`;
        content += '='.repeat(50) + '\n\n';
        content += `Total Sessions: ${groupData.sessionCount}\n`;
        content += `Total Messages: ${groupData.totalMessages}\n\n`;
        groupData.sessions.forEach((session) => {
            content += '='.repeat(80) + '\n';
            content += `PROJECT: ${session.projectName}\n`;
            content += `SESSION: ${session.sessionId}\n`;
            content += '='.repeat(80) + '\n\n';
            const prompts = session.messages.filter((m) => m.role === 'user');
            prompts.forEach((prompt) => {
                content += `[${new Date(prompt.timestamp).toLocaleString()}]\n`;
                content += '-'.repeat(50) + '\n';
                content += prompt.content + '\n\n';
            });
            content += '\n';
        });
        fs.writeFileSync(path.join(outputDir, filename), content);
    }
    extractBashCommandsFromSession(messages) {
        const commands = [];
        messages.forEach(message => {
            if (message.structuredContent?.bashCommands) {
                message.structuredContent.bashCommands.forEach((cmd) => {
                    commands.push({
                        command: cmd.command,
                        description: cmd.description,
                        isSidechain: cmd.isSidechain
                    });
                });
            }
        });
        return commands;
    }
    createProjectCommandsFile(projectOutputDir, commands, timestamp, projectName) {
        const filename = `aggregated-commands-${timestamp}-${projectName}.md`;
        let content = `# Aggregated Commands - ${projectName}\n\n`;
        content += `**Total Commands**: ${commands.length}\n`;
        content += `**Generated**: ${new Date().toLocaleString()}\n\n`;
        content += `\`\`\`bash\n`;
        commands.forEach(cmd => {
            const sidechainInfo = cmd.isSidechain !== undefined ? `{isSidechain ${cmd.isSidechain}}` : '';
            const description = cmd.description ? `: ${cmd.description}` : '';
            if (sidechainInfo || description) {
                content += `# ${sidechainInfo}${description}\n`;
            }
            const commandToWrite = cmd.command.length > 300
                ? cmd.command.substring(0, 300) + '...'
                : cmd.command;
            content += `${commandToWrite}\n\n`;
        });
        content += `\`\`\`\n`;
        fs.writeFileSync(path.join(projectOutputDir, filename), content);
    }
    createGlobalCommandsFile(outputDir, commands, timestamp) {
        const filename = `aggregated-commands-${timestamp}.md`;
        let content = `# Global Aggregated Commands\n\n`;
        content += `**Total Commands**: ${commands.length}\n`;
        content += `**Generated**: ${new Date().toLocaleString()}\n\n`;
        content += `\`\`\`bash\n`;
        commands.forEach(cmd => {
            const sidechainInfo = cmd.isSidechain !== undefined ? `{isSidechain ${cmd.isSidechain}}` : '';
            const description = cmd.description ? `: ${cmd.description}` : '';
            const projectInfo = `[${cmd.projectName}:${cmd.sessionId}]`;
            if (sidechainInfo || description) {
                content += `# ${sidechainInfo}${description} ${projectInfo}\n`;
            }
            else {
                content += `# ${projectInfo}\n`;
            }
            const commandToWrite = cmd.command.length > 300
                ? cmd.command.substring(0, 300) + '...'
                : cmd.command;
            content += `${commandToWrite}\n\n`;
        });
        content += `\`\`\`\n`;
        fs.writeFileSync(path.join(outputDir, filename), content);
    }
    static getVersion() {
        return '1.0.0';
    }
    static get ExportMode() {
        return ExportMode;
    }
    static get ExportFormat() {
        return ExportFormat;
    }
}
exports.ClaudePromptExporterV1 = ClaudePromptExporterV1;
//# sourceMappingURL=claude-prompt-exporter-v1.js.map