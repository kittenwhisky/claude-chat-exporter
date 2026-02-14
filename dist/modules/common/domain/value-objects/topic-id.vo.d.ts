export declare class TopicId {
    private readonly value;
    private static readonly UUID_REGEX;
    constructor(value: string);
    static generate(): TopicId;
    static fromString(value: string): TopicId;
    toString(): string;
    equals(other: TopicId): boolean;
    private static isValidUuid;
}
