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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ExportCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportCommand = void 0;
const nest_commander_1 = require("nest-commander");
const common_1 = require("@nestjs/common");
const readlineSync = __importStar(require("readline-sync"));
const export_session_use_case_1 = require("../../export/application/export-session.use-case");
const export_session_command_1 = require("../../export/application/commands/export-session.command");
const export_format_enum_1 = require("../../export/domain/export-format.enum");
const ora_1 = __importDefault(require("ora"));
let ExportCommand = ExportCommand_1 = class ExportCommand extends nest_commander_1.CommandRunner {
    constructor(exportUseCase) {
        super();
        this.exportUseCase = exportUseCase;
        this.logger = new common_1.Logger(ExportCommand_1.name);
    }
    async run(passedParams, options) {
        const projectPath = options.path || passedParams[0] || process.cwd();
        const outputPath = options.output || 'claude-prompts';
        let exportMode = null;
        if (options.prompts) {
            exportMode = export_format_enum_1.ExportMode.PROMPTS_ONLY;
        }
        else if (options.outputs) {
            exportMode = export_format_enum_1.ExportMode.OUTPUTS_ONLY;
        }
        else if (options.full) {
            exportMode = export_format_enum_1.ExportMode.FULL_CONVERSATION;
        }
        let exportFormat = export_format_enum_1.ExportFormat.MARKDOWN;
        if (options.json) {
            exportFormat = export_format_enum_1.ExportFormat.JSON;
        }
        else if (options.both) {
            exportFormat = export_format_enum_1.ExportFormat.BOTH;
        }
        if (options.interactive !== false) {
            if (!exportMode) {
                exportMode = await this.promptForExportMode();
            }
            if (exportFormat === export_format_enum_1.ExportFormat.MARKDOWN &&
                !options.markdown &&
                !options.json &&
                !options.both) {
                exportFormat = await this.promptForExportFormat();
            }
        }
        else {
            exportMode = exportMode || export_format_enum_1.ExportMode.PROMPTS_ONLY;
        }
        const spinner = (0, ora_1.default)('Exporting sessions...').start();
        try {
            const command = new export_session_command_1.ExportSessionCommand({
                projectPath,
                outputPath,
                format: exportFormat,
                mode: exportMode,
            });
            const result = await this.exportUseCase.execute(command);
            spinner.succeed(`Export completed: ${result.filesCreated} file(s) created`);
            if (options.verbose) {
                this.logger.log('Export details:', {
                    projectPath,
                    outputPath,
                    format: exportFormat,
                    mode: exportMode,
                    filesCreated: result.filesCreated,
                });
            }
        }
        catch (error) {
            spinner.fail('Export failed');
            throw error;
        }
    }
    promptForExportMode() {
        console.log('\nChoose a mode:');
        console.log('1) Prompts Only');
        console.log('2) Outputs Only');
        console.log('3) Full Conversation');
        console.log('Defaulting to: 1) Prompts Only');
        const answer = readlineSync.question('What do you want to export? [1-3]: ', {
            defaultInput: '1',
        });
        const choice = parseInt(answer) || 1;
        const modes = [
            export_format_enum_1.ExportMode.PROMPTS_ONLY,
            export_format_enum_1.ExportMode.OUTPUTS_ONLY,
            export_format_enum_1.ExportMode.FULL_CONVERSATION,
        ];
        const selected = modes[Math.min(Math.max(choice - 1, 0), 2)];
        const labels = {
            [export_format_enum_1.ExportMode.PROMPTS_ONLY]: 'Prompts Only',
            [export_format_enum_1.ExportMode.OUTPUTS_ONLY]: 'Outputs Only',
            [export_format_enum_1.ExportMode.FULL_CONVERSATION]: 'Full Conversation',
        };
        console.log(`Using: ${Math.min(Math.max(choice, 1), 3)}) ${labels[selected]}\n`);
        return selected;
    }
    promptForExportFormat() {
        console.log('\nChoose a format:');
        console.log('1) Markdown');
        console.log('2) JSON');
        console.log('3) Both: Markdown and JSON');
        console.log('Defaulting to: 1) Markdown');
        const answer = readlineSync.question('What format do you want? [1-3]: ', {
            defaultInput: '1',
        });
        const choice = parseInt(answer) || 1;
        const formats = [
            export_format_enum_1.ExportFormat.MARKDOWN,
            export_format_enum_1.ExportFormat.JSON,
            export_format_enum_1.ExportFormat.BOTH,
        ];
        const selected = formats[Math.min(Math.max(choice - 1, 0), 2)];
        const labels = {
            [export_format_enum_1.ExportFormat.MARKDOWN]: 'Markdown',
            [export_format_enum_1.ExportFormat.JSON]: 'JSON',
            [export_format_enum_1.ExportFormat.BOTH]: 'Both: Markdown and JSON',
        };
        console.log(`Using: ${Math.min(Math.max(choice, 1), 3)}) ${labels[selected]}\n`);
        return selected;
    }
    parsePath(val) {
        return val;
    }
    parseOutput(val) {
        return val;
    }
    parsePrompts() {
        return true;
    }
    parseOutputs() {
        return true;
    }
    parseFull() {
        return true;
    }
    parseJson() {
        return true;
    }
    parseMarkdown() {
        return true;
    }
    parseBoth() {
        return true;
    }
    parseVerbose() {
        return true;
    }
    parseNoInteractive() {
        return false;
    }
};
exports.ExportCommand = ExportCommand;
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-p, --path <path>',
        description: 'Path to Claude project directory',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", String)
], ExportCommand.prototype, "parsePath", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-o, --output <output>',
        description: 'Output directory',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", String)
], ExportCommand.prototype, "parseOutput", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--prompts',
        description: 'Export prompts only',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parsePrompts", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--outputs',
        description: 'Export outputs only',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseOutputs", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--full',
        description: 'Export full conversation',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseFull", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--json',
        description: 'Export as JSON',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseJson", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--markdown',
        description: 'Export as Markdown',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseMarkdown", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--both',
        description: 'Export in both formats',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseBoth", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-v, --verbose',
        description: 'Verbose output',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseVerbose", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--no-interactive',
        description: 'Disable interactive prompts',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ExportCommand.prototype, "parseNoInteractive", null);
exports.ExportCommand = ExportCommand = ExportCommand_1 = __decorate([
    (0, nest_commander_1.Command)({
        name: 'export',
        aliases: ['*'],
        description: 'Export Claude Code sessions (backward compatible)',
    }),
    __metadata("design:paramtypes", [export_session_use_case_1.ExportSessionUseCase])
], ExportCommand);
//# sourceMappingURL=export.command.js.map