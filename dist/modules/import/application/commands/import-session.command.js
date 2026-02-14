"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportSessionCommand = void 0;
class ImportSessionCommand {
    constructor(projectPath, recursive = true, force = false, continueOnError = true) {
        this.projectPath = projectPath;
        this.recursive = recursive;
        this.force = force;
        this.continueOnError = continueOnError;
    }
}
exports.ImportSessionCommand = ImportSessionCommand;
//# sourceMappingURL=import-session.command.js.map