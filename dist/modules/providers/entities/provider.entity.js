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
exports.ProviderEntity = void 0;
const typeorm_1 = require("typeorm");
const project_entity_1 = require("../../projects/infrastructure/entities/project.entity");
let ProviderEntity = class ProviderEntity {
};
exports.ProviderEntity = ProviderEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ProviderEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 50,
        unique: true,
        enum: [
            'claude_code',
            'cursor',
            'claude_desktop',
            'openai',
            'gemini',
            'github_copilot',
        ],
    }),
    __metadata("design:type", String)
], ProviderEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, name: 'display_name' }),
    __metadata("design:type", String)
], ProviderEntity.prototype, "displayName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], ProviderEntity.prototype, "config", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => project_entity_1.ProjectEntity, (project) => project.provider),
    __metadata("design:type", Array)
], ProviderEntity.prototype, "projects", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ProviderEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ProviderEntity.prototype, "updatedAt", void 0);
exports.ProviderEntity = ProviderEntity = __decorate([
    (0, typeorm_1.Entity)('providers'),
    (0, typeorm_1.Index)(['name'], { unique: true })
], ProviderEntity);
//# sourceMappingURL=provider.entity.js.map