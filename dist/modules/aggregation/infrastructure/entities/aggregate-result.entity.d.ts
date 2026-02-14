import { AggregateJobEntity } from './aggregate-job.entity';
import { ProjectEntity } from '../../../projects/infrastructure/entities/project.entity';
export declare enum AggregateFormat {
    MARKDOWN = "markdown",
    JSON = "json",
    TXT = "txt"
}
export declare class AggregateResultEntity {
    id: string;
    jobId: string;
    projectId: string;
    filePath: string;
    format: AggregateFormat;
    promptCount: number;
    sessionCount: number;
    createdAt: Date;
    job: AggregateJobEntity;
    project: ProjectEntity;
}
