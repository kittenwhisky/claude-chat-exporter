import { Repository } from 'typeorm';
import { PromptEntity } from '../../../database/entities/prompt.entity';
import { IPromptRepository } from '../domain/prompt.repository.interface';
import { Prompt } from '../domain/prompt.entity';
import { PromptId, SessionId } from '../../common/domain/value-objects';
import { PromptMapper } from './prompt.mapper';
export declare class TypeOrmPromptRepository implements IPromptRepository {
    private readonly repository;
    private readonly mapper;
    constructor(repository: Repository<PromptEntity>, mapper: PromptMapper);
    save(prompt: Prompt): Promise<void>;
    saveMany(prompts: Prompt[]): Promise<void>;
    findById(id: PromptId): Promise<Prompt | null>;
    findBySessionId(sessionId: SessionId): Promise<Prompt[]>;
    findByDateRange(start: Date, end: Date): Promise<Prompt[]>;
    search(query: string, limit: number): Promise<Prompt[]>;
    count(): Promise<number>;
    countBySessionId(sessionId: SessionId): Promise<number>;
}
