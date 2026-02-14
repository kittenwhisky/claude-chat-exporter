export declare class ExportHistoryEntity {
    id: string;
    project_path: string;
    export_format: string;
    export_mode: string;
    output_path: string;
    files_created: number;
    metadata: Record<string, any> | null;
    created_at: Date;
}
