# RideBoard Frontend Specification

## Purpose
Authoritative frontend blueprint for RideBoard.
Defines screens, UX behavior, and data usage.

---

# Navigation

Bottom Tabs:
- Feed
- Create Ride
- Notifications
- Profile

---

# Feed Screen (Local)

Behavior:
- Requests foreground location
- Reverse-geocodes once to city/state (OSM)
- Displays rides in same city/state
- Shows: “Rides near {City, State}”

No radius search in MVP.

---

# RideEvent Detail Screen

Displays:
- Title & description
- Host profile (avatar from provider OR placeholder)
- Meetup Time
- Kickstand Up Time
- End Time
- Location (tap → Apple/Google Maps)
- Rules
- RSVP buttons
- Check-in button
- Discussion
- Report button

---

# Profile Screen

Displays:
- Display name
- Avatar (Firebase provider photo if available)
- Placeholder if none
- Hosted rides
- Attended rides
- Report button

No image upload in MVP.

FUTURE:
- Custom avatar upload

---

# Create / Edit RideEvent Screen

- Single shared screen and form
- Mode determined by rideEventId
- Validates meetup < kickoff < end
- No cover photo upload
- Uses placeholder cover image

---

# Check-in UX

```mermaid
flowchart TD
  A[Ride Detail] --> B{Checked in?}
  B -->|No| C[Show Check-in Button]
  B -->|Yes| D[Show Confirmed State]
````

---

# Rating UX

```mermaid
flowchart TD
  A[Ride Completed] --> B[Rating Prompt]
  B --> C{Checked in?}
  C -->|Yes| D[Rating Form]
  C -->|No| E[No Rating Access]
```

Rules:

* Overall rating REQUIRED
* Category ratings optional
* Clear disclaimer that rating applies to host

---

# Discussion UX

* Chronological DiscussionEntries
* Inline edit for author
* Edited indicator

FUTURE IDEA:

* Pinned discussion entry

---

# Report UX (MVP)

Available on:

* RideEvent page
* Profile page

Flow:

1. Tap “Report”
2. Select category
3. Optional description
4. Submit
5. Toast confirmation

No moderation UI in frontend.

---

# Image Strategy (MVP)

* Profile avatar:

  * Use Firebase provider photo if available
  * Else show generated placeholder (initials)
* RideEvent cover:

  * Static placeholder image
* No uploads

FUTURE:

* Avatar uploads
* Ride cover uploads
* Rider photo gallery

---

# Reusable Components

* RideEventCard
* RideEventForm
* RsvpButtonGroup
* CheckInButton
* RatingStars
* DiscussionEntryItem
* ProfileAvatar
* ReportModal

---

# State Management

* Centralized API services
* TanStack Query recommended
* Invalidate cache after:

  * RSVP
  * Check-in
  * Rating
  * Report submission
  * Ride updates

---

# i18n

* English
* Spanish
* Vietnamese
* No hardcoded text

---

# FUTURE IDEAS

* Radius search
* Nearby ride alerts
* Group chat
* Direct messages
* Safety prompts
* Discussion pinning
* Image uploads

---

# Documentation Discipline

Any frontend change requires updating:

* README
* projectspec-frontend.md
* Coordination with backend if DTO changes

```

---

✅ Your specs are now fully updated with:
- Reporting system (MVP-ready)
- Image strategy (cost-controlled)
- Clean future expansion path

---

