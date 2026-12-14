# visit-analytics Specification

## Purpose

Tells the owner whether people visit the portfolio and which pages they view.

## Requirements

### Requirement: Visit counts
The deployed site SHALL record page views that the owner can read per page. It SHALL NOT track clicks, downloads or other individual actions.

#### Scenario: Viewing a page
- **WHEN** a visitor views a page on the live site
- **THEN** the view appears in the owner's visit statistics
