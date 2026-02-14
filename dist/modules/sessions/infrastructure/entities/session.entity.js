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
exports.SessionEntity = void 0;
const typeorm_1 = require("typeorm");
const project_entity_1 = require("../../../projects/infrastructure/entities/project.entity");
const message_entity_1 = require("./message.entity");
const export_entity_1 = require("../../../export/infrastructure/entities/export.entity");
let SessionEntity = class SessionEntity {
};
exports.SessionEntity = SessionEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], SessionEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'project_id', type: 'uuid' }),
    __metadata("design:type", String)
], SessionEntity.prototype, "projectId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 100, unique: true }),
    __metadata("design:type", String)
], SessionEntity.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], SessionEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'message_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], SessionEntity.prototype, "messageCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_message_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], SessionEntity.prototype, "userMessageCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assistant_message_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], SessionEntity.prototype, "assistantMessageCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], SessionEntity.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ended_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], SessionEntity.prototype, "endedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'imported_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], SessionEntity.prototype, "importedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], SessionEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], SessionEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], SessionEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => project_entity_1.ProjectEntity, (project) => project.sessions, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'project_id' }),
    __metadata("design:type", project_entity_1.ProjectEntity)
], SessionEntity.prototype, "project", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => message_entity_1.MessageEntity, (message) => message.session),
    __metadata("design:type", Array)
], SessionEntity.prototype, "messages", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => export_entity_1.ExportEntity, (export_) => export_.session),
    __metadata("design:type", Array)
], SessionEntity.prototype, "exports", void 0);
exports.SessionEntity = SessionEntity = __decorate([
    (0, typeorm_1.Entity)('sessions'),
    (0, typeorm_1.Index)(['projectId']),
    (0, typeorm_1.Index)(['sessionId'], { unique: true }),
    (0, typeorm_1.Index)(['startedAt']),
    (0, typeorm_1.Index)(['importedAt'])
], SessionEntity);
//# sourceMappingURL=session.entity.js.map