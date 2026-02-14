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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptEntity = exports.PromptRole = void 0;
const typeorm_1 = require("typeorm");
const session_entity_1 = require("./session.entity");
const topic_entity_1 = require("./topic.entity");
var PromptRole;
(function (PromptRole) {
    PromptRole["USER"] = "user";
    PromptRole["ASSISTANT"] = "assistant";
    PromptRole["SYSTEM"] = "system";
})(PromptRole || (exports.PromptRole = PromptRole = {}));
let PromptEntity = class PromptEntity {
};
exports.PromptEntity = PromptEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid'),
    __metadata("design:type", String)
], PromptEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid'),
    __metadata("design:type", String)
], PromptEntity.prototype, "session_id", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    __metadata("design:type", String)
], PromptEntity.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    __metadata("design:type", String)
], PromptEntity.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)('timestamp'),
    __metadata("design:type", Date)
], PromptEntity.prototype, "timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)('integer'),
    __metadata("design:type", Number)
], PromptEntity.prototype, "sequence_number", void 0);
__decorate([
    (0, typeorm_1.Column)('integer', { default: 0 }),
    __metadata("design:type", Number)
], PromptEntity.prototype, "file_count", void 0);
__decorate([
    (0, typeorm_1.Column)('jsonb', { nullable: true }),
    __metadata("design:type", Object)
], PromptEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], PromptEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], PromptEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => session_entity_1.SessionEntity, (session) => session.prompts),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", session_entity_1.SessionEntity)
], PromptEntity.prototype, "session", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => topic_entity_1.TopicEntity, (topic) => topic.prompts),
    (0, typeorm_1.JoinTable)({
        name: 'prompt_topics',
        joinColumn: { name: 'prompt_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'topic_id', referencedColumnName: 'id' },
    }),
    __metadata("design:type", Array)
], PromptEntity.prototype, "topics", void 0);
exports.PromptEntity = PromptEntity = __decorate([
    (0, typeorm_1.Entity)('prompts')
], PromptEntity);
//# sourceMappingURL=prompt.entity.js.map