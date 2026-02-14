"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptMapper = void 0;
const common_1 = require("@nestjs/common");
const prompt_entity_1 = require("../../../database/entities/prompt.entity");
const prompt_entity_2 = require("../domain/prompt.entity");
const value_objects_1 = require("../../common/domain/value-objects");
let PromptMapper = class PromptMapper {
    toPersistence(prompt) {
        const entity = new prompt_entity_1.PromptEntity();
        entity.id = prompt.id.toString();
        entity.session_id = prompt.sessionId.toString();
        entity.role = this.mapRoleToEntity(prompt.role);
        entity.content = prompt.content;
        entity.timestamp = prompt.timestamp;
        entity.sequence_number = prompt.sequenceNumber || 0;
        entity.file_count = 0;
        entity.metadata = prompt.metadata || null;
        entity.created_at = new Date();
        entity.updated_at = new Date();
        return entity;
    }
    toDomain(entity) {
        return new prompt_entity_2.Prompt({
            id: value_objects_1.PromptId.fromString(entity.id),
            sessionId: value_objects_1.SessionId.fromString(entity.session_id),
            role: this.mapRoleFromEntity(entity.role),
            content: entity.content,
            timestamp: entity.timestamp,
            metadata: entity.metadata || undefined,
            sequenceNumber: entity.sequence_number,
        });
    }
    mapRoleToEntity(role) {
        return role;
    }
    mapRoleFromEntity(role) {
        switch (role) {
            case 'user':
                return prompt_entity_2.Role.USER;
            case 'assistant':
                return prompt_entity_2.Role.ASSISTANT;
            case 'system':
                return prompt_entity_2.Role.SYSTEM;
            default:
                throw new Error(`Unknown prompt role: ${role}`);
        }
    }
};
exports.PromptMapper = PromptMapper;
exports.PromptMapper = PromptMapper = __decorate([
    (0, common_1.Injectable)()
], PromptMapper);
//# sourceMappingURL=prompt.mapper.js.map