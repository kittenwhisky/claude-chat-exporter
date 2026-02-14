"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportModule = void 0;
const common_1 = require("@nestjs/common");
const sessions_module_1 = require("../sessions/sessions.module");
const prompts_module_1 = require("../prompts/prompts.module");
const export_session_use_case_1 = require("./application/export-session.use-case");
const markdown_exporter_1 = require("./infrastructure/markdown-exporter");
const json_exporter_1 = require("./infrastructure/json-exporter");
const file_system_service_1 = require("./infrastructure/file-system.service");
let ExportModule = class ExportModule {
};
exports.ExportModule = ExportModule;
exports.ExportModule = ExportModule = __decorate([
    (0, common_1.Module)({
        imports: [sessions_module_1.SessionsModule, prompts_module_1.PromptsModule],
        providers: [
            export_session_use_case_1.ExportSessionUseCase,
            markdown_exporter_1.MarkdownExporter,
            json_exporter_1.JsonExporter,
            file_system_service_1.FileSystemService,
        ],
        exports: [export_session_use_case_1.ExportSessionUseCase, file_system_service_1.FileSystemService],
    })
], ExportModule);
//# sourceMappingURL=export.module.js.map