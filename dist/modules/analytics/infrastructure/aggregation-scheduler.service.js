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
var AggregationSchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregationSchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const config_1 = require("@nestjs/config");
const aggregate_by_project_use_case_1 = require("../application/aggregate-by-project.use-case");
const aggregate_by_project_command_1 = require("../application/commands/aggregate-by-project.command");
let AggregationSchedulerService = AggregationSchedulerService_1 = class AggregationSchedulerService {
    constructor(aggregateByProjectUseCase, configService) {
        this.aggregateByProjectUseCase = aggregateByProjectUseCase;
        this.configService = configService;
        this.logger = new common_1.Logger(AggregationSchedulerService_1.name);
        this.isEnabled = this.configService.get('app.aggregation.enabled', { infer: true });
        this.outputPath =
            this.configService.get('app.aggregation.outputPath', {
                infer: true,
            }) || './aggregated';
        if (this.isEnabled) {
            this.logger.log('Aggregation scheduler enabled');
        }
    }
    async aggregateByProject() {
        if (!this.isEnabled) {
            return;
        }
        this.logger.debug('Starting scheduled aggregation');
        try {
            const command = new aggregate_by_project_command_1.AggregateByProjectCommand({
                outputPath: this.outputPath,
                appendOnly: true,
            });
            const result = await this.aggregateByProjectUseCase.execute(command);
            if (result.hasData()) {
                this.logger.log(`Aggregation completed: ${result.projectsAggregated} projects, ${result.totalPrompts} prompts`);
            }
            else {
                this.logger.debug('No new data to aggregate');
            }
        }
        catch (error) {
            this.logger.error('Aggregation failed', error.stack);
        }
    }
    enableScheduler() {
        this.isEnabled = true;
        this.logger.log('Aggregation scheduler enabled');
    }
    disableScheduler() {
        this.isEnabled = false;
        this.logger.log('Aggregation scheduler disabled');
    }
    setOutputPath(path) {
        this.outputPath = path;
        this.logger.log(`Aggregation output path set to: ${path}`);
    }
    getStatus() {
        return {
            enabled: this.isEnabled,
            outputPath: this.outputPath,
        };
    }
};
exports.AggregationSchedulerService = AggregationSchedulerService;
__decorate([
    (0, schedule_1.Cron)('*/5 * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AggregationSchedulerService.prototype, "aggregateByProject", null);
exports.AggregationSchedulerService = AggregationSchedulerService = AggregationSchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [aggregate_by_project_use_case_1.AggregateByProjectUseCase,
        config_1.ConfigService])
], AggregationSchedulerService);
//# sourceMappingURL=aggregation-scheduler.service.js.map