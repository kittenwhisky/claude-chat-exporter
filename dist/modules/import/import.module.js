"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportModule = void 0;
const common_1 = require("@nestjs/common");
const cqrs_1 = require("@nestjs/cqrs");
const typeorm_1 = require("@nestjs/typeorm");
const sessions_module_1 = require("../sessions/sessions.module");
const prompts_module_1 = require("../prompts/prompts.module");
const providers_module_1 = require("../providers/providers.module");
const projects_module_1 = require("../projects/projects.module");
const import_session_use_case_1 = require("./application/import-session.use-case");
const claude_session_parser_1 = require("./infrastructure/claude-session-parser");
const session_factory_1 = require("./domain/session.factory");
const cursor_import_service_1 = require("./cursor/cursor-import.service");
const conversation_entity_1 = require("./cursor/entities/conversation.entity");
const conversation_turn_entity_1 = require("./cursor/entities/conversation-turn.entity");
let ImportModule = class ImportModule {
};
exports.ImportModule = ImportModule;
exports.ImportModule = ImportModule = __decorate([
    (0, common_1.Module)({
        imports: [
            cqrs_1.CqrsModule,
            sessions_module_1.SessionsModule,
            prompts_module_1.PromptsModule,
            providers_module_1.ProvidersModule,
            projects_module_1.ProjectsModule,
            typeorm_1.TypeOrmModule.forFeature([conversation_entity_1.ConversationEntity, conversation_turn_entity_1.ConversationTurnEntity]),
        ],
        providers: [
            import_session_use_case_1.ImportSessionUseCase,
            session_factory_1.SessionFactory,
            cursor_import_service_1.CursorImportService,
            {
                provide: 'IClaudeSessionParser',
                useClass: claude_session_parser_1.ClaudeSessionParser,
            },
        ],
        exports: [import_session_use_case_1.ImportSessionUseCase, cursor_import_service_1.CursorImportService],
    })
], ImportModule);
//# sourceMappingURL=import.module.js.map