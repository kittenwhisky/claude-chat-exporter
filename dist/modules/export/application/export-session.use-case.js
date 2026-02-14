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
var ExportSessionUseCase_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportSessionUseCase = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const markdown_exporter_1 = require("../infrastructure/markdown-exporter");
const json_exporter_1 = require("../infrastructure/json-exporter");
const file_system_service_1 = require("../infrastructure/file-system.service");
const export_result_dto_1 = require("./export-result.dto");
const export_format_enum_1 = require("../domain/export-format.enum");
const prompt_entity_1 = require("../../prompts/domain/prompt.entity");
const path = __importStar(require("path"));
let ExportSessionUseCase = ExportSessionUseCase_1 = class ExportSessionUseCase {
    constructor(sessionRepository, promptRepository, markdownExporter, jsonExporter, fileSystemService) {
        this.sessionRepository = sessionRepository;
        this.promptRepository = promptRepository;
        this.markdownExporter = markdownExporter;
        this.jsonExporter = jsonExporter;
        this.fileSystemService = fileSystemService;
        this.logger = new common_1.Logger(ExportSessionUseCase_1.name);
    }
    async execute(command) {
        this.logger.debug('Exporting sessions', { command });
        try {
            const sessions = command.projectPath
                ? await this.sessionRepository.findByProjectPath(command.projectPath)
                : await this.sessionRepository.findAll();
            if (sessions.length === 0) {
                return new export_result_dto_1.ExportResult({
                    filesCreated: 0,
                    format: command.format,
                    errors: [],
                });
            }
            const exportData = await this.prepareExportData(sessions, command);
            await this.fileSystemService.ensureDirectory(command.outputPath);
            const filesCreated = await this.performExport(exportData, command);
            return new export_result_dto_1.ExportResult({
                filesCreated,
                format: command.format,
                errors: [],
            });
        }
        catch (error) {
            this.logger.error('Export failed', error.stack);
            throw error;
        }
    }
    async prepareExportData(sessions, command) {
        const data = [];
        for (const session of sessions) {
            const prompts = await this.promptRepository.findBySessionId(session.id);
            const filteredPrompts = this.filterPromptsByMode(prompts, command.mode);
            data.push({
                session,
                prompts: filteredPrompts,
            });
        }
        return data;
    }
    filterPromptsByMode(prompts, mode) {
        switch (mode) {
            case export_format_enum_1.ExportMode.PROMPTS_ONLY:
                return prompts.filter((p) => p.role === prompt_entity_1.Role.USER);
            case export_format_enum_1.ExportMode.OUTPUTS_ONLY:
                return prompts.filter((p) => p.role === prompt_entity_1.Role.ASSISTANT);
            case export_format_enum_1.ExportMode.FULL_CONVERSATION:
                return prompts;
            default:
                return prompts;
        }
    }
    async performExport(data, command) {
        let filesCreated = 0;
        if (command.format === export_format_enum_1.ExportFormat.BOTH) {
            const modes = [
                export_format_enum_1.ExportMode.PROMPTS_ONLY,
                export_format_enum_1.ExportMode.OUTPUTS_ONLY,
                export_format_enum_1.ExportMode.FULL_CONVERSATION,
            ];
            for (const mode of modes) {
                const modeData = data.map((item) => ({
                    ...item,
                    prompts: this.filterPromptsByMode(item.prompts, mode),
                }));
                const mdContent = this.markdownExporter.export({
                    sessions: modeData,
                    mode,
                });
                const mdFilename = this.generateFilename(command, mode, 'md');
                await this.fileSystemService.writeFile(path.join(command.outputPath, mdFilename), mdContent);
                filesCreated++;
                const jsonContent = this.jsonExporter.export({
                    sessions: modeData,
                    mode,
                });
                const jsonFilename = this.generateFilename(command, mode, 'json');
                await this.fileSystemService.writeFile(path.join(command.outputPath, jsonFilename), jsonContent);
                filesCreated++;
            }
        }
        else {
            const content = command.format === export_format_enum_1.ExportFormat.MARKDOWN
                ? this.markdownExporter.export({ sessions: data, mode: command.mode })
                : this.jsonExporter.export({ sessions: data, mode: command.mode });
            const extension = command.format === export_format_enum_1.ExportFormat.MARKDOWN ? 'md' : 'json';
            const filename = this.generateFilename(command, command.mode, extension);
            await this.fileSystemService.writeFile(path.join(command.outputPath, filename), content);
            filesCreated++;
        }
        return filesCreated;
    }
    generateFilename(command, mode, extension) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const modePrefix = this.getModePrefix(mode);
        return `${timestamp}-${modePrefix}.${extension}`;
    }
    getModePrefix(mode) {
        switch (mode) {
            case export_format_enum_1.ExportMode.PROMPTS_ONLY:
                return 'prompts-only';
            case export_format_enum_1.ExportMode.OUTPUTS_ONLY:
                return 'outputs-only';
            case export_format_enum_1.ExportMode.FULL_CONVERSATION:
                return 'full-conversation';
            default:
                return 'export';
        }
    }
};
exports.ExportSessionUseCase = ExportSessionUseCase;
exports.ExportSessionUseCase = ExportSessionUseCase = ExportSessionUseCase_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_2.Inject)('ISessionRepository')),
    __param(1, (0, common_2.Inject)('IPromptRepository')),
    __metadata("design:paramtypes", [Object, Object, markdown_exporter_1.MarkdownExporter,
        json_exporter_1.JsonExporter,
        file_system_service_1.FileSystemService])
], ExportSessionUseCase);
//# sourceMappingURL=export-session.use-case.js.map