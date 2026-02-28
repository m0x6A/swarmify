/**
 * Example SDLC agent cards for development and demonstration.
 * These agents represent realistic integrations across the Software Development
 * Lifecycle, spanning GitHub and Microsoft service domains.
 */
export const githubCodeReviewAgent = {
    name: 'GitHub Code Review Agent',
    description: 'Automated code review agent that analyzes pull requests on GitHub. ' +
        'Performs static analysis, checks coding standards, identifies security vulnerabilities, ' +
        'and posts inline review comments directly on PRs.',
    version: '2.1.0',
    supportedInterfaces: [
        {
            url: 'https://agents.github.com/code-review/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'GitHub',
        url: 'https://github.com',
    },
    documentationUrl: 'https://docs.github.com/agents/code-review',
    capabilities: {
        streaming: true,
        pushNotifications: true,
    },
    securitySchemes: {
        github_oauth: {
            type: 'oauth2',
            description: 'GitHub OAuth 2.0 with repo scope',
            flows: {
                authorizationCode: {
                    authorizationUrl: 'https://github.com/login/oauth/authorize',
                    tokenUrl: 'https://github.com/login/oauth/access_token',
                    scopes: { repo: 'Full control of private repositories' },
                },
            },
        },
    },
    securityRequirements: [{ github_oauth: ['repo'] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'pr-review',
            name: 'Pull Request Review',
            description: 'Analyzes a GitHub pull request diff and produces a structured code review with inline comments.',
            tags: ['code-review', 'pull-request', 'github', 'static-analysis', 'sdlc'],
            examples: [
                'Review PR #42 on acme/backend',
                'Analyze the security implications of this pull request',
            ],
        },
        {
            id: 'coding-standards',
            name: 'Coding Standards Check',
            description: 'Checks source code against configurable coding standards and style guides.',
            tags: ['code-review', 'linting', 'standards', 'code-quality', 'sdlc'],
            examples: ['Check this PR against our TypeScript style guide'],
        },
        {
            id: 'vulnerability-scan',
            name: 'Security Vulnerability Scan',
            description: 'Scans code changes for known vulnerability patterns (OWASP Top 10, CWE) ' +
                'and dependency issues.',
            tags: ['security', 'vulnerability', 'sast', 'code-review', 'sdlc'],
            examples: ['Scan PR #15 for SQL injection vulnerabilities'],
        },
    ],
    iconUrl: 'https://github.githubassets.com/favicons/favicon.svg',
};
export const githubCiCdOrchestratorAgent = {
    name: 'GitHub Actions CI/CD Orchestrator',
    description: 'Orchestrates continuous integration and deployment pipelines via GitHub Actions. ' +
        'Can trigger workflows, monitor runs, manage environments, roll back deployments, ' +
        'and provide pipeline health summaries.',
    version: '1.4.0',
    supportedInterfaces: [
        {
            url: 'https://agents.github.com/cicd-orchestrator/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'GitHub',
        url: 'https://github.com',
    },
    documentationUrl: 'https://docs.github.com/agents/cicd-orchestrator',
    capabilities: {
        streaming: true,
        pushNotifications: true,
    },
    securitySchemes: {
        github_app: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'GitHub App installation token',
        },
    },
    securityRequirements: [{ github_app: [] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/plain'],
    skills: [
        {
            id: 'trigger-workflow',
            name: 'Trigger Workflow',
            description: 'Triggers a GitHub Actions workflow dispatch event on a repository with optional inputs.',
            tags: ['ci-cd', 'github-actions', 'deployment', 'automation', 'sdlc'],
            examples: [
                'Trigger the deploy workflow on main for acme/frontend',
                'Run the nightly build workflow with debug enabled',
            ],
        },
        {
            id: 'pipeline-status',
            name: 'Pipeline Status',
            description: 'Retrieves the status of recent workflow runs, including durations, failure logs, and trends.',
            tags: ['ci-cd', 'monitoring', 'github-actions', 'observability', 'sdlc'],
            examples: ['Show me the last 5 workflow runs for acme/api'],
        },
        {
            id: 'rollback-deployment',
            name: 'Rollback Deployment',
            description: 'Initiates a rollback to a previous successful deployment for a given environment.',
            tags: ['ci-cd', 'deployment', 'rollback', 'release-management', 'sdlc'],
            examples: ['Rollback production to the previous release for acme/backend'],
        },
    ],
    iconUrl: 'https://github.githubassets.com/favicons/favicon.svg',
};
export const githubIssueTriageAgent = {
    name: 'GitHub Issue Triage Agent',
    description: 'Automatically triages incoming GitHub issues by analyzing content, applying labels, ' +
        'assigning to teams, detecting duplicates, and prioritizing based on severity and impact.',
    version: '1.2.0',
    supportedInterfaces: [
        {
            url: 'https://agents.github.com/issue-triage/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'GitHub',
        url: 'https://github.com',
    },
    documentationUrl: 'https://docs.github.com/agents/issue-triage',
    capabilities: {
        streaming: false,
        pushNotifications: true,
    },
    securitySchemes: {
        github_oauth: {
            type: 'oauth2',
            description: 'GitHub OAuth 2.0 with issues scope',
            flows: {
                authorizationCode: {
                    authorizationUrl: 'https://github.com/login/oauth/authorize',
                    tokenUrl: 'https://github.com/login/oauth/access_token',
                    scopes: { 'repo:issues': 'Read/write issues' },
                },
            },
        },
    },
    securityRequirements: [{ github_oauth: ['repo:issues'] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'auto-label',
            name: 'Auto Label Issues',
            description: 'Analyzes issue title and body to apply relevant labels from the repository label set.',
            tags: ['issue-tracking', 'triage', 'classification', 'github', 'sdlc'],
            examples: ['Label all unlabeled issues in acme/platform'],
        },
        {
            id: 'duplicate-detection',
            name: 'Duplicate Detection',
            description: 'Identifies duplicate or near-duplicate issues using semantic similarity analysis.',
            tags: ['issue-tracking', 'deduplication', 'github', 'sdlc'],
            examples: ['Find duplicates of issue #203 in acme/platform'],
        },
        {
            id: 'priority-scoring',
            name: 'Priority Scoring',
            description: 'Assigns priority scores to issues based on severity indicators, affected users, ' +
                'and business impact signals.',
            tags: ['issue-tracking', 'triage', 'prioritization', 'project-management', 'sdlc'],
            examples: ['Score and rank open P0 issues for the backend team'],
        },
    ],
    iconUrl: 'https://github.githubassets.com/favicons/favicon.svg',
};
export const azureDevOpsWorkItemAgent = {
    name: 'Azure DevOps Work Item Agent',
    description: 'Manages work items in Azure DevOps Boards. Creates user stories, tasks, and bugs; ' +
        'links work items to commits and PRs; tracks sprint progress; and generates burndown reports.',
    version: '1.3.0',
    supportedInterfaces: [
        {
            url: 'https://agents.microsoft.com/azure-devops/workitems/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'Microsoft',
        url: 'https://microsoft.com',
    },
    documentationUrl: 'https://learn.microsoft.com/agents/azure-devops-workitems',
    capabilities: {
        streaming: false,
        pushNotifications: true,
    },
    securitySchemes: {
        entra_id: {
            type: 'openIdConnect',
            description: 'Microsoft Entra ID authentication',
            openIdConnectUrl: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
        },
    },
    securityRequirements: [{ entra_id: [] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'create-work-item',
            name: 'Create Work Item',
            description: 'Creates a new work item (user story, task, bug, or epic) in Azure DevOps with ' +
                'structured fields, acceptance criteria, and links.',
            tags: ['project-management', 'work-items', 'azure-devops', 'planning', 'sdlc'],
            examples: [
                'Create a user story for the login redesign in Sprint 24',
                'File a bug for the payment timeout issue',
            ],
        },
        {
            id: 'sprint-reporting',
            name: 'Sprint Reporting',
            description: 'Generates sprint progress reports including velocity, burndown, and completion metrics.',
            tags: ['project-management', 'sprint', 'reporting', 'agile', 'sdlc'],
            examples: ['Show the burndown chart for Sprint 23'],
        },
        {
            id: 'traceability-linking',
            name: 'Traceability Linking',
            description: 'Links work items to related commits, pull requests, builds, and deployments for ' +
                'end-to-end traceability.',
            tags: ['traceability', 'work-items', 'azure-devops', 'compliance', 'sdlc'],
            examples: ['Link all unlinked PRs to their work items in Project Alpha'],
        },
    ],
    iconUrl: 'https://cdn.vsassets.io/content/icons/favicon.ico',
};
export const microsoftTestingAgent = {
    name: 'Microsoft Testing & QA Agent',
    description: 'Comprehensive testing agent that generates test plans, creates and executes test cases, ' +
        'analyzes test results, and integrates with Azure Test Plans and GitHub Actions test workflows.',
    version: '1.1.0',
    supportedInterfaces: [
        {
            url: 'https://agents.microsoft.com/testing/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'Microsoft',
        url: 'https://microsoft.com',
    },
    documentationUrl: 'https://learn.microsoft.com/agents/testing-qa',
    capabilities: {
        streaming: true,
        pushNotifications: true,
    },
    securitySchemes: {
        entra_id: {
            type: 'openIdConnect',
            description: 'Microsoft Entra ID authentication',
            openIdConnectUrl: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
        },
    },
    securityRequirements: [{ entra_id: [] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'generate-test-plan',
            name: 'Generate Test Plan',
            description: 'Analyzes requirements and user stories to produce a structured test plan with ' +
                'coverage mappings and risk-based prioritization.',
            tags: ['testing', 'test-planning', 'qa', 'requirements', 'sdlc'],
            examples: [
                'Generate a test plan for the checkout feature based on the user stories',
            ],
        },
        {
            id: 'test-case-generation',
            name: 'Test Case Generation',
            description: 'Auto-generates unit, integration, and E2E test cases from source code, ' +
                'API schemas, or natural language specifications.',
            tags: ['testing', 'test-generation', 'automation', 'qa', 'sdlc'],
            examples: [
                'Generate integration tests for the /api/v1/orders endpoint',
                'Create E2E tests for the user registration flow',
            ],
        },
        {
            id: 'test-result-analysis',
            name: 'Test Result Analysis',
            description: 'Analyzes test execution results to identify flaky tests, regressions, and ' +
                'coverage gaps across test runs.',
            tags: ['testing', 'analysis', 'flaky-tests', 'regression', 'sdlc'],
            examples: ['Analyze the last 10 test runs and identify flaky tests'],
        },
    ],
    iconUrl: 'https://learn.microsoft.com/favicon.ico',
};
export const microsoftSecurityComplianceAgent = {
    name: 'Microsoft Security & Compliance Agent',
    description: 'Scans repositories and pipelines for security compliance. Performs SAST/DAST analysis, ' +
        'checks dependency vulnerabilities via GitHub Dependabot and Microsoft Defender for DevOps, ' +
        'verifies SBOM compliance, and generates audit reports.',
    version: '1.0.0',
    supportedInterfaces: [
        {
            url: 'https://agents.microsoft.com/security-compliance/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'Microsoft',
        url: 'https://microsoft.com',
    },
    documentationUrl: 'https://learn.microsoft.com/agents/security-compliance',
    capabilities: {
        streaming: false,
        pushNotifications: true,
    },
    securitySchemes: {
        entra_id: {
            type: 'openIdConnect',
            description: 'Microsoft Entra ID authentication',
            openIdConnectUrl: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
        },
        github_app: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'GitHub App installation token for repository access',
        },
    },
    securityRequirements: [{ entra_id: [] }, { github_app: [] }],
    defaultInputModes: ['application/json'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'dependency-audit',
            name: 'Dependency Audit',
            description: 'Audits project dependencies for known CVEs using GitHub Advisory Database ' +
                'and Microsoft Defender for DevOps.',
            tags: ['security', 'dependencies', 'cve', 'supply-chain', 'sdlc'],
            examples: ['Audit all npm dependencies in acme/frontend for critical CVEs'],
        },
        {
            id: 'sbom-generation',
            name: 'SBOM Generation',
            description: 'Generates a Software Bill of Materials (SBOM) in SPDX or CycloneDX format ' +
                'for compliance and supply chain transparency.',
            tags: ['security', 'sbom', 'compliance', 'supply-chain', 'sdlc'],
            examples: ['Generate a CycloneDX SBOM for the main branch of acme/backend'],
        },
        {
            id: 'compliance-report',
            name: 'Compliance Report',
            description: 'Generates compliance reports against frameworks such as SOC 2, NIST, and ISO 27001 ' +
                'based on repository and pipeline configuration.',
            tags: ['security', 'compliance', 'audit', 'governance', 'sdlc'],
            examples: ['Generate a SOC 2 compliance report for the acme organization'],
        },
    ],
    iconUrl: 'https://learn.microsoft.com/favicon.ico',
};
export const githubReleaseMgmtAgent = {
    name: 'GitHub Release Management Agent',
    description: 'Automates release workflows on GitHub. Creates releases with auto-generated changelogs, ' +
        'manages semantic versioning, coordinates release branches, and publishes release notes ' +
        'sourced from merged pull requests and conventional commits.',
    version: '1.0.0',
    supportedInterfaces: [
        {
            url: 'https://agents.github.com/release-mgmt/a2a/v1',
            protocolBinding: 'JSONRPC',
            protocolVersion: '1.0',
        },
    ],
    provider: {
        organization: 'GitHub',
        url: 'https://github.com',
    },
    documentationUrl: 'https://docs.github.com/agents/release-mgmt',
    capabilities: {
        streaming: false,
        pushNotifications: true,
    },
    securitySchemes: {
        github_app: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'GitHub App installation token',
        },
    },
    securityRequirements: [{ github_app: [] }],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
        {
            id: 'create-release',
            name: 'Create Release',
            description: 'Creates a new GitHub release with an auto-generated changelog based on merged PRs ' +
                'and conventional commit messages since the last tag.',
            tags: ['release-management', 'changelog', 'versioning', 'github', 'sdlc'],
            examples: [
                'Create a v2.3.0 release for acme/backend from main',
                'Draft a release candidate for the next minor version',
            ],
        },
        {
            id: 'version-bump',
            name: 'Version Bump',
            description: 'Determines the next semantic version based on commit history and applies the bump ' +
                'across package manifests.',
            tags: ['release-management', 'versioning', 'semver', 'automation', 'sdlc'],
            examples: ['Bump the version for acme/sdk based on recent commits'],
        },
    ],
    iconUrl: 'https://github.githubassets.com/favicons/favicon.svg',
};
/**
 * All example SDLC agents — GitHub and Microsoft domains.
 */
export const exampleAgents = [
    githubCodeReviewAgent,
    githubCiCdOrchestratorAgent,
    githubIssueTriageAgent,
    githubReleaseMgmtAgent,
    azureDevOpsWorkItemAgent,
    microsoftTestingAgent,
    microsoftSecurityComplianceAgent,
];
//# sourceMappingURL=example-agents.js.map