export declare class DailyAggregationEntity {
    id: string;
    project_path: string;
    date: Date;
    prompt_count: number;
    session_count: number;
    topic_count: number;
    metadata: Record<string, any> | null;
    created_at: Date;
    updated_at: Date;
}
