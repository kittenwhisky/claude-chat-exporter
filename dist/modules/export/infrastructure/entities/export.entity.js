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
exports.ExportEntity = exports.ExportFormat = exports.ExportMode = void 0;
const typeorm_1 = require("typeorm");
const session_entity_1 = require("../../../sessions/infrastructure/entities/session.entity");
var ExportMode;
(function (ExportMode) {
    ExportMode["PROMPTS"] = "prompts";
    ExportMode["OUTPUTS"] = "outputs";
    ExportMode["FULL"] = "full";
})(ExportMode || (exports.ExportMode = ExportMode = {}));
var ExportFormat;
(function (ExportFormat) {
    ExportFormat["MARKDOWN"] = "markdown";
    ExportFormat["JSON"] = "json";
    ExportFormat["TXT"] = "txt";
})(ExportFormat || (exports.ExportFormat = ExportFormat = {}));
let ExportEntity = class ExportEntity {
};
exports.ExportEntity = ExportEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ExportEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], ExportEntity.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'export_mode',
        type: 'enum',
        enum: ExportMode,
    }),
    __metadata("design:type", String)
], ExportEntity.prototype, "exportMode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'export_format',
        type: 'enum',
        enum: ExportFormat,
    }),
    __metadata("design:type", String)
], ExportEntity.prototype, "exportFormat", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'file_path', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], ExportEntity.prototype, "filePath", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'message_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ExportEntity.prototype, "messageCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exported_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], ExportEntity.prototype, "exportedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], ExportEntity.prototype, "options", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ExportEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => session_entity_1.SessionEntity, (session) => session.exports, {
        nullable: true,
        onDelete: 'SET NULL',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", session_entity_1.SessionEntity)
], ExportEntity.prototype, "session", void 0);
exports.ExportEntity = ExportEntity = __decorate([
    (0, typeorm_1.Entity)('exports'),
    (0, typeorm_1.Index)(['sessionId']),
    (0, typeorm_1.Index)(['exportedAt']),
    (0, typeorm_1.Index)(['exportMode', 'exportFormat'])
], ExportEntity);
//# sourceMappingURL=export.entity.js.map