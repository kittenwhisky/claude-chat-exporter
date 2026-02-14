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
exports.AggregateJobEntity = exports.AggregateJobStatus = void 0;
const typeorm_1 = require("typeorm");
const project_entity_1 = require("../../../projects/infrastructure/entities/project.entity");
const aggregate_result_entity_1 = require("./aggregate-result.entity");
var AggregateJobStatus;
(function (AggregateJobStatus) {
    AggregateJobStatus["PENDING"] = "pending";
    AggregateJobStatus["PROCESSING"] = "processing";
    AggregateJobStatus["COMPLETED"] = "completed";
    AggregateJobStatus["FAILED"] = "failed";
})(AggregateJobStatus || (exports.AggregateJobStatus = AggregateJobStatus = {}));
let AggregateJobEntity = class AggregateJobEntity {
};
exports.AggregateJobEntity = AggregateJobEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AggregateJobEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'project_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AggregateJobEntity.prototype, "projectId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AggregateJobStatus,
        default: AggregateJobStatus.PENDING,
    }),
    __metadata("design:type", String)
], AggregateJobEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scheduled_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], AggregateJobEntity.prototype, "scheduledAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AggregateJobEntity.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'completed_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AggregateJobEntity.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'error_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], AggregateJobEntity.prototype, "errorMessage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], AggregateJobEntity.prototype, "config", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], AggregateJobEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], AggregateJobEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => project_entity_1.ProjectEntity, (project) => project.aggregateJobs, {
        nullable: true,
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'project_id' }),
    __metadata("design:type", project_entity_1.ProjectEntity)
], AggregateJobEntity.prototype, "project", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => aggregate_result_entity_1.AggregateResultEntity, (result) => result.job),
    __metadata("design:type", Array)
], AggregateJobEntity.prototype, "results", void 0);
exports.AggregateJobEntity = AggregateJobEntity = __decorate([
    (0, typeorm_1.Entity)('aggregate_jobs'),
    (0, typeorm_1.Index)(['projectId']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['scheduledAt'])
], AggregateJobEntity);
//# sourceMappingURL=aggregate-job.entity.js.map