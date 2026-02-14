"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const prompt_entity_1 = require("../../database/entities/prompt.entity");
const typeorm_prompt_repository_1 = require("./infrastructure/typeorm-prompt.repository");
const prompt_mapper_1 = require("./infrastructure/prompt.mapper");
let PromptsModule = class PromptsModule {
};
exports.PromptsModule = PromptsModule;
exports.PromptsModule = PromptsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([prompt_entity_1.PromptEntity])],
        providers: [
            prompt_mapper_1.PromptMapper,
            {
                provide: 'IPromptRepository',
                useClass: typeorm_prompt_repository_1.TypeOrmPromptRepository,
            },
        ],
        exports: ['IPromptRepository'],
    })
], PromptsModule);
//# sourceMappingURL=prompts.module.js.map