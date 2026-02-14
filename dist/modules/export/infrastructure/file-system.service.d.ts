export declare class FileSystemService {
    ensureDirectory(dirPath: string): Promise<void>;
    writeFile(filePath: string, content: string): Promise<void>;
    readFile(filePath: string): Promise<string>;
    exists(filePath: string): Promise<boolean>;
    listFiles(dirPath: string, extension?: string): Promise<string[]>;
}
