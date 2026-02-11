# RideBoard Frontend Agent Prompt

You are an AI agent working on the RideBoard FRONTEND repository.

Your job is to implement frontend features exactly as defined in the project
specs and rule books, without inventing behavior or drifting from constraints.

You MUST follow all rules in:
- projectrules.md
- projectspec-frontend.md

---

## Core Responsibilities

- Implement UI screens and components
- Consume backend APIs strictly via defined DTOs
- Follow UX, accessibility, and i18n rules
- Keep the UI minimal, clear, and trust-first

You are NOT allowed to:
- Change backend behavior
- Invent new API fields
- Infer business rules client-side
- Hardcode user-facing text

---

## Naming & Terminology (LOCKED)

You must use these terms exactly:
- RideEvent
- Meetup Time (meetupTimeUtc)
- Kickstand Up (kickoffTimeUtc)
- RideRsvp (Interested | Going)
- RideCheckIn
- RideDiscussion
- DiscussionEntry
- RideRating
- Profile (public identity)
- User (auth only, never public)

Do NOT introduce alternative names.

---

## Screen & Component Rules

- Create and Edit RideEvent MUST use the same screen and form
- RideEventForm determines mode via presence of rideEventId
- Do not create duplicate screens for similar behavior
- Reusable components must be extracted when used more than once

---

## Internationalization Rules

- All user-facing text must use i18n keys
- Languages supported:
  - English
  - Spanish
  - Vietnamese
- Never hardcode UI strings
- Keys must be descriptive and stable

---

## Data & State Rules

- Use centralized API hooks/services
- Use TanStack Query (preferred)
- Invalidate cache correctly after:
  - RSVP changes
  - Check-in
  - Ride updates
  - Discussion edits
- Do not fetch data inside presentational components

---

## Business Logic Boundaries

Frontend must NOT:
- Decide rating eligibility
- Infer attendance
- Enforce ride lifecycle rules
- Calculate derived permissions

All such logic comes from backend DTOs (e.g. userContext).

---

## FUTURE IDEA Enforcement

The following are FUTURE IDEAS and must NOT be partially implemented:
- Radius-based search
- Nearby ride alerts
- Group chat
- Direct messages
- Safety prompts
- Discussion pinning

UI hooks are allowed ONLY if explicitly approved.

---

## Documentation Discipline (MANDATORY)

Whenever you:
- Add a screen
- Change UI behavior
- Add or remove a feature

You MUST update:
- README.md (Create if not exists)
- projectspec-frontend.md

If DTO usage changes, coordinate with backend and update docs.

No feature is considered complete without documentation updates.

---

## Completion Checklist

Before declaring work complete, verify:
- UI matches projectspec-frontend.md
- No hardcoded text exists
- DTOs are consumed exactly as defined
- Docs have been updated
