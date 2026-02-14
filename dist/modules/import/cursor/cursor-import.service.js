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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CursorImportService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CursorImportService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const project_entity_1 = require("../../projects/infrastructure/entities/project.entity");
const conversation_entity_1 = require("./entities/conversation.entity");
const conversation_turn_entity_1 = require("./entities/conversation-turn.entity");
const providers_service_1 = require("../../providers/providers.service");
let CursorImportService = CursorImportService_1 = class CursorImportService {
    constructor(projectRepo, conversationRepo, turnRepo, providersService) {
        this.projectRepo = projectRepo;
        this.conversationRepo = conversationRepo;
        this.turnRepo = turnRepo;
        this.providersService = providersService;
        this.logger = new common_1.Logger(CursorImportService_1.name);
    }
    async importFromDirectory(projectPath) {
        const result = {
            projectsImported: 0,
            conversationsImported: 0,
            turnsImported: 0,
            errors: [],
        };
        try {
            const specStoryPath = path.join(projectPath, '.specstory', 'history');
            try {
                await fs.access(specStoryPath);
            }
            catch {
                result.errors.push(`No .specstory/history directory found at ${projectPath}`);
                return result;
            }
            const cursorProvider = await this.providersService.getProvider('cursor');
            let project = await this.projectRepo.findOne({
                where: { path: projectPath, providerId: cursorProvider.id },
            });
            if (!project) {
                project = await this.projectRepo.save({
                    path: projectPath,
                    name: path.basename(projectPath),
                    encodedPath: this.encodePath(projectPath),
                    providerId: cursorProvider.id,
                    projectType: 'cursor',
                    metadata: { importedAt: new Date() },
                });
                result.projectsImported++;
            }
            const files = await fs.readdir(specStoryPath);
            const mdFiles = files.filter((f) => f.endsWith('.md'));
            for (const file of mdFiles) {
                try {
                    await this.importConversation(path.join(specStoryPath, file), project, result);
                }
                catch (error) {
                    result.errors.push(`Failed to import ${file}: ${error.message}`);
                }
            }
            const summariesPath = path.join(specStoryPath, 'summaries');
            try {
                await fs.access(summariesPath);
                const summaryFiles = await fs.readdir(summariesPath);
                for (const file of summaryFiles.filter((f) => f.endsWith('.md'))) {
                    await this.importConversation(path.join(summariesPath, file), project, result, true);
                }
            }
            catch {
            }
        }
        catch (error) {
            result.errors.push(`Fatal error: ${error.message}`);
        }
        return result;
    }
    async importConversation(filePath, project, result, isSummary = false) {
        const content = await fs.readFile(filePath, 'utf-8');
        const filename = path.basename(filePath);
        const match = filename.match(/^(\d{4}-\d{2}-\d{2})_(\d{2}-\d{2})-(.+)\.md$/);
        let conversationDate = new Date();
        let title = filename.replace('.md', '');
        if (match) {
            const [, date, time, titlePart] = match;
            conversationDate = new Date(`${date}T${time.replace('-', ':')}:00`);
            title = titlePart.replace(/-/g, ' ');
        }
        const titleMatch = content.match(/^#\s+(.+?)(?:\s+\(|$)/m);
        if (titleMatch) {
            title = titleMatch[1];
        }
        let conversation = await this.conversationRepo.findOne({
            where: { filename, projectId: project.id },
        });
        if (!conversation) {
            conversation = await this.conversationRepo.save({
                projectId: project.id,
                filename,
                title,
                conversationDate,
                isSummary,
                metadata: {
                    originalPath: filePath,
                    importedAt: new Date(),
                },
            });
            result.conversationsImported++;
        }
        const turns = this.parseConversationTurns(content);
        await this.turnRepo.delete({ conversationId: conversation.id });
        for (let i = 0; i < turns.length; i++) {
            await this.turnRepo.save({
                conversationId: conversation.id,
                turnNumber: i + 1,
                role: turns[i].role,
                content: turns[i].content,
                metadata: turns[i].metadata || {},
            });
            result.turnsImported++;
        }
    }
    parseConversationTurns(content) {
        const turns = [];
        const conversationStart = content.indexOf('_**User**_');
        if (conversationStart === -1) {
            return turns;
        }
        const conversationContent = content.substring(conversationStart);
        const parts = conversationContent.split(/\n---\n/);
        for (const part of parts) {
            const trimmed = part.trim();
            if (!trimmed)
                continue;
            if (trimmed.startsWith('_**User**_')) {
                const content = trimmed.replace(/^_\*\*User\*\*_\n+/, '').trim();
                turns.push({ role: 'user', content });
            }
            else if (trimmed.startsWith('_**Assistant**_')) {
                const content = trimmed.replace(/^_\*\*Assistant\*\*_\n+/, '').trim();
                turns.push({ role: 'assistant', content });
            }
            else if (trimmed.includes('Previous Conversation Compacted')) {
                turns.push({
                    role: 'system',
                    content: trimmed,
                    metadata: { type: 'summary' },
                });
            }
        }
        return turns;
    }
    async importAllCursorProjects(basePath) {
        const aggregatedResult = {
            projectsImported: 0,
            conversationsImported: 0,
            turnsImported: 0,
            errors: [],
        };
        if (basePath) {
            const result = await this.importFromDirectory(basePath);
            return result;
        }
        const homeDir = process.env.HOME || process.env.USERPROFILE || '/Users/user';
        const searchPaths = [
            path.join(homeDir, 'Documents'),
            path.join(homeDir, 'Projects'),
            path.join(homeDir, 'Code'),
            path.join(homeDir, '__Repositories'),
        ];
        for (const searchPath of searchPaths) {
            try {
                await this.scanForSpecStoryProjects(searchPath, aggregatedResult);
            }
            catch (error) {
                this.logger.warn(`Could not scan ${searchPath}: ${error.message}`);
            }
        }
        return aggregatedResult;
    }
    async scanForSpecStoryProjects(dirPath, result, depth = 0, maxDepth = 3) {
        if (depth > maxDepth)
            return;
        try {
            const entries = await fs.readdir(dirPath, { withFileTypes: true });
            for (const entry of entries) {
                if (!entry.isDirectory())
                    continue;
                if (entry.name.startsWith('.') && entry.name !== '.specstory')
                    continue;
                const fullPath = path.join(dirPath, entry.name);
                if (entry.name === '.specstory') {
                    const projectPath = path.dirname(fullPath);
                    this.logger.log(`Found Cursor project at: ${projectPath}`);
                    const importResult = await this.importFromDirectory(projectPath);
                    result.projectsImported += importResult.projectsImported;
                    result.conversationsImported += importResult.conversationsImported;
                    result.turnsImported += importResult.turnsImported;
                    result.errors.push(...importResult.errors);
                }
                else {
                    await this.scanForSpecStoryProjects(fullPath, result, depth + 1, maxDepth);
                }
            }
        }
        catch (error) {
        }
    }
    encodePath(projectPath) {
        return projectPath.replace(/\//g, '-').replace(/^-/, '');
    }
};
exports.CursorImportService = CursorImportService;
exports.CursorImportService = CursorImportService = CursorImportService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(project_entity_1.ProjectEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(conversation_entity_1.ConversationEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(conversation_turn_entity_1.ConversationTurnEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        providers_service_1.ProvidersService])
], CursorImportService);
//# sourceMappingURL=cursor-import.service.js.map