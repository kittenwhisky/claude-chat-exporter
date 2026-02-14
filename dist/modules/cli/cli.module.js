"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CliModule = void 0;
const common_1 = require("@nestjs/common");
const import_module_1 = require("../import/import.module");
const export_module_1 = require("../export/export.module");
const analytics_module_1 = require("../analytics/analytics.module");
const export_command_1 = require("./commands/export.command");
const import_command_1 = require("./commands/import.command");
const aggregate_command_1 = require("./commands/aggregate.command");
let CliModule = class CliModule {
};
exports.CliModule = CliModule;
exports.CliModule = CliModule = __decorate([
    (0, common_1.Module)({
        imports: [import_module_1.ImportModule, export_module_1.ExportModule, analytics_module_1.AnalyticsModule],
        providers: [export_command_1.ExportCommand, import_command_1.ImportCommand, aggregate_command_1.AggregateCommand],
    })
], CliModule);
//# sourceMappingURL=cli.module.js.map