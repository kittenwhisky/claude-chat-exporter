"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('database', () => {
    const dbEnabled = process.env.DATABASE_ENABLED !== 'false' && process.argv.includes('--db');
    if (!dbEnabled) {
        return {
            type: 'postgres',
            synchronize: false,
            logging: false,
            retryAttempts: 0,
            retryDelay: 0,
        };
    }
    const hasCredentials = process.env.DATABASE_HOST ||
        process.env.DATABASE_USERNAME ||
        process.env.DATABASE_PASSWORD;
    if (!hasCredentials) {
        throw new Error('Database connection requested but no credentials found.\n' +
            'Please set DATABASE_HOST, DATABASE_USERNAME, and DATABASE_PASSWORD in your environment or .env file.\n' +
            'Or run without --db flag to use CLI-only mode.');
    }
    return {
        type: 'postgres',
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT || '5432', 10),
        username: process.env.DATABASE_USERNAME || 'claude_exporter',
        password: process.env.DATABASE_PASSWORD || 'password',
        database: process.env.DATABASE_NAME || 'claude_exporter',
        autoLoadEntities: true,
        synchronize: false,
        logging: process.env.DATABASE_LOGGING === 'true',
        entities: ['dist/**/*.entity{.ts,.js}'],
        migrations: ['dist/database/migrations/*{.ts,.js}'],
        migrationsTableName: 'migrations',
    };
});
//# sourceMappingURL=database.config.js.map