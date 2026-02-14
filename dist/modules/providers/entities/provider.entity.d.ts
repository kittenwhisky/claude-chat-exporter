import { ProjectEntity } from '../../projects/infrastructure/entities/project.entity';
export type ProviderType = 'claude_code' | 'cursor' | 'claude_desktop' | 'openai' | 'gemini' | 'github_copilot';
export declare class ProviderEntity {
    id: string;
    name: ProviderType;
    displayName: string;
    config: Record<string, any>;
    projects: ProjectEntity[];
    createdAt: Date;
    updatedAt: Date;
}
