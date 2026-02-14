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
exports.ConversationEntity = void 0;
const typeorm_1 = require("typeorm");
const project_entity_1 = require("../../../projects/infrastructure/entities/project.entity");
const conversation_turn_entity_1 = require("./conversation-turn.entity");
let ConversationEntity = class ConversationEntity {
};
exports.ConversationEntity = ConversationEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ConversationEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid'),
    __metadata("design:type", String)
], ConversationEntity.prototype, "projectId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => project_entity_1.ProjectEntity, (project) => project.conversations, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'project_id' }),
    __metadata("design:type", project_entity_1.ProjectEntity)
], ConversationEntity.prototype, "project", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, unique: true }),
    __metadata("design:type", String)
], ConversationEntity.prototype, "filename", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], ConversationEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', name: 'conversation_date' }),
    __metadata("design:type", Date)
], ConversationEntity.prototype, "conversationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false, name: 'is_summary' }),
    __metadata("design:type", Boolean)
], ConversationEntity.prototype, "isSummary", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true, name: 'parent_conversation_id' }),
    __metadata("design:type", Object)
], ConversationEntity.prototype, "parentConversationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ConversationEntity, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'parent_conversation_id' }),
    __metadata("design:type", Object)
], ConversationEntity.prototype, "parentConversation", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => conversation_turn_entity_1.ConversationTurnEntity, (turn) => turn.conversation),
    __metadata("design:type", Array)
], ConversationEntity.prototype, "turns", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], ConversationEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ConversationEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ConversationEntity.prototype, "updatedAt", void 0);
exports.ConversationEntity = ConversationEntity = __decorate([
    (0, typeorm_1.Entity)('conversations'),
    (0, typeorm_1.Index)(['projectId', 'conversationDate']),
    (0, typeorm_1.Index)(['filename'], { unique: true })
], ConversationEntity);
//# sourceMappingURL=conversation.entity.js.map