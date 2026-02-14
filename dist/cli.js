#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const nest_commander_1 = require("nest-commander");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
async function bootstrap() {
    const useDatabase = process.argv.includes('--db');
    const isCliMode = process.argv.length > 2;
    if (!useDatabase && isCliMode) {
        const { bootstrap: noDbBootstrap } = await Promise.resolve().then(() => __importStar(require('./main-no-db')));
        await noDbBootstrap();
        return;
    }
    if (isCliMode) {
        await nest_commander_1.CommandFactory.run(app_module_1.AppModule, {
            logger: ['error', 'warn'],
            errorHandler: (error) => {
                const logger = new common_1.Logger('CLI');
                logger.error(error.message, error.stack);
                process.exit(1);
            },
        });
    }
    else {
        console.log('Claude Code Exporter v2.0.2');
        console.log('');
        console.log('Usage: claude-prompts [command] [options]');
        console.log('');
        console.log('Commands:');
        console.log('  export     Export Claude Code sessions (default)');
        console.log('  import     Import Claude Code sessions into database (requires --db)');
        console.log('  aggregate  Aggregate all prompts by project');
        console.log('');
        console.log('Options:');
        console.log('  --db       Enable database features (required for import command)');
        console.log('');
        console.log('Run "claude-prompts [command] --help" for command-specific options');
    }
}
bootstrap().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=main.js.map