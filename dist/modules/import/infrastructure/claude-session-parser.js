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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var ClaudeSessionParser_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaudeSessionParser = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
let ClaudeSessionParser = ClaudeSessionParser_1 = class ClaudeSessionParser {
    constructor() {
        this.logger = new common_1.Logger(ClaudeSessionParser_1.name);
    }
    async parse(projectPath) {
        const claudeHome = await this.resolveClaudeHome();
        const sessionDir = await this.findSessionDirectory(projectPath, claudeHome);
        if (!sessionDir) {
            return [];
        }
        const sessionFiles = await this.findSessionFiles(sessionDir);
        const sessions = [];
        for (const file of sessionFiles) {
            try {
                const session = await this.parseSessionFile(file, projectPath);
                if (session && session.messages.length > 0) {
                    sessions.push(session);
                }
            }
            catch (error) {
                this.logger.error(`Failed to parse session file ${file}`, error.stack);
            }
        }
        return sessions;
    }
    async resolveClaudeHome() {
        const homeDir = os.homedir();
        const candidates = [
            path.join(homeDir, '.claude'),
            path.join(homeDir, '.config', 'claude'),
        ];
        for (const candidate of candidates) {
            try {
                await fs.access(candidate);
                const desktopSessionsPath = path.join(candidate, 'claude_desktop_sessions');
                try {
                    await fs.access(desktopSessionsPath);
                    this.logger.debug(`Found claude_desktop_sessions at: ${candidate}`);
                }
                catch {
                    const projectsPath = path.join(candidate, 'projects');
                    await fs.access(projectsPath);
                    this.logger.debug(`Found legacy projects at: ${candidate}`);
                }
                return candidate;
            }
            catch {
            }
        }
        throw new Error('Claude home directory not found');
    }
    async findSessionDirectory(projectPath, claudeHome) {
        const desktopSessionsDir = path.join(claudeHome, 'claude_desktop_sessions');
        const legacyProjectsDir = path.join(claudeHome, 'projects');
        let baseDir;
        let isDesktopSessions = false;
        try {
            await fs.access(desktopSessionsDir);
            baseDir = desktopSessionsDir;
            isDesktopSessions = true;
        }
        catch {
            try {
                await fs.access(legacyProjectsDir);
                baseDir = legacyProjectsDir;
            }
            catch {
                return null;
            }
        }
        if (isDesktopSessions) {
            const projectName = path.basename(projectPath);
            const exactMatch = path.join(baseDir, projectName);
            try {
                await fs.access(exactMatch);
                return exactMatch;
            }
            catch {
            }
            const underscorePath = projectPath.replace(/\//g, '_');
            const underscoreMatch = path.join(baseDir, underscorePath);
            try {
                await fs.access(underscoreMatch);
                return underscoreMatch;
            }
            catch {
            }
        }
        const encodedPath = this.encodePath(projectPath);
        const sessionDir = path.join(baseDir, encodedPath);
        try {
            await fs.access(sessionDir);
            return sessionDir;
        }
        catch {
            const projectName = path.basename(projectPath);
            const dirs = await fs.readdir(baseDir);
            const candidates = dirs.filter((dir) => dir.includes(projectName));
            if (candidates.length > 0) {
                return path.join(baseDir, candidates[0]);
            }
            return null;
        }
    }
    encodePath(projectPath) {
        return projectPath.replace(/\//g, '-').replace(/_/g, '-');
    }
    async findSessionFiles(sessionDir) {
        const files = await fs.readdir(sessionDir);
        return files
            .filter((file) => file.endsWith('.jsonl'))
            .map((file) => path.join(sessionDir, file));
    }
    async parseSessionFile(filepath, projectPath) {
        const sessionId = path.basename(filepath, '.jsonl');
        const content = await fs.readFile(filepath, 'utf8');
        const lines = content.split('\n').filter((line) => line.trim());
        const messages = [];
        for (const line of lines) {
            try {
                const data = JSON.parse(line);
                if (data.message && data.message.role) {
                    const message = {
                        role: data.message.role,
                        content: this.extractContent(data.message.content),
                        timestamp: data.timestamp || new Date().toISOString(),
                        metadata: data.metadata,
                    };
                    messages.push(message);
                }
            }
            catch (error) {
                this.logger.debug(`Skipping invalid JSON line: ${error.message}`);
            }
        }
        if (messages.length === 0) {
            return null;
        }
        return {
            sessionId,
            projectPath,
            messages,
            createdAt: messages[0]?.timestamp,
            metadata: {
                filepath,
                messageCount: messages.length,
            },
        };
    }
    extractContent(content) {
        if (typeof content === 'string') {
            return content;
        }
        return JSON.stringify(content, null, 2);
    }
};
exports.ClaudeSessionParser = ClaudeSessionParser;
exports.ClaudeSessionParser = ClaudeSessionParser = ClaudeSessionParser_1 = __decorate([
    (0, common_1.Injectable)()
], ClaudeSessionParser);
//# sourceMappingURL=claude-session-parser.js.map