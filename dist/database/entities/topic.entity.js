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
exports.TopicEntity = void 0;
const typeorm_1 = require("typeorm");
const prompt_entity_1 = require("./prompt.entity");
let TopicEntity = class TopicEntity {
};
exports.TopicEntity = TopicEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid'),
    __metadata("design:type", String)
], TopicEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    __metadata("design:type", String)
], TopicEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    __metadata("design:type", String)
], TopicEntity.prototype, "project_path", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { nullable: true }),
    __metadata("design:type", Object)
], TopicEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)('integer', { default: 0 }),
    __metadata("design:type", Number)
], TopicEntity.prototype, "prompt_count", void 0);
__decorate([
    (0, typeorm_1.Column)('timestamp', { nullable: true }),
    __metadata("design:type", Object)
], TopicEntity.prototype, "last_active_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], TopicEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], TopicEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => prompt_entity_1.PromptEntity, (prompt) => prompt.topics),
    __metadata("design:type", Array)
], TopicEntity.prototype, "prompts", void 0);
exports.TopicEntity = TopicEntity = __decorate([
    (0, typeorm_1.Entity)('topics'),
    (0, typeorm_1.Index)(['name', 'project_path'], { unique: true })
], TopicEntity);
//# sourceMappingURL=topic.entity.js.map