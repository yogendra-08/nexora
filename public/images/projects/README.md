# Project screenshots

Drop screenshots here, one folder per project, named after the project `slug`
(the lowercase, hyphenated repo name used in the URL), e.g.

    public/images/projects/civicpulse-ai/01-dashboard.png
    public/images/projects/civicpulse-ai/02-report-form.png

Then reference them in `src/data/projects.json`:

    "screenshots": [
      "/images/projects/civicpulse-ai/01-dashboard.png",
      { "src": "/images/projects/civicpulse-ai/02-report-form.png", "alt": "Report form", "caption": "Citizens file a report" }
    ]

Until a project has screenshots, NEXORA shows generated cover art instead.
