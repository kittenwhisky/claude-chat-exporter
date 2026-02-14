import { SessionEntity } from '../../../database/entities/session.entity';
import { Session } from '../domain/session.entity';
export declare class SessionMapper {
    toPersistence(session: Session): SessionEntity;
    toDomain(entity: SessionEntity): Session;
}
