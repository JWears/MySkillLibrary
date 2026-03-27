---
title: Code Review Checklist
category: code-quality
version: 1.0.0
tags: [code-review, pr, quality, best-practices]
---

# Guardrail: Code Review Checklist

## Purpose
Provide a standardized checklist for code reviews to ensure consistency, quality, and knowledge sharing across the team.

## Scope
Applies to:
- All pull requests
- All code changes (features, bug fixes, refactoring)
- All languages (TypeScript, C#, etc.)

## Before Requesting Review

### Author Checklist
- [ ] Code compiles without errors or warnings
- [ ] All tests pass locally
- [ ] Self-reviewed the diff for obvious issues
- [ ] PR description explains the "why" not just "what"
- [ ] Linked to relevant ticket/issue
- [ ] Added/updated tests for new functionality
- [ ] Updated documentation if needed

## Review Categories

### 1. Functionality
- [ ] Code does what the ticket/requirements specify
- [ ] Edge cases are handled
- [ ] Error scenarios return appropriate messages
- [ ] No obvious bugs or logic errors

### 2. Code Quality
- [ ] Code is readable and self-documenting
- [ ] Functions/methods are focused (single responsibility)
- [ ] No duplicated code (DRY principle)
- [ ] Appropriate abstraction level
- [ ] Magic numbers replaced with named constants
- [ ] No commented-out code

### 3. Naming
- [ ] Variable names describe their purpose
- [ ] Function names describe what they do
- [ ] Consistent naming conventions followed
- [ ] No abbreviations that aren't universally understood

### 4. Security
- [ ] No sensitive data in logs or error messages
- [ ] Input validation present
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] Authentication/authorization checks in place
- [ ] No hardcoded credentials or secrets

### 5. Performance
- [ ] No obvious N+1 query problems
- [ ] Appropriate caching considered
- [ ] No unnecessary database calls
- [ ] Large lists use pagination
- [ ] Async operations used appropriately

### 6. Testing
- [ ] Unit tests cover new functionality
- [ ] Tests are readable and maintainable
- [ ] Edge cases have test coverage
- [ ] Tests don't depend on external services
- [ ] Test names describe what they test

### 7. Error Handling
- [ ] Errors are caught at appropriate level
- [ ] Error messages are helpful for debugging
- [ ] Errors don't expose sensitive information
- [ ] Logging is sufficient for troubleshooting

## Copilot Guidance
When reviewing code or preparing PRs:
- Focus on readability and maintainability over cleverness
- Suggest breaking up large functions (>30 lines)
- Recommend extracting magic numbers to constants
- Point out missing error handling
- Suggest test cases for edge conditions
- Check for security vulnerabilities

## Review Etiquette

### For Reviewers
- Be constructive, not critical
- Explain the "why" behind suggestions
- Differentiate between blockers and suggestions
- Acknowledge good code, not just problems
- Respond within 24 hours

### For Authors
- Don't take feedback personally
- Respond to all comments
- Ask for clarification if needed
- Thank reviewers for their time

## Comment Prefixes
Use these prefixes to clarify intent:
- `[BLOCKER]` - Must be fixed before merge
- `[SUGGESTION]` - Nice to have, not required
- `[QUESTION]` - Need clarification
- `[NIT]` - Minor style/preference issue
- `[PRAISE]` - Acknowledging good work

## Anti-Patterns in Reviews
| Pattern | Problem | Better Approach |
|---------|---------|----------------|
| "This is wrong" | Not constructive | Explain why and suggest fix |
| Rubber-stamping | Misses issues | Take time to review properly |
| Style wars | Wastes time | Defer to linter/formatter |
| Scope creep | Delays merge | File separate tickets |
| Ghosting | Blocks author | Set review SLAs |
