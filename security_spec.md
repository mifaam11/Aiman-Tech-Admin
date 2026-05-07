# Firebase Security Specification - Aiman Tech Dashboard

## Data Invariants
1. A **User** profile must have a valid role (`admin`, `editor`, `viewer`).
2. A **Blog Post** must be associated with a valid `authorId` that matches the creator's UID.
3. Only **Admins** can modify user roles or site settings.
4. **Editors** can create and update blog posts.
5. **Viewers** can only read published blog posts.

## The "Dirty Dozen" Payloads (Attacker Strategy)

1. **Identity Spoofing**: Attempt to create a user profile with `role: 'admin'` as a non-admin.
2. **Ghost Field Injection**: Add `isVerified: true` to a blog post to bypass internal checks.
3. **Privilege Escalation**: Update own role from `editor` to `admin`.
4. **Orphaned Write**: Create a blog post with a fake `authorId`.
5. **Resource Poisoning**: Inject a 1MB string into the blog `title` field.
6. **State Shortcutting**: Change a post status from `draft` to `published` without being the author or an admin.
7. **PII Leak**: Attempt to list all users as a `viewer`.
8. **Setting Hijack**: Update `maintenanceMode` as an `editor`.
9. **Timestamp Spoofing**: Provide a future `createdAt` date from the client.
10. **Query Scrape**: Try to fetch all draft posts from other authors as a `viewer`.
11. **ID Poisoning**: Use a 2KB string for a blog post document ID.
12. **Double-Delete**: Attempt to delete another author's post.

## Test Runner Plan
We will use `DRAFT_firestore.rules` and verify against these scenarios.
