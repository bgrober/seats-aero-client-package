# Contributing to @briangrober/seats-aero-client

Thank you for your interest in contributing to the Seats.aero SDK! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:

1. A clear, descriptive title
2. Steps to reproduce the issue
3. Expected behavior vs. actual behavior
4. Your environment (Node.js version, OS, etc.)
5. Code samples if applicable

### Suggesting Enhancements

Enhancement suggestions are welcome! Please open an issue with:

1. A clear description of the enhancement
2. Use cases that would benefit from it
3. Potential implementation approach (optional)

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following the coding standards below
3. **Add tests** for new functionality
4. **Update documentation** as needed
5. **Run the test suite** to ensure everything passes
6. **Submit a pull request**

## Development Setup

### Prerequisites

- Node.js >= 18
- npm or yarn
- Git

### Setup Steps

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/seats-aero-client-package.git
cd seats-aero-client-package

# Install dependencies
npm install

# Create a .env file with your API key for testing
cp .env.example .env
# Edit .env and add your SEATS_API_KEY

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

## Coding Standards

### TypeScript

- Use TypeScript for all source code
- Maintain strict type safety
- Export types for public APIs
- Use interfaces for object shapes
- Use type aliases for unions and complex types

### Code Style

We use ESLint and Prettier for code formatting:

```bash
# Format code
npm run format

# Check formatting
npm run format:check

# Lint
npm run lint

# Fix linting issues
npm run lint:fix
```

### Naming Conventions

- **Files**: kebab-case (e.g., `cached-search.ts`)
- **Classes**: PascalCase (e.g., `SeatsAeroClient`)
- **Functions/Methods**: camelCase (e.g., `cachedSearch`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_TIMEOUT`)
- **Interfaces/Types**: PascalCase (e.g., `CachedSearchParams`)

### Comments

- Use JSDoc comments for public APIs
- Include `@param`, `@returns`, and `@example` tags
- Write clear inline comments for complex logic
- Keep comments up to date with code changes

Example:

```typescript
/**
 * Search for award availability using cached data
 *
 * @param params - Search parameters
 * @returns Paginated availability results
 *
 * @example
 * ```typescript
 * const results = await client.cachedSearch({
 *   originAirport: 'LAX',
 *   destinationAirport: 'NRT',
 *   cabinClass: 'business',
 * });
 * ```
 */
async cachedSearch(params: CachedSearchParams): Promise<CachedSearchResponse> {
  // Implementation
}
```

## Testing

### Writing Tests

- Write tests using Jest
- Aim for >80% code coverage
- Test both success and error cases
- Mock external API calls
- Use descriptive test names

Example:

```typescript
describe('SeatsAeroClient', () => {
  describe('cachedSearch', () => {
    it('should return availability results for valid search', async () => {
      // Test implementation
    });

    it('should throw SeatsAeroAuthError for invalid API key', async () => {
      // Test implementation
    });

    it('should validate search parameters', async () => {
      // Test implementation
    });
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Documentation

### README Updates

When adding new features, update:

- Feature list
- API method documentation
- Examples in Quick Start
- TypeScript types section

### Examples

When adding significant features:

1. Create a new example in `examples/`
2. Document it in `examples/README.md`
3. Add comprehensive comments
4. Test the example works end-to-end

### JSDoc

All public APIs must have:

- Clear description
- `@param` tags for parameters
- `@returns` tag for return values
- `@example` with working code samples
- `@throws` for expected errors

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions/updates

### Commit Messages

Use conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test additions/updates
- `chore`: Maintenance tasks

Examples:

```
feat(client): add support for filtering by carrier
fix(validation): handle null values in date fields
docs(readme): update installation instructions
test(client): add tests for error handling
```

### Pull Request Process

1. **Update your fork** with the latest from `main`
2. **Create a feature branch** from `main`
3. **Make your changes** with clear, focused commits
4. **Run all checks** (tests, linting, type checking)
5. **Update documentation** as needed
6. **Push to your fork** and create a pull request
7. **Address review feedback** promptly

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring

## Testing
- [ ] Tests pass locally
- [ ] Added new tests for changes
- [ ] Updated existing tests

## Documentation
- [ ] Updated README if needed
- [ ] Added/updated JSDoc comments
- [ ] Added/updated examples if needed

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex areas
- [ ] No new warnings generated
```

## Release Process

(For maintainers)

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Run `npm run prepublishOnly` to verify
4. Commit changes
5. Create git tag: `git tag v0.x.0`
6. Push: `git push && git push --tags`
7. Publish: `npm publish`

## Questions?

If you have questions:

1. Check existing issues
2. Review the [README](./README.md)
3. Open a new issue with the "question" label

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Thank You!

Your contributions help make this SDK better for everyone. Thank you for taking the time to contribute!
