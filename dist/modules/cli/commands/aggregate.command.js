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
var AggregateCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregateCommand = void 0;
const nest_commander_1 = require("nest-commander");
const common_1 = require("@nestjs/common");
const aggregate_by_project_use_case_1 = require("../../analytics/application/aggregate-by-project.use-case");
const aggregate_by_project_command_1 = require("../../analytics/application/commands/aggregate-by-project.command");
const aggregation_scheduler_service_1 = require("../../analytics/infrastructure/aggregation-scheduler.service");
const ora_1 = __importDefault(require("ora"));
let AggregateCommand = AggregateCommand_1 = class AggregateCommand extends nest_commander_1.CommandRunner {
    constructor(aggregateUseCase, schedulerService) {
        super();
        this.aggregateUseCase = aggregateUseCase;
        this.schedulerService = schedulerService;
        this.logger = new common_1.Logger(AggregateCommand_1.name);
    }
    async run(passedParams, options) {
        if (options.status) {
            const status = this.schedulerService.getStatus();
            console.log('Aggregation Scheduler Status:');
            console.log(`  Enabled: ${status.enabled}`);
            console.log(`  Output Path: ${status.outputPath}`);
            return;
        }
        if (options.schedule) {
            this.schedulerService.enableScheduler();
            console.log('Aggregation scheduler enabled (runs every 5 minutes)');
            return;
        }
        if (options.disable) {
            this.schedulerService.disableScheduler();
            console.log('Aggregation scheduler disabled');
            return;
        }
        const outputPath = options.output || './aggregated';
        const appendOnly = options.append !== false;
        const spinner = (0, ora_1.default)('Aggregating prompts by project...').start();
        try {
            const command = new aggregate_by_project_command_1.AggregateByProjectCommand({
                outputPath,
                appendOnly,
            });
            const result = await this.aggregateUseCase.execute(command);
            if (result.hasData()) {
                spinner.succeed(`Aggregation completed: ${result.projectsAggregated} projects, ${result.totalPrompts} prompts`);
                console.log(`Output saved to: ${result.outputPath}`);
            }
            else {
                spinner.info('No prompts found to aggregate');
            }
        }
        catch (error) {
            spinner.fail('Aggregation failed');
            throw error;
        }
    }
    parseOutput(val) {
        return val;
    }
    parseNoAppend() {
        return false;
    }
    parseSchedule() {
        return true;
    }
    parseDisable() {
        return true;
    }
    parseStatus() {
        return true;
    }
};
exports.AggregateCommand = AggregateCommand;
__decorate([
    (0, nest_commander_1.Option)({
        flags: '-o, --output <path>',
        description: 'Output directory for aggregated files',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", String)
], AggregateCommand.prototype, "parseOutput", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--no-append',
        description: 'Replace existing files instead of appending',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], AggregateCommand.prototype, "parseNoAppend", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--schedule',
        description: 'Enable automatic aggregation every 5 minutes',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], AggregateCommand.prototype, "parseSchedule", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--disable',
        description: 'Disable automatic aggregation',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], AggregateCommand.prototype, "parseDisable", null);
__decorate([
    (0, nest_commander_1.Option)({
        flags: '--status',
        description: 'Show scheduler status',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Boolean)
], AggregateCommand.prototype, "parseStatus", null);
exports.AggregateCommand = AggregateCommand = AggregateCommand_1 = __decorate([
    (0, nest_commander_1.Command)({
        name: 'aggregate',
        description: 'Aggregate all prompts by project',
    }),
    __metadata("design:paramtypes", [aggregate_by_project_use_case_1.AggregateByProjectUseCase,
        aggregation_scheduler_service_1.AggregationSchedulerService])
], AggregateCommand);
//# sourceMappingURL=aggregate.command.js.map