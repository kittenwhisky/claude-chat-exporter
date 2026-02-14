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
exports.ProjectEntity = void 0;
const typeorm_1 = require("typeorm");
const session_entity_1 = require("../../../sessions/infrastructure/entities/session.entity");
const aggregate_job_entity_1 = require("../../../aggregation/infrastructure/entities/aggregate-job.entity");
const conversation_entity_1 = require("../../../import/cursor/entities/conversation.entity");
const provider_entity_1 = require("../../../providers/entities/provider.entity");
let ProjectEntity = class ProjectEntity {
};
exports.ProjectEntity = ProjectEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ProjectEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], ProjectEntity.prototype, "path", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], ProjectEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'encoded_path', type: 'varchar', length: 500, unique: true }),
    __metadata("design:type", String)
], ProjectEntity.prototype, "encodedPath", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'provider_id', type: 'uuid' }),
    __metadata("design:type", String)
], ProjectEntity.prototype, "providerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => provider_entity_1.ProviderEntity, (provider) => provider.projects),
    (0, typeorm_1.JoinColumn)({ name: 'provider_id' }),
    __metadata("design:type", provider_entity_1.ProviderEntity)
], ProjectEntity.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'project_type',
        type: 'varchar',
        length: 50,
        default: 'claude_code',
    }),
    __metadata("design:type", String)
], ProjectEntity.prototype, "projectType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_seen', type: 'timestamp' }),
    __metadata("design:type", Date)
], ProjectEntity.prototype, "firstSeen", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_updated', type: 'timestamp' }),
    __metadata("design:type", Date)
], ProjectEntity.prototype, "lastUpdated", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], ProjectEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ProjectEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ProjectEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => session_entity_1.SessionEntity, (session) => session.project),
    __metadata("design:type", Array)
], ProjectEntity.prototype, "sessions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => conversation_entity_1.ConversationEntity, (conversation) => conversation.project),
    __metadata("design:type", Array)
], ProjectEntity.prototype, "conversations", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => aggregate_job_entity_1.AggregateJobEntity, (job) => job.project),
    __metadata("design:type", Array)
], ProjectEntity.prototype, "aggregateJobs", void 0);
exports.ProjectEntity = ProjectEntity = __decorate([
    (0, typeorm_1.Entity)('projects'),
    (0, typeorm_1.Index)(['path', 'providerId'], { unique: true }),
    (0, typeorm_1.Index)(['encodedPath'], { unique: true }),
    (0, typeorm_1.Index)(['lastUpdated']),
    (0, typeorm_1.Index)(['providerId'])
], ProjectEntity);
//# sourceMappingURL=project.entity.js.map