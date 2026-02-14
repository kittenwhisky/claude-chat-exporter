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
exports.SessionRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const session_entity_1 = require("../../../../database/entities/session.entity");
const session_mapper_1 = require("../session.mapper");
let SessionRepository = class SessionRepository {
    constructor(sessionRepo, mapper) {
        this.sessionRepo = sessionRepo;
        this.mapper = mapper;
    }
    async save(session) {
        let sessionEntity = await this.sessionRepo.findOne({
            where: { id: session.id.toString() },
        });
        if (sessionEntity) {
            sessionEntity = Object.assign(sessionEntity, this.mapper.toPersistence(session));
        }
        else {
            sessionEntity = this.mapper.toPersistence(session);
        }
        await this.sessionRepo.save(sessionEntity);
    }
    async findById(id) {
        const entity = await this.sessionRepo.findOne({
            where: { id: id.toString() },
        });
        return entity ? this.mapper.toDomain(entity) : null;
    }
    async findByProjectPath(projectPath) {
        const sessions = await this.sessionRepo
            .createQueryBuilder('session')
            .where('session.project_path = :path', { path: projectPath })
            .orderBy('session.start_time', 'DESC')
            .getMany();
        return sessions.map((entity) => this.mapper.toDomain(entity));
    }
    async findByDateRange(start, end) {
        const sessions = await this.sessionRepo
            .createQueryBuilder('session')
            .where('session.start_time >= :start', { start })
            .andWhere('session.start_time <= :end', { end })
            .orderBy('session.start_time', 'DESC')
            .getMany();
        return sessions.map((entity) => this.mapper.toDomain(entity));
    }
    async findAll() {
        const sessions = await this.sessionRepo.find({
            order: { created_at: 'DESC' },
        });
        return sessions.map((entity) => this.mapper.toDomain(entity));
    }
    async delete(id) {
        const result = await this.sessionRepo.delete(id.toString());
        if (result.affected === 0) {
            throw new Error('Session not found');
        }
    }
    async exists(id) {
        const count = await this.sessionRepo.count({
            where: { id: id.toString() },
        });
        return count > 0;
    }
    async count() {
        return await this.sessionRepo.count();
    }
};
exports.SessionRepository = SessionRepository;
exports.SessionRepository = SessionRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(session_entity_1.SessionEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        session_mapper_1.SessionMapper])
], SessionRepository);
//# sourceMappingURL=session.repository.js.map