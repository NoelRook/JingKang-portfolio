---
title: Ascenda Hotel Booking
summary: A full-stack hotel booking platform, from destination search to payment, built by a team of seven.
stack: [TypeScript, Node.js, Express, PostgreSQL, React, AWS, GCP]
cover: /projects/ascenda-hotel.png
coverAlt: Cover for Ascenda Hotel Booking, showing a hotel at night with lit windows
role: Backend lead in a team of seven
order: 3
---

## Problem

Booking a hotel looks simple, but the backend has to keep accounts secure, handle guests who never sign up, and stay correct when several people book at the same moment. This was a seven-person course project at SUTD, from July to August 2025.

## Approach

I led the backend, and worked on booking, accounts and payment.

- **Clear layers.** Authentication, business logic and database access are kept apart, so each can be tested and changed alone.
- **Security.** Role-based access control, JWT authentication and single-use email verification links.
- **Safe bookings.** Database transactions that retry when two requests conflict.
- **Testing.** Unit, integration and database robustness tests for the booking and user routes.
- **Teamwork.** I defined the database schemas, managed the Git workflow and code reviews, and set up a shared test environment on GCP, so teammates did not each need their own setup.

## Result

A working platform covering search, hotel filtering, room details, booking, accounts and payment, with confirmation emails for both account holders and guests.
