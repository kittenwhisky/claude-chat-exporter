import { Message } from './claude-prompt-exporter-v1';
export interface ParsedBlock {
    type: 'user' | 'thinking' | 'insight' | 'task' | 'file_action' | 'agent_response' | 'bash_command';
    content: string;
    timestamp: string;
    isError?: boolean;
}
export declare class MermaidDiagramGenerator {
    generateMermaidDiagram(messages: Message[]): string;
    private parseMessages;
    private extractStructuredBlocks;
    private extractFilename;
    private truncateContent;
    private getModelEmoji;
    private escapeMermaidContent;
    private generateSequenceDiagram;
}
