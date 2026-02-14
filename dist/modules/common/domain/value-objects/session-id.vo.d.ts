export declare class SessionId {
    private readonly value;
    private static readonly UUID_REGEX;
    constructor(value: string);
    static generate(): SessionId;
    static fromString(value: string): SessionId;
    toString(): string;
    equals(other: SessionId): boolean;
    private static isValidUuid;
}
