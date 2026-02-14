import { PromptEntity } from './prompt.entity';
export declare class TopicEntity {
    id: string;
    name: string;
    project_path: string;
    description: string | null;
    prompt_count: number;
    last_active_at: Date | null;
    created_at: Date;
    updated_at: Date;
    prompts: PromptEntity[];
}
