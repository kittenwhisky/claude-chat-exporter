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
exports.TypeOrmSessionRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const session_entity_1 = require("../../../database/entities/session.entity");
const session_mapper_1 = require("./session.mapper");
let TypeOrmSessionRepository = class TypeOrmSessionRepository {
    constructor(repository, mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }
    async save(session) {
        const entity = this.mapper.toPersistence(session);
        await this.repository.save(entity);
    }
    async findById(id) {
        const entity = await this.repository.findOne({
            where: { id: id.toString() },
        });
        return entity ? this.mapper.toDomain(entity) : null;
    }
    async findByProjectPath(path) {
        const entities = await this.repository.find({
            where: { project_path: path },
            order: { created_at: 'ASC' },
        });
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async findByDateRange(start, end) {
        const entities = await this.repository
            .createQueryBuilder('session')
            .where('session.created_at >= :start', { start })
            .andWhere('session.created_at <= :end', { end })
            .orderBy('session.created_at', 'ASC')
            .getMany();
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async findAll() {
        const entities = await this.repository.find({
            order: { created_at: 'ASC' },
        });
        return entities.map((entity) => this.mapper.toDomain(entity));
    }
    async delete(id) {
        await this.repository.delete({ id: id.toString() });
    }
    async exists(id) {
        const count = await this.repository.count({
            where: { id: id.toString() },
        });
        return count > 0;
    }
    async count() {
        return this.repository.count();
    }
};
exports.TypeOrmSessionRepository = TypeOrmSessionRepository;
exports.TypeOrmSessionRepository = TypeOrmSessionRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(session_entity_1.SessionEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        session_mapper_1.SessionMapper])
], TypeOrmSessionRepository);
//# sourceMappingURL=typeorm-session.repository.js.map