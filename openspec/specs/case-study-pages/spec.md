# case-study-pages Specification

## Purpose

Gives every project a dedicated, linkable page that explains the problem, the owner's role, the approach and the result.

## Requirements

### Requirement: Page per project
Every project SHALL have its own URL showing its title, cover image, stack, role, problem, approach, result and any links.

#### Scenario: Opening a shared link
- **WHEN** a visitor opens a case study URL directly
- **THEN** that project's content is shown without first visiting another page

#### Scenario: Unknown project
- **WHEN** a visitor opens a case study URL that matches no project
- **THEN** a not-found page is shown with a link back to the portfolio

### Requirement: Link preview
Each case study page SHALL declare its own title, description and preview image for search engines and link previews.

#### Scenario: Sharing a case study
- **WHEN** a case study URL is pasted into an app that shows link previews
- **THEN** the preview shows that project's title, summary and cover image
