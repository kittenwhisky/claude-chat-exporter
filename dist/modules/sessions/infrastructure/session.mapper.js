"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionMapper = void 0;
const common_1 = require("@nestjs/common");
const session_entity_1 = require("../../../database/entities/session.entity");
const session_entity_2 = require("../domain/session.entity");
const value_objects_1 = require("../../common/domain/value-objects");
let SessionMapper = class SessionMapper {
    toPersistence(session) {
        const entity = new session_entity_1.SessionEntity();
        entity.id = session.id.toString();
        entity.project_path = session.projectPath;
        entity.start_time = session.createdAt;
        entity.end_time = null;
        entity.prompt_count = session.getPromptCount();
        entity.code_files_count = 0;
        entity.metadata = session.metadata || null;
        entity.created_at = session.createdAt;
        entity.updated_at = new Date();
        return entity;
    }
    toDomain(entity) {
        return new session_entity_2.Session({
            id: value_objects_1.SessionId.fromString(entity.id),
            projectPath: entity.project_path,
            createdAt: entity.created_at,
            metadata: entity.metadata || undefined,
        });
    }
};
exports.SessionMapper = SessionMapper;
exports.SessionMapper = SessionMapper = __decorate([
    (0, common_1.Injectable)()
], SessionMapper);
//# sourceMappingURL=session.mapper.js.map