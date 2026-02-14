import { PromptEntity } from '../../../database/entities/prompt.entity';
import { Prompt } from '../domain/prompt.entity';
export declare class PromptMapper {
    toPersistence(prompt: Prompt): PromptEntity;
    toDomain(entity: PromptEntity): Prompt;
    private mapRoleToEntity;
    private mapRoleFromEntity;
}
