"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('app', () => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    aggregation: {
        enabled: process.env.AGGREGATION_ENABLED === 'true',
        outputPath: process.env.AGGREGATION_OUTPUT_PATH || './aggregated',
        schedule: process.env.AGGREGATION_SCHEDULE || '*/5 * * * *',
    },
    claude: {
        homePath: process.env.CLAUDE_HOME,
    },
}));
//# sourceMappingURL=app.config.js.map