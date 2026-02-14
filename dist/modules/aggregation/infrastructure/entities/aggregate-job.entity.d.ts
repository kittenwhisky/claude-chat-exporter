import { ProjectEntity } from '../../../projects/infrastructure/entities/project.entity';
import { AggregateResultEntity } from './aggregate-result.entity';
export declare enum AggregateJobStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed"
}
export declare class AggregateJobEntity {
    id: string;
    projectId: string;
    status: AggregateJobStatus;
    scheduledAt: Date;
    startedAt: Date;
    completedAt: Date;
    errorMessage: string;
    config: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    project: ProjectEntity;
    results: AggregateResultEntity[];
}
