import { Repository } from 'typeorm';
import { SessionEntity } from '../../../../database/entities/session.entity';
import { ISessionRepository } from '../../domain/session.repository.interface';
import { Session } from '../../domain/session.entity';
import { SessionMapper } from '../session.mapper';
import { SessionId } from '../../../common/domain/value-objects';
export declare class SessionRepository implements ISessionRepository {
    private readonly sessionRepo;
    private readonly mapper;
    constructor(sessionRepo: Repository<SessionEntity>, mapper: SessionMapper);
    save(session: Session): Promise<void>;
    findById(id: SessionId): Promise<Session | null>;
    findByProjectPath(projectPath: string): Promise<Session[]>;
    findByDateRange(start: Date, end: Date): Promise<Session[]>;
    findAll(): Promise<Session[]>;
    delete(id: SessionId): Promise<void>;
    exists(id: SessionId): Promise<boolean>;
    count(): Promise<number>;
}
