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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeOrmPromptRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const prompt_entity_1 = require("../../../database/entities/prompt.entity");
const prompt_mapper_1 = require("./prompt.mapper");
let TypeOrmPromptRepository = class TypeOrmPromptRepository {
    constructor(repository, mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }
    async save(prompt) {
        const entity = this.mapper.toPersistence(prompt);
        await this.repository.save(entity);
    }
    async saveMany(prompts) {
        const entities = prompts.map((prompt) => this.mapper.toPersistence(prompt));
        await this.repository.save(entities);
    }
    async findById(id) {
        const entity = await this.repository.findOne({
            where: { id: id.toString() },
        });
        return entity ? this.mapper.toDomain(entity) : null;
    }
    async findBySessionId(sessionId) {
        const entities = await this.repository.find({
            where: { session_id: sessionId.toString() },
            order: { timestamp: 'ASC' },
        });
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async findByDateRange(start, end) {
        const entities = await this.repository
            .createQueryBuilder('prompt')
            .where('prompt.timestamp >= :start', { start })
            .andWhere('prompt.timestamp <= :end', { end })
            .orderBy('prompt.timestamp', 'ASC')
            .getMany();
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async search(query, limit) {
        const entities = await this.repository
            .createQueryBuilder('prompt')
            .where('prompt.content ILIKE :query', { query: `%${query}%` })
            .orderBy('prompt.timestamp', 'DESC')
            .limit(limit)
            .getMany();
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async count() {
        return this.repository.count();
    }
    async countBySessionId(sessionId) {
        return this.repository.count({
            where: { session_id: sessionId.toString() },
        });
    }
};
exports.TypeOrmPromptRepository = TypeOrmPromptRepository;
exports.TypeOrmPromptRepository = TypeOrmPromptRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(prompt_entity_1.PromptEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        prompt_mapper_1.PromptMapper])
], TypeOrmPromptRepository);
//# sourceMappingURL=typeorm-prompt.repository.js.map