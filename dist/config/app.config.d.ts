declare const _default: (() => {
    nodeEnv: string;
    port: number;
    aggregation: {
        enabled: boolean;
        outputPath: string;
        schedule: string;
    };
    claude: {
        homePath: string | undefined;
    };
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    nodeEnv: string;
    port: number;
    aggregation: {
        enabled: boolean;
        outputPath: string;
        schedule: string;
    };
    claude: {
        homePath: string | undefined;
    };
}>;
export default _default;
