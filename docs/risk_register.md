# Risk Register

| ID | Risk | Likelihood | Impact | Risk Level | Mitigation |
|----|------|----------|--------|----------|----------|
| R1 | Database connection failure prevents application access | Medium | High | High | Use environment-variable validation, connection testing, and backups. |
| R2 | Bugs introduced during development break existing functionality | Medium | Medium | Medium | Maintain automated test suite (73 tests) and run tests before merges. |
| R3 | Insufficient test coverage leaves defects undiscovered | Low | Medium | Low | Maintain coverage above 90% and add tests for uncovered paths. |
| R4 | Data loss due to accidental database deletion | Low | High | High | Regular database backups and migration scripts. |
| R5 | Third-party package vulnerabilities | Medium | Medium | Medium | Run `npm audit` and update dependencies regularly. |
