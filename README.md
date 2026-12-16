# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.33.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Deploying to GitHub Pages

The `main` branch is deployed automatically to GitHub Pages by the workflow in `.github/workflows/deploy.yml`. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. The configured custom domain is `buckme.vc`; HTTPS becomes available after GitHub validates its DNS.

The app uses hash-based routes so direct links and page refreshes work on GitHub Pages. The frontend can be hosted independently, but authentication and banking features require the backend API; the local development proxy (`localhost:8089`) is not available on the public site.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
