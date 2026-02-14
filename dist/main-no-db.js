#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const claude_prompt_exporter_v1_1 = require("./lib/claude-prompt-exporter-v1");
async function bootstrap() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        console.log('Claude Code Exporter v2.0.3 (No-DB Mode)');
        console.log('');
        console.log('Usage: claude-prompts [project-path] [options]');
        console.log('');
        console.log('Commands available in no-db mode:');
        console.log('  export     Export Claude Code sessions (default)');
        console.log('  aggregate  Aggregate all prompts by project');
        console.log('');
        console.log('Options:');
        console.log('  --prompts      Export prompts only (default)');
        console.log('  --outputs      Export outputs only');
        console.log('  --full         Export full conversation');
        console.log('  --json         Export as JSON');
        console.log('  --markdown     Export as Markdown (default)');
        console.log('  --txt          Export as plain text');
        console.log('  --both         Export in both formats');
        console.log('  -o, --output   Output directory');
        console.log('  -v, --verbose  Verbose output');
        console.log('  --period       Filter by period (e.g., 7d, 2w, 3m)');
        console.log('  --aggregate    Enable aggregation mode');
        console.log('  --structured   Extract structured data (insights, tasks, etc.)');
        console.log('  --mermaid      Generate Mermaid sequence diagrams (.mmd files)');
        console.log('');
        console.log('Note: For database features, use --db flag with proper credentials');
        return;
    }
    let command = 'export';
    let projectPath = process.cwd();
    if (args[0] === 'export' || args[0] === 'aggregate') {
        command = args[0];
        if (command === 'export') {
            for (let i = 1; i < args.length; i++) {
                if (!args[i].startsWith('-')) {
                    projectPath = args[i];
                    break;
                }
            }
        }
    }
    else if (!args[0].startsWith('--')) {
        projectPath = args[0];
    }
    const options = {};
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--prompts')
            options.exportMode = 'prompts';
        else if (arg === '--outputs')
            options.exportMode = 'outputs';
        else if (arg === '--full')
            options.exportMode = 'full';
        else if (arg === '--json')
            options.exportFormat = 'json';
        else if (arg === '--markdown')
            options.exportFormat = 'markdown';
        else if (arg === '--txt')
            options.exportFormat = 'txt';
        else if (arg === '--both')
            options.exportFormat = 'both';
        else if (arg === '--aggregate')
            options.aggregate = true;
        else if (arg === '--structured')
            options.extractStructured = true;
        else if (arg === '--mermaid')
            options.generateMermaid = true;
        else if (arg === '--period' && i + 1 < args.length) {
            options.period = args[++i];
        }
        else if ((arg === '-o' || arg === '--output') && i + 1 < args.length) {
            options.outputDir = args[++i];
        }
        else if (arg === '-v' || arg === '--verbose')
            options.verbose = true;
    }
    if (command === 'aggregate') {
        options.aggregate = true;
    }
    try {
        const outputDir = options.outputDir ||
            (options.aggregate ? './aggregated-prompts' : './claude-prompts');
        if (options.aggregate) {
            const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1('.', options);
            const result = await exporter.aggregate(outputDir);
            console.log(`\nAggregated ${result.sessionsExported || 0} sessions (${result.totalMessages || 0} total prompts) from ${result.projectsProcessed || 0} projects to ${outputDir}/`);
        }
        else {
            const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(projectPath, options);
            const result = await exporter.export(outputDir);
            console.log(`\nExported ${result.sessionsExported || 0} sessions (${result.totalMessages || 0} total messages) to ${outputDir}/`);
        }
    }
    catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}
exports.bootstrap = bootstrap;
if (require.main === module) {
    bootstrap().catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=main-no-db.js.map