"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsModule = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const sessions_module_1 = require("../sessions/sessions.module");
const prompts_module_1 = require("../prompts/prompts.module");
const export_module_1 = require("../export/export.module");
const aggregate_by_project_use_case_1 = require("./application/aggregate-by-project.use-case");
const aggregation_scheduler_service_1 = require("./infrastructure/aggregation-scheduler.service");
let AnalyticsModule = class AnalyticsModule {
};
exports.AnalyticsModule = AnalyticsModule;
exports.AnalyticsModule = AnalyticsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            sessions_module_1.SessionsModule,
            prompts_module_1.PromptsModule,
            export_module_1.ExportModule,
        ],
        providers: [aggregate_by_project_use_case_1.AggregateByProjectUseCase, aggregation_scheduler_service_1.AggregationSchedulerService],
        exports: [aggregate_by_project_use_case_1.AggregateByProjectUseCase, aggregation_scheduler_service_1.AggregationSchedulerService],
    })
], AnalyticsModule);
//# sourceMappingURL=analytics.module.js.map