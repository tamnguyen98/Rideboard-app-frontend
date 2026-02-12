# RideBoard Frontend Rule Book

## Purpose
Build a clean, minimalist, trust-first ride event app. Prioritize clarity, safety, and speed over visual flash.

RideBoard is:
- Event-centric
- Trust-driven
- Mobile-first
- Accessibility-conscious

RideBoard is NOT:
- A social media app
- A real-time chat app
- A surveillance or background-tracking app

---

## Core Product Boundaries
- Primary entity is RideEvent
- Discussions are scoped to RideEvents
- No global chat rooms
- No direct messages in MVP
- Ratings are aggregated, not review-driven

---

## Naming & Terminology (Must Match Backend)
These names are LOCKED and must be used consistently.

- RideEvent: the ride event
- Meetup Time (UI): meetupTimeUtc
- Kickstand Up / KSU (UI): kickoffTimeUtc
- RideRsvp: intent only (Interested | Going)
- RideCheckIn: explicit confirmation of attendance
- Attendance: derived fact, never inferred
- RideDiscussion: discussion container per RideEvent
- DiscussionEntry: top-level discussion item
- RideRating: attendee rating for host
- RatingCategory:
  - Communication
  - PaceLeadership
  - Friendliness
  - Punctuality
- User: authentication/account only (never public)
- Profile: public rider identity

---

## DTO Contract Rules
- Frontend must consume DTOs exactly as defined by backend
- Do not invent fields locally
- Do not infer business rules client-side
- userContext fields are server-derived only
- All timestamps are ISO 8601 UTC strings
- Convert to local time only for display

---

## Internationalization (i18n) Rules
- Languages at launch:
  - English
  - Spanish
  - Vietnamese
- ALL user-facing text must live in centralized language JSON files
- No hardcoded user-facing strings in components
- Keys must be descriptive and stable

### Examples
Good:
- ride.checkin.promptTitle
- ride.time.kickoffLabel

Bad:
- okText
- button1

---

## UX Rules
- Touch targets must be large and accessible
- Primary actions must always be visible
- Meetup Time and Kickstand Up Time must be visually distinct
- Ride location must be tappable and open Apple Maps / Google Maps
- Errors must be visible and actionable
- Loading states must reflect real network state

---

## NEVER DO
- Small fonts or low contrast
- Tiny buttons
- Intrusive ads or popups
- Jargon-heavy UI text
- Force login on first open
- Complex animations on initial load
- Overload the home screen
- Hardcode user-facing text
- Fake loading delays
- Silent failures

---

## State Management
- API calls must be centralized (hooks or service layer)
- Prefer TanStack Query for caching
- Invalidate cache correctly after mutations
- No API calls inside presentational components

---

## FUTURE IDEA Rules
- FUTURE IDEA features must NOT be partially implemented
- UI hooks may exist only if they do not confuse users
- Maintain a clear FUTURE IDEA list in docs

Current FUTURE IDEAS:
- Nearby ride notifications via background location
- Group chat
- Direct messages
- Safety prompts via immobility detection
- Discussion replies and edit history

---

## Documentation Discipline (Mandatory)
Whenever frontend behavior changes:
- Update frontend README (create if missing)
- Update rideboard-frontend.md
- If DTOs changed, coordinate with backend and update `C:\Projects\rideboard\projectspec-backend.md`

### Pre-Task Orientation

Before starting any features or implementations, refer to `agent-timeline-tasks.md` to understand the current state of the project, the intended direction, and exactly where the last agent left off. If the file does not exist, create it and initialize it with the current date, time, and the primary objective.

### Log Maintenance (Strict Schema)

Every completed implementation or sub-task must be documented in `agent-timeline-tasks.md`. To maintain context window efficiency, use the following structure:

#### Entry Format:

```markdown
## [YYYY-MM-DD HH:MM] - [Feature/Task Name]
- **Status**: [COMPLETED | IN PROGRESS | BLOCKED]
- **Summary**: (1-2 sentences) Technical overview of what was implemented.
- **Issues/Blockers**: List any bugs encountered or external dependencies.
- **Next Steps (Context for Next Agent)**: Explicitly state what remains to be done and which file/function to touch next to continue progress.

```

Agents and developers must treat documentation as a first-class deliverable.
