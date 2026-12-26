# Contributing to ReCA

Thank you for your interest in contributing! This document provides guidelines for contributing to ReCA (React Clean Architecture).

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check the existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the problem
- **Expected behavior** vs **actual behavior**
- **Code samples** that demonstrate the issue
- **Environment details** (Node.js version, npm version, OS)

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Clear description** of the enhancement
- **Use cases** and why it would be useful
- **Possible implementation** approach (if you have ideas)

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following our coding standards
3. **Test your changes** by running `npm test`
4. **Commit your changes** using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation changes
   - `chore:` for maintenance tasks
   - `refactor:` for code refactoring
5. **Push to your fork** and submit a pull request

## Development Setup

### Prerequisites

- Node.js 24.15+ (24.x) or 26.x for the workspace tools and test runner.
- npm with the shared `package-lock.json`. The full suite uses React 19; PR checks also exercise `useStore` with React 16.8, 17 and 18.

### Setup Steps

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/reca.git
cd reca

# Install dependencies
npm ci

# Lint both packages, type-check, test and build the library
npm run check
```

## Coding Standards

This project uses @labeg/code-style for linting. Key principles:

### Code Style

- **Line length**: Maximum 120 characters
- **Indentation**: 4 spaces
- **Quotes**: Use double quotes `"` or template literals `` ` ``
- **Semicolons**: Always use semicolons
- **Braces**: Always use braces for control structures
- **Clean Architecture**: Keep stores, services, and components separated

### Example

```typescript
// Good - Clean Store
export class TodoStore extends AutoStore {
    public todos: string[] = [];

    public addTodo(todo: string): void {
        this.todos.push(todo);
    }
}

// Bad - Logic in component
const Component = () => {
    const [todos, setTodos] = useState([]);
    // Don't put business logic here
};
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: add support for new ESLint rule
fix: correct TypeScript configuration issue
docs: update README with new examples
chore: upgrade dependencies
```

## Testing

Before submitting your PR:

```bash
# Run the local CI checks from the repository root after npm ci
npm run check

# Verify the documentation site and search index separately
npm run build -w packages/reca-docs

# Check for security vulnerabilities
npm audit
```

`npm run lint` never edits files. Use `npm run lint:fix` for automatic fixes.
`npm run check` lints both workspaces, type-checks and tests the library, then runs `npm run test:package`.
The package check verifies versions, builds the library and checks the installed archive. Use `npm run coverage` for LCOV.

## Review Process

1. **Automated checks** run on every PR (tests, linting, security)
2. **Manual review** by maintainers
3. **Feedback** may be provided - please address comments
4. **Approval** - once approved, your PR will be merged

## Release Process

Releases are automated:

1. Maintainer merges PR to `main`
2. Version is bumped automatically
3. Changelog is generated
4. Package is published to npm
5. GitHub release is created

## Questions?

- Open an issue with the `question` label
- Check existing issues and discussions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to ReCA! 🎉
