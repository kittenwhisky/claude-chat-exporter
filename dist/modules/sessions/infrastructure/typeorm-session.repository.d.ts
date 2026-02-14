import { Repository } from 'typeorm';
import { SessionEntity } from '../../../database/entities/session.entity';
import { ISessionRepository } from '../domain/session.repository.interface';
import { Session } from '../domain/session.entity';
import { SessionId } from '../../common/domain/value-objects';
import { SessionMapper } from './session.mapper';
export declare class TypeOrmSessionRepository implements ISessionRepository {
    private readonly repository;
    private readonly mapper;
    constructor(repository: Repository<SessionEntity>, mapper: SessionMapper);
    save(session: Session): Promise<void>;
    findById(id: SessionId): Promise<Session | null>;
    findByProjectPath(path: string): Promise<Session[]>;
    findByDateRange(start: Date, end: Date): Promise<Session[]>;
    findAll(): Promise<Session[]>;
    delete(id: SessionId): Promise<void>;
    exists(id: SessionId): Promise<boolean>;
    count(): Promise<number>;
}
