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
exports.ConversationTurnEntity = void 0;
const typeorm_1 = require("typeorm");
const conversation_entity_1 = require("./conversation.entity");
let ConversationTurnEntity = class ConversationTurnEntity {
};
exports.ConversationTurnEntity = ConversationTurnEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ConversationTurnEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('uuid', { name: 'conversation_id' }),
    __metadata("design:type", String)
], ConversationTurnEntity.prototype, "conversationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => conversation_entity_1.ConversationEntity, (conversation) => conversation.turns, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'conversation_id' }),
    __metadata("design:type", conversation_entity_1.ConversationEntity)
], ConversationTurnEntity.prototype, "conversation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', name: 'turn_number' }),
    __metadata("design:type", Number)
], ConversationTurnEntity.prototype, "turnNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
        enum: ['user', 'assistant', 'system', 'tool'],
    }),
    __metadata("design:type", String)
], ConversationTurnEntity.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ConversationTurnEntity.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], ConversationTurnEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ConversationTurnEntity.prototype, "createdAt", void 0);
exports.ConversationTurnEntity = ConversationTurnEntity = __decorate([
    (0, typeorm_1.Entity)('conversation_turns'),
    (0, typeorm_1.Index)(['conversationId', 'turnNumber']),
    (0, typeorm_1.Unique)(['conversationId', 'turnNumber'])
], ConversationTurnEntity);
//# sourceMappingURL=conversation-turn.entity.js.map