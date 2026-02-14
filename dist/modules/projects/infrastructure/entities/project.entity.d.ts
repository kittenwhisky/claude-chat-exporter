import { SessionEntity } from '../../../sessions/infrastructure/entities/session.entity';
import { AggregateJobEntity } from '../../../aggregation/infrastructure/entities/aggregate-job.entity';
import { ConversationEntity } from '../../../import/cursor/entities/conversation.entity';
import { ProviderEntity } from '../../../providers/entities/provider.entity';
export declare class ProjectEntity {
    id: string;
    path: string;
    name: string;
    encodedPath: string;
    providerId: string;
    provider: ProviderEntity;
    projectType: string;
    firstSeen: Date;
    lastUpdated: Date;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    sessions: SessionEntity[];
    conversations: ConversationEntity[];
    aggregateJobs: AggregateJobEntity[];
}
