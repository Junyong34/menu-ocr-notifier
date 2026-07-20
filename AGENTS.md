# AGENTS.md

## Commands
- **Build**: `pnpm build` (compiles TypeScript to ./dist)
- **Lint**: `pnpm lint` or `pnpm lint:fix`
- **Format**: `pnpm format`
- **Test**: `pnpm test` (runs test script), `pnpm test:slack` (Slack integration test), `pnpm test:menu-delivery`, `pnpm test:scheduler`
- **Dev**: `pnpm dev` (starts ts-node-dev with hot reload)
- **Start**: `pnpm start` (runs compiled ./dist/index.js)

## Architecture
- **Node.js/Express/TypeScript** application for OCR-based menu notification system
- **Services**: image processing, menu parsing (Gemini API), notifications (Slack)
- **Structure**: src/ contains modules/ (workflow and scheduler), controllers/, services/, routes/, scripts/, types/
- **Scheduler**: Uses node-cron for automated daily menu notifications (weekdays at 6 AM)
- **Environment**: Requires .env file with API keys (GEMINI_API_KEY, SLACK_WEBHOOK_URL, IMAGE_API_URL, etc.)

## Code Style
- **TypeScript**: Strict mode enabled, target ESNEXT, commonjs modules
- **Prettier**: Single quotes, 2-space indentation, trailing commas, semi-colons, 80 char width
- **ESLint**: TypeScript recommended rules, no-console warnings, @typescript-eslint/no-explicit-any warnings
- **Imports**: ES6 imports, use esModuleInterop for CommonJS compatibility
- **Naming**: camelCase for variables/functions, PascalCase for types/classes
