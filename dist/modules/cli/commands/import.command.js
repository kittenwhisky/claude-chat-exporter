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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ImportCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportCommand = void 0;
const nest_commander_1 = require("nest-commander");
const common_1 = require("@nestjs/common");
const import_session_use_case_1 = require("../../import/application/import-session.use-case");
const import_session_command_1 = require("../../import/application/commands/import-session.command");
const ora_1 = __importDefault(require("ora"));
let ImportCommand = ImportCommand_1 = class ImportCommand extends nest_commander_1.CommandRunner {
    constructor(importUseCase) {
        super();
        this.importUseCase = importUseCase;
        this.logger = new common_1.Logger(ImportCommand_1.name);
    }
    async run(passedParams, options) {
        const projectPath = options.path || passedParams[0] || process.cwd();
        const spinner = (0, ora_1.default)('Importing Claude sessions...').start();
        try {
            const command = new import_session_command_1.ImportSessionCommand(projectPath, options.recursive !== false, options.force || false, options.continueOnError !== false);
            const result = await this.importUseCase.execute(command);
            if (result.isSuccess()) {
                spinner.succeed(`Import completed: ${result.sessionCount} sessions, ${result.promptCount} prompts`);
            }
            else if (result.hasErrors()) {
                spinner.warn(`Import completed with errors: ${result.sessionCount} sessions, ${result.promptCount} prompts`);
                result.errors.forEach((error) => console.error(`  - ${error}`));
            }
            else {
                spinner.info('No sessions found to import');
            }
            if (options.verbose) {
                this.logger.log('Import details:', result.toJSON());
            }
        }
        catch (error) {
            spinner.fail('Import failed');
            throw error;
        }
    }
    parsePath(val) {
        return val;
    }
    parseNoRecursive() {
        return false;
    }
    parseForce() {
        return true;
    }
    parseNoContinueOnError() {
        return false;
    }
    parseVerbose() {
        return true;
    }
};
exports.ImportCommand = ImportCommand;
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-p, --path <path>',
        description: 'Path to Claude project directory',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", String)
], ImportCommand.prototype, "parsePath", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--no-recursive',
        description: 'Do not search recursively',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ImportCommand.prototype, "parseNoRecursive", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-f, --force',
        description: 'Force re-import of existing sessions',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ImportCommand.prototype, "parseForce", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--no-continue-on-error',
        description: 'Stop on first error',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ImportCommand.prototype, "parseNoContinueOnError", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-v, --verbose',
        description: 'Verbose output',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], ImportCommand.prototype, "parseVerbose", null);
exports.ImportCommand = ImportCommand = ImportCommand_1 = __decorate([
    (0, nest_commander_1.Command)({
        name: 'import',
        description: 'Import Claude Code sessions into database',
    }),
    __metadata("design:paramtypes", [import_session_use_case_1.ImportSessionUseCase])
], ImportCommand);
//# sourceMappingURL=import.command.js.map