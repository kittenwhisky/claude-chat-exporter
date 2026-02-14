"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionFactory = void 0;
const common_1 = require("@nestjs/common");
const session_entity_1 = require("../../sessions/domain/session.entity");
const prompt_entity_1 = require("../../prompts/domain/prompt.entity");
const value_objects_1 = require("../../common/domain/value-objects");
let SessionFactory = class SessionFactory {
    createFromRaw(rawData) {
        const session = new session_entity_1.Session({
            id: rawData.sessionId
                ? value_objects_1.SessionId.fromString(rawData.sessionId)
                : undefined,
            projectPath: rawData.projectPath,
            createdAt: rawData.createdAt ? new Date(rawData.createdAt) : new Date(),
            metadata: rawData.metadata || {},
        });
        for (const rawMessage of rawData.messages) {
            const prompt = this.createPromptFromRaw(rawMessage, session.id);
            session.addPrompt(prompt);
        }
        return session;
    }
    createPromptFromRaw(rawMessage, sessionId) {
        const role = this.mapRole(rawMessage.role);
        return new prompt_entity_1.Prompt({
            sessionId,
            role,
            content: rawMessage.content,
            timestamp: new Date(rawMessage.timestamp),
            metadata: rawMessage.metadata || {},
        });
    }
    mapRole(rawRole) {
        const normalizedRole = rawRole.toLowerCase();
        switch (normalizedRole) {
            case 'user':
            case 'human':
                return prompt_entity_1.Role.USER;
            case 'assistant':
            case 'ai':
            case 'claude':
                return prompt_entity_1.Role.ASSISTANT;
            case 'system':
                return prompt_entity_1.Role.SYSTEM;
            default:
                throw new Error(`Unknown role: ${rawRole}`);
        }
    }
};
exports.SessionFactory = SessionFactory;
exports.SessionFactory = SessionFactory = __decorate([
    (0, common_1.Injectable)()
], SessionFactory);
//# sourceMappingURL=session.factory.js.map