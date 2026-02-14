"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const schedule_1 = require("@nestjs/schedule");
const sessions_module_1 = require("./modules/sessions/sessions.module");
const prompts_module_1 = require("./modules/prompts/prompts.module");
const topics_module_1 = require("./modules/topics/topics.module");
const import_module_1 = require("./modules/import/import.module");
const export_module_1 = require("./modules/export/export.module");
const analytics_module_1 = require("./modules/analytics/analytics.module");
const cli_module_1 = require("./modules/cli/cli.module");
const providers_module_1 = require("./modules/providers/providers.module");
const database_config_1 = __importDefault(require("./config/database.config"));
const app_config_1 = __importDefault(require("./config/app.config"));
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [app_config_1.default, database_config_1.default],
                envFilePath: ['.env.local', '.env'],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                useFactory: database_config_1.default,
            }),
            schedule_1.ScheduleModule.forRoot(),
            providers_module_1.ProvidersModule,
            sessions_module_1.SessionsModule,
            prompts_module_1.PromptsModule,
            topics_module_1.TopicsModule,
            import_module_1.ImportModule,
            export_module_1.ExportModule,
            analytics_module_1.AnalyticsModule,
            cli_module_1.CliModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map