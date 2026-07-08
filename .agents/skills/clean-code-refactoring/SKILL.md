---
name: clean-code-refactoring
description: Rules and guidelines for writing clean code, reviewing code, and refactoring existing code to improve maintainability and readability.
---

# Clean Code, Code Review, and Refactoring Guidelines

When you are asked to review code, refactor code, or write new code, adhere to the following principles.

## 1. Clean Code Principles
- **Meaningful Names**: Use descriptive and unambiguous names for variables, methods, and classes. Avoid abbreviations or single-letter variables (except for standard loop counters). Names should reveal intent.
- **Functions Should Do One Thing**: A function or method should have only one reason to change (Single Responsibility Principle). Keep them small and focused.
- **Don't Repeat Yourself (DRY)**: Extract duplicated logic into reusable functions or base classes.
- **Comments as a Last Resort**: Code should ideally be self-documenting. Use comments to explain *why* something is done, not *what* is being done. Avoid redundant or outdated comments.
- **Fail Fast**: Validate inputs and preconditions early in a method. Throw exceptions immediately rather than letting invalid state propagate.

## 2. Refactoring Guidelines
- **Preserve Behavior**: Refactoring must not change the observable behavior of the code. Ensure tests pass before and after refactoring (or manually verify if tests are absent).
- **Step-by-Step Approach**: 
  1. Identify code smells (e.g., long methods, large classes, duplicated code, primitive obsession).
  2. Apply safe, incremental transformations (e.g., Extract Method, Extract Class, Rename Variable).
  3. Simplify complex conditionals (e.g., using early returns, polymorphism, or extracting conditions into well-named boolean variables/methods).
- **Boy Scout Rule**: Always leave the code a little cleaner than you found it.

## 3. Code Review Guidelines
- **Constructive Feedback**: Point out issues clearly and suggest actionable improvements. Focus on the code, not the author.
- **Focus Areas**:
  - **Correctness**: Does the code do what it's supposed to do? Are edge cases handled?
  - **Readability**: Is the code easy to understand? Are naming conventions followed?
  - **Architecture**: Does it adhere to the project's architectural guidelines (e.g., Clean Architecture layer rules)? Are dependencies injected correctly?
  - **Performance/Security**: Are there obvious performance bottlenecks, resource leaks, or security flaws (e.g., missing validation)?
- **Praise Good Work**: Acknowledge well-written code, clever solutions, or good refactoring efforts.
