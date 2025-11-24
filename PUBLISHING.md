# Publishing Guide

This document outlines the process for publishing the `@briangrober/seats-aero-client` package to npm.

## Prerequisites

Before publishing, ensure you have:

1. **npm Account** - Create one at [npmjs.com](https://www.npmjs.com/signup) if needed
2. **npm CLI Access** - Run `npm login` to authenticate
3. **Proper Permissions** - You must have publish rights to the `@briangrober` scope
4. **Git Repository** - All changes should be committed (optional but recommended)

## Pre-Publish Checklist

Before publishing a new version, complete this checklist:

### 1. Code Quality Checks

Run all quality checks to ensure the package is ready:

```bash
# Type check
npm run type-check

# Lint code
npm run lint

# Run tests
npm run test

# Check test coverage
npm run test:coverage
```

All checks should pass with:
- No TypeScript errors
- No ESLint errors
- All tests passing
- >95% code coverage maintained

### 2. Update Version Number

Follow [Semantic Versioning](https://semver.org/) (MAJOR.MINOR.PATCH):

- **MAJOR** (1.0.0) - Breaking changes that are not backwards compatible
- **MINOR** (0.1.0) - New features that are backwards compatible
- **PATCH** (0.1.1) - Bug fixes that are backwards compatible

Update the version using npm:

```bash
# For a patch release (0.1.0 -> 0.1.1)
npm version patch

# For a minor release (0.1.0 -> 0.2.0)
npm version minor

# For a major release (0.1.0 -> 1.0.0)
npm version major
```

Or manually edit `package.json` and update the version field.

### 3. Update CHANGELOG.md

Add a new section to `CHANGELOG.md` documenting all changes:

```markdown
## [X.Y.Z] - YYYY-MM-DD

### Added
- New features

### Changed
- Changes to existing features

### Deprecated
- Features that will be removed in future versions

### Removed
- Features that were removed

### Fixed
- Bug fixes

### Security
- Security improvements

[X.Y.Z]: https://github.com/briangrober/seats-aero-client-package/releases/tag/vX.Y.Z
```

### 4. Update README.md (if needed)

Ensure README.md reflects:
- Current version number in badges
- Latest API changes
- New features or examples
- Updated usage instructions

### 5. Build the Package

Generate fresh distribution files:

```bash
npm run build
```

Verify the build output:
- `dist/index.js` - ESM JavaScript bundle
- `dist/index.d.ts` - TypeScript type definitions
- `dist/index.js.map` - Source maps

### 6. Test the Package Locally

Create a test tarball to verify what will be published:

```bash
# Create tarball (dry run - doesn't create file)
npm pack --dry-run

# Or create actual tarball for testing
npm pack
```

Verify the tarball contents include:
- `dist/` directory with all built files
- `README.md`
- `LICENSE`
- `CHANGELOG.md`
- `package.json`

**Test the tarball in a separate project:**

```bash
# In a test directory
mkdir test-install
cd test-install
npm init -y
npm install /path/to/briangrober-seats-aero-client-X.Y.Z.tgz

# Test the import
node -e "import('@briangrober/seats-aero-client').then(console.log)"
```

## Publishing to npm

### Automated Publishing (Recommended)

The `prepublishOnly` script automatically runs before publishing:

```bash
npm publish
```

This will:
1. Run `type-check`
2. Run `lint`
3. Run `test`
4. Run `build`
5. Publish to npm registry

### Manual Publishing Steps

If you need more control:

```bash
# 1. Ensure you're logged in
npm whoami

# 2. Run pre-publish checks
npm run type-check
npm run lint
npm run test

# 3. Build the package
npm run build

# 4. Publish to npm
npm publish
```

### Publishing a Beta/Pre-release Version

For beta or pre-release versions:

```bash
# Update version to beta
npm version prerelease --preid=beta
# Example: 0.1.0 -> 0.1.1-beta.0

# Publish with beta tag
npm publish --tag beta
```

Users can install beta versions with:

```bash
npm install @briangrober/seats-aero-client@beta
```

## Post-Publish Verification

After publishing, verify the package:

### 1. Check npm Registry

Visit the package page:
- https://www.npmjs.com/package/@briangrober/seats-aero-client

Verify:
- Version number is correct
- README displays properly
- Package size is reasonable
- All files are included

### 2. Test Installation

In a new directory, test installation:

```bash
mkdir verify-install
cd verify-install
npm init -y
npm install @briangrober/seats-aero-client

# Verify the installation
node -e "import('@briangrober/seats-aero-client').then(m => console.log(Object.keys(m)))"
```

### 3. Create GitHub Release

Create a release on GitHub:

1. Go to https://github.com/briangrober/seats-aero-client-package/releases/new
2. Create a new tag: `vX.Y.Z` (matching the package version)
3. Release title: `vX.Y.Z`
4. Copy the CHANGELOG entry for this version into the release notes
5. Publish release

### 4. Update Documentation

If you maintain external documentation:
- Update version numbers
- Add release notes
- Update migration guides (for breaking changes)

## Troubleshooting

### Common Issues

**"You do not have permission to publish"**
- Ensure you're logged in: `npm whoami`
- Verify you have access to the `@briangrober` scope
- Contact the scope owner for access

**"Version already exists"**
- You cannot republish the same version
- Increment the version number: `npm version patch`
- Publish again

**"Package size too large"**
- Check what's being included: `npm pack --dry-run`
- Verify `.npmignore` is excluding dev files
- Remove unnecessary files from the `files` array in `package.json`

**"Tests failing"**
- Run tests locally: `npm test`
- Fix failing tests before publishing
- Consider using `npm run test:coverage` to ensure coverage

**"TypeScript errors"**
- Run `npm run type-check` to see errors
- Fix all type errors before publishing
- Ensure `tsconfig.json` is properly configured

### Rolling Back a Published Version

If you published a broken version:

```bash
# Deprecate a specific version
npm deprecate @briangrober/seats-aero-client@X.Y.Z "This version has critical bugs, please upgrade to X.Y.Z+1"

# Unpublish (only within 72 hours)
npm unpublish @briangrober/seats-aero-client@X.Y.Z
```

**Note:** Unpublishing is discouraged. Instead, publish a patch version with fixes.

## Version Strategy

### Version Numbering

Current: `0.1.0` (Initial release)

**Pre-1.0.0 Releases:**
- Minor versions (0.x.0) may include breaking changes
- Patch versions (0.0.x) are for bug fixes only

**Post-1.0.0 Releases:**
- Major versions (x.0.0) for breaking changes
- Minor versions (0.x.0) for new features
- Patch versions (0.0.x) for bug fixes

### Release Cadence

- **Patch releases** - As needed for bug fixes
- **Minor releases** - Monthly or when significant features are ready
- **Major releases** - Only when breaking changes are necessary

## Maintenance

### Security Updates

For security vulnerabilities:

1. Fix the vulnerability
2. Run `npm audit` to verify
3. Publish a patch version immediately
4. Create a security advisory on GitHub
5. Notify users via GitHub release notes

### Deprecation Process

When deprecating features:

1. Add deprecation warnings in code
2. Document in CHANGELOG under "Deprecated"
3. Wait at least one minor version
4. Remove in next major version

## Additional Resources

- [npm Publishing Guide](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [npm CLI Documentation](https://docs.npmjs.com/cli/)

## Support

For questions or issues with publishing:
- Open an issue: https://github.com/briangrober/seats-aero-client-package/issues
- Email: brian@example.com (update with actual email)
