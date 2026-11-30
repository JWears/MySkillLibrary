# Personal Skill Library roadmap

## Project goal

Turn the former LexisNexis project into **Skill Library**, a general-purpose VS Code extension for maintaining a personal collection of reusable agent skills. The first useful version should let me find a skill, read what it does, install it into a workspace, and manage it later. Sharing, feedback, and recommendations can build on that workflow once it works end to end.

## Starting point

The current extension can browse and search bundled Markdown, preview skills, create personal skills, and store favorites locally. It also has an offline queue for personal skills and a NestJS API with PostgreSQL-backed skill and favorites endpoints. The sidebar still stores favorites locally, and the existing Markdown preview flow stops short of installing an agent skill into a workspace. See the [application architecture](application-architecture.md) and [local setup guide](nx-and-postgres-guide.md).

## Milestone 1 Rebrand and prepare the collection

- [ ] Use **Skill Library** as the working product name. Update the extension name, publisher and identifiers, sidebar labels, documentation, and package and container names as appropriate.
- [ ] Inventory bundled skills, examples, icons, and documentation for employer-specific material. Keep, rewrite, or replace each item based on its provenance and whether it is suitable for the personal project. Review the existing license notice before any redistribution.
- [ ] Decide how to preserve local skills, pending changes, favorites, and settings before changing the VS Code extension ID or storage keys. Test an upgrade with existing data and a clean install.
- [ ] Keep the existing Nx, NestJS, and PostgreSQL setup available. Make the core library usable locally without GitHub sign-in or a running API. Sync can remain optional.

**Done when** a packaged build opens as Skill Library, ships with a sample skill suitable for this project, and has a verified path for preserving any personal data I want to keep.

## Milestone 2 Get the core workflow right

- [ ] **Discover.** Show my skills and any bundled or workspace skills the library can identify. Search names, descriptions, tags, and content across the collection. Add favorites and Recently Viewed as ways to get back to useful skills.
- [ ] **Preview.** Show the instructions, when to use the skill, its source and version when available, and any supporting files. Refresh an open preview after an edit.
- [ ] **Install.** Install a valid Agent Skills directory with `SKILL.md` and its supporting files into one supported workspace location first. Show the destination and how to try the skill in Copilot. Confirm before replacing an existing copy. [Agent Skills format](https://agentskills.io/specification) · [VS Code skill locations](https://code.visualstudio.com/docs/agent-customization/agent-skills#skill-locations)
- [ ] **Manage.** Create or import a skill, edit it, see where it is installed, and update or remove an installed copy. Preserve workspace edits when an update would overwrite them. Keep local edits available after restarting VS Code.

**Done when** I can search for one personally owned skill, preview it, install it in a test workspace, invoke it in Copilot, then update or remove it from the library's installed view. The flow should work without the API. Add tests for installation and for a destination that already contains a skill.

## Milestone 3 Add sharing and feedback

- [ ] **Share on purpose.** Export a portable skill folder or share it through a repository I choose. Show the included files before export. Consider a shared catalog if I start exchanging skills with other people.
- [ ] **Keep bookmarks and feedback separate.** A favorite saves a skill for later. A thumbs-up records that it helped. Make the two actions independently reversible, and limit helpful votes to one per person per skill if sharing gains accounts.
- [ ] **Measure a few useful actions.** Start with skill detail opens, successful installs, and helpful votes. Display them separately so I can see which skills get attention, which get installed, and which people say helped. Start with local stats for the personal library and aggregate only what a shared catalog needs.
- [ ] **Verify sync before depending on it.** If I enable cross-device sync, test that an edit queued offline survives a restart, replays without duplicate records, and shows an honest pending or failed status until it succeeds.

## Milestone 4 Improve search and recommendations

- [ ] **Search by intent.** Try everyday queries like “help me review a pull request for missing edge cases.” Improve matching against skill descriptions, tags, and instructions first. Add a short explanation of why a result matches and compare it against a small set of real queries.
- [ ] **Evaluate semantic search.** Try embeddings or another semantic ranking approach only if the simpler search misses relevant skills. Compare relevance, latency, and whether the approach works with a local collection.
- [ ] **Suggest skills from chat context.** Start with text I deliberately share with the extension or a command I explicitly invoke. Suggest a few relevant skills with reasons and let me choose what to preview or use. Keep the core workflow independent of any chat integration.

## Next work

Start with the rebrand inventory and one personally owned sample skill. Use that sample to prove search, preview, and workspace installation before expanding the catalog. A public marketplace, an analytics dashboard, and automatic chat recommendations can wait until that first workflow earns its place.
