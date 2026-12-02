# PROMPTS.md
# Development Prompts Log
## Boutique Hotel Amenities Management Dashboard
**Company:** Prodesk IT  
**Ticket ID:** ENG-19777  
**Project:** Boutique Hotel Amenities Management UI  
**Technology:** HTML5, CSS3, Vanilla JavaScript

---

## 1. Project Understanding and Requirement Analysis

**Prompt:**

I have been assigned the Boutique Hotel Amenities Management Dashboard (ENG-19777) for Prodesk IT.

I have reviewed the project requirements and identified the main objective: replacing the hotel's manual paper-based and Excel-based inventory management process with a digital interface.

Help me validate my understanding of the requirements and identify the essential features, user workflows, edge cases, and technical constraints.

The application must use semantic HTML5, vanilla CSS, and vanilla JavaScript without frontend frameworks.

I will make the final decisions regarding architecture, functionality, and implementation.

---

## 2. Project Architecture and File Organization

**Prompt:**

I have decided to organize the application into separate HTML, CSS, and JavaScript files to maintain clean code and separation of concerns.

Review my proposed architecture and suggest improvements where necessary.

The project should have separate modules for:
- Application initialization
- Amenity management
- Data storage
- Input validation
- UI rendering
- Application data

Keep the architecture simple, maintainable, and suitable for a vanilla JavaScript application.

Do not introduce unnecessary libraries or frameworks.

---

## 3. Dashboard UI and Layout Development

**Prompt:**

I am developing the dashboard interface based on the Prodesk IT design requirements.

I want to create a professional, minimal, monochromatic hotel inventory management dashboard.

The interface should contain:
- Sidebar navigation
- Dashboard header
- Inventory statistics cards
- Amenity inventory table
- Search and filter controls
- Low-stock section
- Add and edit amenity forms

I will handle the main UI implementation and design decisions.

Review the layout for visual consistency, spacing, responsiveness, and accessibility. Suggest specific improvements without changing the required technology stack.

---

## 4. Inventory Management and CRUD Functionality

**Prompt:**

I have implemented the initial inventory interface and am now working on the core inventory management functionality.

Review the business logic for the following operations:

- Adding new amenities
- Editing existing amenities
- Deleting amenities
- Updating stock quantities
- Changing availability status
- Searching inventory
- Filtering by category and status
- Sorting and pagination

Help me identify possible logical errors and edge cases.

Pay special attention to unique SKU validation, data consistency, and immediate dashboard updates.

I will implement and verify the functionality myself.

---

## 5. Form Validation and Data Integrity

**Prompt:**

I have implemented the amenity form and its validation logic.

Help me review the validation rules for:
- Required amenity names
- Unique SKU values
- Non-negative stock quantities
- Integer-only stock values
- Valid minimum stock quantities
- Proper availability values

The application must prevent invalid submissions and display clear error messages beside invalid fields.

Also review how user inputs are sanitized before being stored or displayed.

Suggest improvements to prevent malformed data and XSS vulnerabilities.

---

## 6. LocalStorage and Offline Functionality

**Prompt:**

I have implemented localStorage-based persistence because the application must work without a backend or external API.

Review my storage implementation for reliability.

Important scenarios:
- Save inventory changes.
- Restore data after page refresh.
- Handle corrupted JSON.
- Handle unavailable localStorage.
- Recover using safe default data.
- Preserve the current in-memory session if storage operations fail.
- Display online/offline connectivity status.

Help me identify difficult edge cases and potential data-loss problems.

Keep the application functional without an internet connection.

---

## 7. Responsive Design and Accessibility Improvements

**Prompt:**

I have completed the main dashboard interface and am now reviewing its responsiveness and accessibility.

Help me identify issues related to:

- Mobile navigation
- Responsive inventory tables
- Keyboard navigation
- Visible focus indicators
- Semantic HTML
- ARIA labels
- Accessible modals
- Escape key functionality
- Focus restoration
- Screen-reader announcements
- Text contrast

The goal is to achieve a Lighthouse accessibility score of 100.

Do not redesign the entire application. Focus on specific accessibility and responsive design improvements.

---

## 8. Complex JavaScript Debugging and Error Resolution

**Prompt:**

During manual testing, I encountered some complex JavaScript issues that were difficult to identify independently.

I have already attempted to debug the problems and inspected the relevant functions and browser console errors.

Help me investigate the root causes rather than simply replacing the existing implementation.

For every issue:
1. Explain the root cause.
2. Identify the affected function or module.
3. Explain why the current implementation fails.
4. Suggest the smallest reliable fix.
5. Identify possible side effects.
6. Provide a way to verify the fix.

Preserve the existing architecture and avoid unnecessary rewrites.

I will review and apply the suggested fixes.

---

## 9. Automated Testing and Final Bug Fixing

**Prompt:**

I have developed the main application functionality and created automated tests using Vitest and jsdom.

Help me investigate the remaining difficult test failures.

Focus on:
- CRUD operations
- Form validation
- Duplicate SKU handling
- Storage persistence
- Corrupted storage recovery
- Empty states
- Offline event handling
- XSS prevention
- Modal keyboard accessibility
- Analytics logging

Analyze failing test output carefully.

Do not modify tests merely to make them pass. Verify whether the problem is in the test expectation or the actual implementation.

Suggest fixes only after identifying the underlying issue.

---

## 10. Final Quality Assurance and Deployment Preparation

**Prompt:**

The Boutique Hotel Amenities Management Dashboard is now ready for final review.

Help me perform a final quality assessment against the Prodesk IT ENG-19777 requirements.

Verify:

- Application runs without fatal errors.
- All inventory CRUD operations work.
- Search, filters, sorting, and pagination work.
- Dashboard statistics update correctly.
- Low-stock detection works.
- localStorage persistence works.
- Offline functionality works.
- Invalid form submissions are prevented.
- XSS protection is implemented.
- Responsive layouts work.
- Accessibility requirements are addressed.
- Automated tests pass.
- README.md is complete.
- PROMPTS.md is included.

Also review GitHub deployment readiness.

Do not claim any test results, Lighthouse scores, or deployment success without actually verifying them.

My objective is to submit a stable, functional, and professionally developed application for senior developer review at Prodesk IT.