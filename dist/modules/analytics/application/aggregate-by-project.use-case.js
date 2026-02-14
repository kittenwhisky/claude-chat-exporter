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
var AggregateByProjectUseCase_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregateByProjectUseCase = void 0;
const common_1 = require("@nestjs/common");
const file_system_service_1 = require("../../export/infrastructure/file-system.service");
const aggregate_by_project_result_dto_1 = require("./aggregate-by-project-result.dto");
const path = __importStar(require("path"));
let AggregateByProjectUseCase = AggregateByProjectUseCase_1 = class AggregateByProjectUseCase {
    constructor(sessionRepository, promptRepository, fileSystemService) {
        this.sessionRepository = sessionRepository;
        this.promptRepository = promptRepository;
        this.fileSystemService = fileSystemService;
        this.logger = new common_1.Logger(AggregateByProjectUseCase_1.name);
    }
    async execute(command) {
        this.logger.debug('Aggregating prompts by project', { command });
        try {
            const sessions = await this.sessionRepository.findAll();
            const sessionsByProject = this.groupSessionsByProject(sessions);
            const projectsAggregated = new Set();
            let totalPrompts = 0;
            for (const [projectPath, projectSessions] of sessionsByProject) {
                const prompts = await this.collectPromptsForProject(projectSessions);
                if (prompts.length > 0) {
                    await this.saveAggregatedContent(projectPath, prompts, projectSessions, command);
                    projectsAggregated.add(projectPath);
                    totalPrompts += prompts.length;
                }
            }
            return new aggregate_by_project_result_dto_1.AggregateByProjectResult({
                projectsAggregated: projectsAggregated.size,
                totalPrompts,
                outputPath: command.outputPath,
            });
        }
        catch (error) {
            this.logger.error('Aggregation failed', error.stack);
            throw error;
        }
    }
    groupSessionsByProject(sessions) {
        const grouped = new Map();
        for (const session of sessions) {
            const existing = grouped.get(session.projectPath) || [];
            existing.push(session);
            grouped.set(session.projectPath, existing);
        }
        return grouped;
    }
    async collectPromptsForProject(sessions) {
        const allPrompts = [];
        for (const session of sessions) {
            const prompts = await this.promptRepository.findBySessionId(session.id);
            allPrompts.push(...prompts);
        }
        return allPrompts.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }
    async saveAggregatedContent(projectPath, prompts, sessions, command) {
        const filename = this.sanitizeFilename(projectPath) + '.md';
        const filepath = path.join(command.outputPath, filename);
        let content = '';
        if (command.appendOnly && (await this.fileSystemService.exists(filepath))) {
            content = await this.fileSystemService.readFile(filepath);
            content += '\n\n---\n\n';
        }
        else {
            content = this.createHeader(projectPath, sessions, prompts);
        }
        content += this.formatPrompts(prompts);
        await this.fileSystemService.writeFile(filepath, content);
        this.logger.log(`Aggregated ${prompts.length} prompts for project: ${projectPath}`);
    }
    createHeader(projectPath, sessions, prompts) {
        const lines = [];
        lines.push(`# Claude Code Sessions - ${path.basename(projectPath)}`);
        lines.push('');
        lines.push(`**Project Path**: ${projectPath}`);
        lines.push(`**Total Sessions**: ${sessions.length}`);
        lines.push(`**Total Prompts**: ${prompts.length}`);
        lines.push(`**Aggregated At**: ${new Date().toISOString()}`);
        lines.push('');
        lines.push('---');
        lines.push('');
        return lines.join('\n');
    }
    formatPrompts(prompts) {
        const lines = [];
        let currentDate = null;
        for (const prompt of prompts) {
            const promptDate = prompt.timestamp.toISOString().split('T')[0];
            if (promptDate !== currentDate) {
                if (currentDate !== null) {
                    lines.push('');
                }
                lines.push(`## ${promptDate}`);
                lines.push('');
                currentDate = promptDate;
            }
            lines.push(`### ${prompt.role.toUpperCase()} - ${prompt.timestamp.toLocaleTimeString()}`);
            lines.push('');
            lines.push('```');
            lines.push(prompt.content);
            lines.push('```');
            lines.push('');
        }
        return lines.join('\n');
    }
    sanitizeFilename(projectPath) {
        return path
            .basename(projectPath)
            .replace(/[^a-zA-Z0-9-_]/g, '_')
            .toLowerCase();
    }
};
exports.AggregateByProjectUseCase = AggregateByProjectUseCase;
exports.AggregateByProjectUseCase = AggregateByProjectUseCase = AggregateByProjectUseCase_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('ISessionRepository')),
    __param(1, (0, common_1.Inject)('IPromptRepository')),
    __metadata("design:paramtypes", [Object, Object, file_system_service_1.FileSystemService])
], AggregateByProjectUseCase);
//# sourceMappingURL=aggregate-by-project.use-case.js.map