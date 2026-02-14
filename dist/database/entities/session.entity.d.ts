import { PromptEntity } from './prompt.entity';
export declare class SessionEntity {
    id: string;
    project_path: string;
    start_time: Date;
    end_time: Date | null;
    prompt_count: number;
    code_files_count: number;
    metadata: Record<string, any> | null;
    created_at: Date;
    updated_at: Date;
    prompts: PromptEntity[];
}
