# Master Engineering Policy — Safe Continuous Development, Zero Data Loss & Backward Compatibility

From this point forward, Sophisticated Work is considered a live SaaS application with real users and real production data. 
The platform will continue to evolve through frequent updates, bug fixes, new features, and performance improvements.
This application must now follow production software engineering standards.

## PRIMARY RULE
Under no circumstances should a deployment, feature update, refactor, or redesign delete, overwrite, corrupt, reset, or invalidate existing user data.
Every future change must preserve production data.
The application code may change. The database must remain intact.

## DATA SAFETY POLICY
Treat every deployment as a software update—not a new application.
Future deployments must never:
- Delete Firestore collections
- Rename collections without migration
- Reset the database
- Delete Storage files
- Reset Authentication users
- Remove workspace memberships
- Break document references
- Change document IDs
- Break existing URLs
- Remove production indexes

All existing users must continue using the application normally after every deployment.

## BACKWARD COMPATIBILITY
Every update must remain compatible with existing production data.
If a new feature requires additional fields, add new optional fields. Never require existing users to recreate data.
Old users must continue working without errors.

## DATABASE MIGRATIONS
Never perform destructive database changes.
If schema changes are required:
- Create migration scripts.
- Run migrations safely.
- Verify migration success.
- Rollback if necessary.
- Never delete old data during migration.

## FIRESTORE RULES
Every update must preserve Users, Workspaces, Projects, Tasks, Subtasks, Comments, Files, Folders, Notifications, Activity Logs, Automation Rules, AI History, Settings, Preferences, and Audit Logs. Never remove existing collections.

## FIREBASE AUTHENTICATION & STORAGE
- Preserve Accounts, Passwords, Email Verification, Workspace Memberships, Roles, Permissions, Sessions.
- Never delete uploaded files unless explicitly requested by the user. Preserve Profile Photos, Attachments, Documents, Images, Videos, Project Files.

## FEATURE DEVELOPMENT POLICY
When adding new features:
- Never replace working features.
- Extend existing functionality.
- Avoid breaking changes.
- Maintain backward compatibility.

## SOFT DELETE POLICY
Never permanently delete production records. Support `deleted`, `deletedAt`, `deletedBy`. Allow recovery. Permanent deletion should only occur through dedicated administrative tools.

## FUTURE DEVELOPMENT POLICY
Every new feature must integrate with the existing platform.
Never rebuild modules that already work. Refactor carefully. Reuse existing architecture. Maintain backward compatibility. Avoid duplicate collections/APIs/services.

Sophisticated Work is now a continuously evolving SaaS platform. Every future release must behave like an enterprise software update. Treat every deployment with the same safety, stability, and backward compatibility standards followed by enterprise SaaS platforms such as Asana, ClickUp, Notion, Linear, Slack, Atlassian, and Microsoft 365.
