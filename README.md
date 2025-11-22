# CodeSonar: AI-Powered Repository Analysis

CodeSonar is a web application built with Next.js and Genkit that leverages the power of Google's Gemini models to perform in-depth analysis of code repositories. Users can submit a public GitHub repository URL or upload a file to receive a comprehensive breakdown of the project's architecture, complexity, tech stack, and potential improvements.

![CodeSonar Screenshot](https://storage.googleapis.com/stedi-assets/dev/codesonar-screenshot.png)

## Core Features

- **Automated Project Summary**: Get a high-level summary of any repository's purpose and functionality.
- **Tech Stack Identification**: Automatically detects the languages, frameworks, and libraries used.
- **Complexity Assessment**: Provides a complexity rating (Low, Medium, High) with a justification, helping you quickly gauge the effort required to understand a codebase.
- **Dependency Analysis**: Scans `package.json` and reports whether dependencies are up-to-date or outdated.
- **Bug & Vulnerability Detection**: Identifies potential bugs and security vulnerabilities with severity ratings and detailed descriptions.
- **Code Explanation**: Breaks down the code file-by-file, explaining the logic and purpose of each function and component.
- **Interactive Chat**:
    - **Project Q&A**: Ask high-level questions about the project's purpose, features, and architecture.
    - **Code Q&A**: Dive deep into the code by asking specific questions about functions, logic, or implementation details.
- **Visual Architecture Diagrams**: Generates high-level Application Architecture and UML Class diagrams in Mermaid syntax to visually represent the project structure.
- **Actionable Improvement Suggestions**: Offers concrete suggestions for improving code quality, performance, and security, complete with side-by-side code comparisons.

## Tech Stack

### Frontend
- **Framework**: Next.js (with React & TypeScript)
- **UI Components**: ShadCN UI
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod for validation
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js (via Next.js Server Actions)
- **AI Orchestration**: Genkit
- **AI Model**: Google Gemini
- **API Integration**: GitHub API for repository fetching

### Deployment
- **Hosting**: Firebase App Hosting (on Google Cloud)

## Getting Started

### Prerequisites

- Node.js (v20 or later)
- npm or yarn

### Environment Variables

Before running the application, you need to set up your environment variables. Create a file named `.env` in the root of the project and add the following keys:

```bash
# Your GitHub Personal Access Token for fetching repository data
GITHUB_TOKEN=ghp_...

# Your API key for the Google Gemini API
GEMINI_API_KEY=AIzaSy...
```

### Installation and Running the App

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application will now be running at [http://localhost:9002](http://localhost:9002).
