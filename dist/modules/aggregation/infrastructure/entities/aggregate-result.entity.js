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
exports.AggregateResultEntity = exports.AggregateFormat = void 0;
const typeorm_1 = require("typeorm");
const aggregate_job_entity_1 = require("./aggregate-job.entity");
const project_entity_1 = require("../../../projects/infrastructure/entities/project.entity");
var AggregateFormat;
(function (AggregateFormat) {
    AggregateFormat["MARKDOWN"] = "markdown";
    AggregateFormat["JSON"] = "json";
    AggregateFormat["TXT"] = "txt";
})(AggregateFormat || (exports.AggregateFormat = AggregateFormat = {}));
let AggregateResultEntity = class AggregateResultEntity {
};
exports.AggregateResultEntity = AggregateResultEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AggregateResultEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'job_id', type: 'uuid' }),
    __metadata("design:type", String)
], AggregateResultEntity.prototype, "jobId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'project_id', type: 'uuid' }),
    __metadata("design:type", String)
], AggregateResultEntity.prototype, "projectId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'file_path', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], AggregateResultEntity.prototype, "filePath", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AggregateFormat,
    }),
    __metadata("design:type", String)
], AggregateResultEntity.prototype, "format", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'prompt_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AggregateResultEntity.prototype, "promptCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AggregateResultEntity.prototype, "sessionCount", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], AggregateResultEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => aggregate_job_entity_1.AggregateJobEntity, (job) => job.results, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'job_id' }),
    __metadata("design:type", aggregate_job_entity_1.AggregateJobEntity)
], AggregateResultEntity.prototype, "job", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => project_entity_1.ProjectEntity, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'project_id' }),
    __metadata("design:type", project_entity_1.ProjectEntity)
], AggregateResultEntity.prototype, "project", void 0);
exports.AggregateResultEntity = AggregateResultEntity = __decorate([
    (0, typeorm_1.Entity)('aggregate_results'),
    (0, typeorm_1.Index)(['jobId']),
    (0, typeorm_1.Index)(['projectId'])
], AggregateResultEntity);
//# sourceMappingURL=aggregate-result.entity.js.map