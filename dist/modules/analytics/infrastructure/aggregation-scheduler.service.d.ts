import { ConfigService } from '@nestjs/config';
import { AggregateByProjectUseCase } from '../application/aggregate-by-project.use-case';
export declare class AggregationSchedulerService {
    private readonly aggregateByProjectUseCase;
    private readonly configService;
    private readonly logger;
    private isEnabled;
    private outputPath;
    constructor(aggregateByProjectUseCase: AggregateByProjectUseCase, configService: ConfigService);
    aggregateByProject(): Promise<void>;
    enableScheduler(): void;
    disableScheduler(): void;
    setOutputPath(path: string): void;
    getStatus(): {
        enabled: boolean;
        outputPath: string;
    };
}
