export declare class PromptId {
    private readonly value;
    private static readonly UUID_REGEX;
    constructor(value: string);
    static generate(): PromptId;
    static fromString(value: string): PromptId;
    toString(): string;
    equals(other: PromptId): boolean;
    private static isValidUuid;
}
