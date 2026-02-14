import { CommandRunner } from 'nest-commander';
import { AggregateByProjectUseCase } from '../../analytics/application/aggregate-by-project.use-case';
import { AggregationSchedulerService } from '../../analytics/infrastructure/aggregation-scheduler.service';
interface AggregateOptions {
    output?: string;
    append?: boolean;
    schedule?: boolean;
    disable?: boolean;
    status?: boolean;
}
export declare class AggregateCommand extends CommandRunner {
    private readonly aggregateUseCase;
    private readonly schedulerService;
    private readonly logger;
    constructor(aggregateUseCase: AggregateByProjectUseCase, schedulerService: AggregationSchedulerService);
    run(passedParams: string[], options: AggregateOptions): Promise<void>;
    parseOutput(val: string): string;
    parseNoAppend(): boolean;
    parseSchedule(): boolean;
    parseDisable(): boolean;
    parseStatus(): boolean;
}
export {};
