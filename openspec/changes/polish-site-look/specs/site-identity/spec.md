# Spec Delta

## Purpose

Keeps the look of the site consistent across every page and device, so that it reads as one finished piece of work.

## ADDED Requirements

### Requirement: Same typefaces everywhere
The site SHALL use one typeface for headings and one for other text, the same on every device, on every page and on the room's screens. Text SHALL be readable while the typefaces load, and their arrival SHALL NOT move the page's content.

#### Scenario: Two devices
- **WHEN** the text version is opened on a Windows computer and on an iPhone
- **THEN** headings and text are in the same two typefaces on both

#### Scenario: Slow connection
- **WHEN** a page is opened on a slow connection
- **THEN** its text can be read at once and does not jump when the typefaces arrive

### Requirement: Main actions look like buttons
Links to the resume, to email the owner, and to a project's demo and repository SHALL be shown as buttons, clearly different from links inside sentences. Each SHALL be at least 44 pixels high.

#### Scenario: Finding the resume
- **WHEN** a visitor scans the text version for the resume
- **THEN** it is a button and not one underlined link among many

### Requirement: One icon style
Icons SHALL be drawn in one style and SHALL look the same on every device. Emoji SHALL NOT be used as icons.

#### Scenario: Monitor desktop
- **WHEN** the monitor is opened on two different operating systems
- **THEN** its icons look the same on both

### Requirement: Header on every page outside the room
The text version, case study pages and the not-found page SHALL begin with a header showing the owner's name as a link to the home page, links to Projects, About, Experience and Contact, and a Resume button.

#### Scenario: Arriving on a case study
- **WHEN** a visitor opens a case study from a shared link
- **THEN** they can see whose site it is and reach the home page, the other projects and the contact details from the header

### Requirement: Footer on every page outside the room
The same pages SHALL end with a footer giving the owner's email, LinkedIn and GitHub links and the credits for third-party assets.

#### Scenario: End of a page
- **WHEN** a visitor reaches the bottom of a case study
- **THEN** the contact links and credits are there

### Requirement: Home page link preview
The home page SHALL declare a title, a description and a preview image for search engines and link previews.

#### Scenario: Sharing the portfolio
- **WHEN** the home page's address is pasted into an app that shows link previews
- **THEN** the preview shows the owner's name, tagline and a picture
