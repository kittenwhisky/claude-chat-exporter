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
exports.ClaudePromptExporter = void 0;
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const import_session_use_case_1 = require("../modules/import/application/import-session.use-case");
const export_session_use_case_1 = require("../modules/export/application/export-session.use-case");
const import_session_command_1 = require("../modules/import/application/commands/import-session.command");
const export_session_command_1 = require("../modules/export/application/commands/export-session.command");
const export_format_enum_1 = require("../modules/export/domain/export-format.enum");
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const fs = __importStar(require("fs"));
class ClaudePromptExporter {
    constructor(projectPath, options = {}) {
        if (!projectPath) {
            throw new Error('Project path is required');
        }
        this.projectPath = path.resolve(projectPath);
        this.options = {
            verbose: options.verbose || false,
            exportMode: options.exportMode || export_format_enum_1.ExportMode.PROMPTS_ONLY,
            exportFormat: options.exportFormat || export_format_enum_1.ExportFormat.MARKDOWN,
            interactive: options.interactive !== false,
            timeout: options.timeout || 10000,
            ...options,
        };
    }
    log(message) {
        if (this.options.verbose) {
            console.log(`[DEBUG] ${message}`);
        }
    }
    async init() {
        this.app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule, {
            logger: false,
        });
        this.importUseCase = this.app.get(import_session_use_case_1.ImportSessionUseCase);
        this.exportUseCase = this.app.get(export_session_use_case_1.ExportSessionUseCase);
    }
    async dispose() {
        if (this.app) {
            await this.app.close();
        }
    }
    async export() {
        await this.init();
        try {
            const importCommand = new import_session_command_1.ImportSessionCommand(this.projectPath, true, false, true);
            await this.importUseCase.execute(importCommand);
            const exportCommand = new export_session_command_1.ExportSessionCommand({
                projectPath: this.projectPath,
                outputPath: 'claude-prompts',
                format: this.options.exportFormat,
                mode: this.options.exportMode,
            });
            const result = await this.exportUseCase.execute(exportCommand);
            return {
                filesCreated: result.filesCreated,
                outputPath: 'claude-prompts',
                statistics: {
                    format: result.format,
                    mode: this.options.exportMode,
                },
            };
        }
        finally {
            await this.dispose();
        }
    }
    async extractMessages() {
        await this.init();
        try {
            const importCommand = new import_session_command_1.ImportSessionCommand(this.projectPath, true, false, true);
            const result = await this.importUseCase.execute(importCommand);
            return [
                {
                    sessionId: 'legacy',
                    messages: [],
                    stats: {
                        totalLines: 0,
                        userMessages: result.promptCount,
                        assistantMessages: 0,
                        systemMessages: 0,
                        skippedMessages: 0,
                    },
                    lastTimestamp: new Date().toISOString(),
                },
            ];
        }
        finally {
            await this.dispose();
        }
    }
    async extractPrompts() {
        const messages = await this.extractMessages();
        return messages.map((session) => ({
            ...session,
            prompts: session.messages,
        }));
    }
    getModePrefix(mode) {
        switch (mode) {
            case export_format_enum_1.ExportMode.PROMPTS_ONLY:
                return 'prompts-only';
            case export_format_enum_1.ExportMode.OUTPUTS_ONLY:
                return 'outputs-only';
            case export_format_enum_1.ExportMode.FULL_CONVERSATION:
                return 'full-output';
            default:
                return 'output';
        }
    }
    _resolveClaudeHome(options) {
        if (options.claudeHome) {
            return path.resolve(options.claudeHome);
        }
        if (process.env.CLAUDE_HOME) {
            return path.resolve(process.env.CLAUDE_HOME);
        }
        const homeDir = os.homedir();
        const candidates = [
            path.join(homeDir, '.claude'),
            path.join(homeDir, '.config', 'claude'),
        ];
        for (const candidate of candidates) {
            if (fs.existsSync(path.join(candidate, 'projects'))) {
                return candidate;
            }
        }
        throw new Error('No Claude home directory found');
    }
}
exports.ClaudePromptExporter = ClaudePromptExporter;
ClaudePromptExporter.ExportMode = export_format_enum_1.ExportMode;
ClaudePromptExporter.ExportFormat = export_format_enum_1.ExportFormat;
ClaudePromptExporter.MessageRole = {
    USER: 'user',
    ASSISTANT: 'assistant',
    SYSTEM: 'system',
};
//# sourceMappingURL=claude-prompt-exporter.js.map