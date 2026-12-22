# MASAR — Track Catalog (Revision 2)

**Purpose:** the full catalog of career tracks, how they are organized, and the content model every track must follow.

**Legend used in all revised documents**
- **[Confirmed]** stated by the project owner in the Foundation Revision brief.
- **[Recommended]** my proposal; needs your approval.
- **[Draft content]** text I authored from general knowledge so the team has something concrete to review. It is **not sourced from any external roadmap**, has **not been reviewed by a specialist**, and must be checked by the team/supervisor before it is published. Numbers such as coding % and weeks are estimates.

---

## 1. Final track list: 19 tracks in 6 categories

**[Confirmed]** The 19 tracks and 6 categories below are exactly the starting list in your brief. **[Recommended]** The organization (slugs, relations, ordering) is mine.

| # | Category | Track | Slug |
|---|---|---|---|
| 1 | Programming | Software Development | `software-development` |
| 2 | Programming | Web Development | `web-development` |
| 3 | Programming | Mobile Development | `mobile-development` |
| 4 | Network & Infrastructure | Computer Networking | `computer-networking` |
| 5 | Network & Infrastructure | Cloud Computing | `cloud-computing` |
| 6 | Network & Infrastructure | DevOps | `devops` |
| 7 | Cybersecurity | Network Security | `network-security` |
| 8 | Cybersecurity | SOC Analysis | `soc-analysis` |
| 9 | Cybersecurity | Penetration Testing | `penetration-testing` |
| 10 | Data & AI | Data Analysis | `data-analysis` |
| 11 | Data & AI | Data Science | `data-science` |
| 12 | Data & AI | Artificial Intelligence | `artificial-intelligence` |
| 13 | Data & AI | Machine Learning | `machine-learning` |
| 14 | Design | UI/UX Design | `ui-ux-design` |
| 15 | Design | Graphic Design | `graphic-design` |
| 16 | Design | Motion Graphics | `motion-graphics` |
| 17 | Digital Media | Video Editing | `video-editing` |
| 18 | Digital Media | Content Creation | `content-creation` |
| 19 | Digital Media | Digital Marketing | `digital-marketing` |

No track from your list was removed or merged.

## 2. How the approved prototype maps to this catalog

The prototype has 6 tracks. They map as follows; nothing in the approved UI is lost.

| Prototype track | Becomes |
|---|---|
| Networking | Computer Networking (the "No Internet" lab stays attached to it) |
| Cybersecurity (one track) | The **Cybersecurity category** with 3 tracks: Network Security, SOC Analysis, Penetration Testing |
| Data Analysis | Data Analysis |
| UI/UX Design | UI/UX Design |
| Web Development | Web Development |
| Digital Marketing | Digital Marketing |

## 3. Overlap review and organization

**[Recommended]** Overlaps are handled with **explicit relations between tracks**, not by deleting anything. Relation types: `specialization_of`, `leads_to`, `adjacent`, `overlaps`.

| Overlap | Why they overlap | Treatment |
|---|---|---|
| Software Development ↔ Web / Mobile | Web and mobile are specializations of programming | `Web`, `Mobile` → `specialization_of` Software Development |
| Data Analysis → Data Science → Machine Learning | Increasing statistics/programming depth | `leads_to` chain |
| Data Science ↔ AI ↔ Machine Learning | Heavy shared vocabulary and skills | Kept separate; each page states its emphasis; `overlaps` relations |
| Computer Networking → Cloud / Network Security | Networking is a prerequisite for both | `leads_to` |
| Cloud ↔ DevOps | Shared tooling | `adjacent` |
| Network Security ↔ SOC ↔ Penetration Testing | Same category, different roles (build/defend, monitor, test) | `adjacent` |
| UI/UX ↔ Graphic Design ↔ Motion Graphics | Visual design skills | `adjacent` chain |
| Motion Graphics ↔ Video Editing | Post-production overlap | `adjacent` |
| Content Creation ↔ Digital Marketing / Video / Graphic | Content feeds marketing | `adjacent` |
| Web Development ↔ UI/UX Design | Design-to-code handoff | `adjacent` |

## 4. Recommended additions (NOT in the 19; need your decision)

**[Recommended]** Considered while reviewing the prototype, earlier project documents, and the external reference. They are optional; the catalog is complete without them.

| Candidate | Why consider it |
|---|---|
| QA / Software Testing | Low-code path; discussed in earlier versions of this project |
| Data Engineering | Natural next step after Data Analysis for some users |
| Game Development | High interest among students; overlaps Programming and Design |
| IT Support & System Administration | Common first job; discussed earlier in the project |
| Business / Product Analysis | A non-coding technology career |
| Embedded Systems & IoT | Mentioned in earlier project documents |

## 5. Track content model

**[Confirmed]** Every track needs the 17 content items below. **[Recommended]** the data mapping. Content is **data, not code**: React components only render these fields.

| # | Content item | Stored as (see `DATABASE_SCHEMA.md`) |
|---|---|---|
| 1 | Track name | `career_tracks.name_en/ar` |
| 2 | Category | `track_category_map` → `track_categories` |
| 3 | Beginner-friendly introduction | `career_tracks.intro_en/ar` |
| 4 | What professionals actually do | `career_tracks.overview_en/ar` |
| 5 | Real-world responsibilities | `track_responsibilities` |
| 6 | Required skills | `track_skills` (skills of kind `technical`) |
| 7 | Technical and non-technical skills | `skills.kind` = `technical` / `soft` |
| 8 | Common tools and technologies | `skills.kind` = `tool` |
| 9 | Prerequisites | `track_prerequisites` |
| 10 | Difficulty level | `career_tracks.difficulty` |
| 11 | Learning roadmap | `roadmaps` (several per track allowed) |
| 12 | Roadmap stages | `roadmap_stages`, `roadmap_tasks` |
| 13 | Learning resources | `learning_resources` via `stage_resources` |
| 14 | Practical projects | `track_projects` |
| 15 | Taster Lab recommendations | `lab_tracks` |
| 16 | Career opportunities (job roles) | `track_roles` |
| 17 | Related career paths | `track_relations` |

## 6. Catalog entries **[Draft content]**

Format per track: plain-language intro · what professionals do · coding level · difficulty · prerequisites · skills · tools · related tracks · lab idea · starter project idea · typical entry roles. "Weeks" are placeholder estimates for reaching junior-level fundamentals at part-time pace; validate before publishing.

### 6.1 Programming

**Software Development** · Coding: high (~90%) · Difficulty: Intermediate · ~30 wks
- *Intro:* designing and writing programs that solve problems, from apps to server systems.
- *Do:* turn requirements into code, fix bugs, review teammates' code, write tests.
- *Prereqs:* basic logic; no prior coding needed. *Skills:* programming fundamentals, basic data structures, version control, testing, debugging · soft: decomposing problems, communication, patience. *Tools:* Git, a code editor/IDE, one general-purpose language, a debugger.
- *Related:* Web, Mobile (specializations); DevOps. *Lab idea:* read a short program with a bug and choose the right fix. *Project idea:* command-line task manager with saved data and tests. *Roles:* Junior Software Developer, Backend Developer.

**Web Development** · ~90% · Intermediate · ~26 wks
- *Intro:* building websites and web apps people use in the browser.
- *Do:* build pages and interactions, connect to servers and APIs, make sites responsive and accessible.
- *Prereqs:* basic computer literacy. *Skills:* HTML, CSS, JavaScript, responsive layout, HTTP basics, Git · soft: attention to detail, collaboration. *Tools:* browser developer tools, code editor, Git, a front-end framework.
- *Related:* Software Development; UI/UX. *Lab idea:* "why does this page break on mobile?" choose the fix. *Project idea:* responsive portfolio site, published online. *Roles:* Front-end Developer, Full-stack Developer.

**Mobile Development** · ~90% · Intermediate · ~26 wks
- *Intro:* building apps for phones and tablets.
- *Do:* build screens and navigation, use device features, test on devices, prepare releases.
- *Prereqs:* programming basics. *Skills:* one mobile framework/language, UI layouts, state handling, APIs, app lifecycle · soft: user empathy. *Tools:* a mobile IDE, emulator, Git.
- *Related:* Software Development; Web; UI/UX. *Lab idea:* "the app freezes on slow internet" choose the design fix. *Project idea:* notes app with local storage. *Roles:* Mobile Developer.

### 6.2 Network & Infrastructure

**Computer Networking** · ~25% · Beginner · ~14 wks
- *Intro:* making devices and services talk to each other.
- *Do:* configure and troubleshoot networks, monitor connectivity, document changes.
- *Prereqs:* none. *Skills:* IP addressing, subnetting, routing/switching basics, DHCP/DNS, troubleshooting · soft: patience, documentation. *Tools:* network simulator, packet analyzer, command-line network tools.
- *Related:* Cloud, Network Security, DevOps. *Lab:* **"No Internet" (already built in the prototype).** *Project idea:* design and simulate a small office network with an addressing plan. *Roles:* Network Technician, Network Administrator.

**Cloud Computing** · ~40% · Intermediate · ~18 wks
- *Intro:* running software on rented infrastructure instead of owning servers.
- *Do:* create and manage virtual servers, storage, and networks in the cloud; watch cost and security.
- *Prereqs:* networking and Linux basics help. *Skills:* virtualization, cloud service models, access management, cloud storage/networking, basic scripting. *Tools:* a cloud provider console and CLI, Linux, Git.
- *Related:* Networking, DevOps, Network Security. *Lab idea:* match workloads to the right kind of cloud service and cost. *Project idea:* host a static site and small API within a free-tier account (verify plan terms first). *Roles:* Cloud Support Associate, Junior Cloud Engineer.

**DevOps** · ~60% · Advanced · ~24 wks
- *Intro:* connecting development and operations so software ships reliably.
- *Do:* automate builds, tests, and deployments; manage environments; monitor systems.
- *Prereqs:* Linux, Git, basic scripting, some networking. *Skills:* CI/CD, containers, infrastructure-as-code basics, monitoring · soft: collaboration across teams. *Tools:* Git, container tools, a CI service, Linux shell, a cloud platform.
- *Related:* Cloud, Software Development. *Lab idea:* read a failed pipeline log and pick the cause. *Project idea:* containerize an app and build an automated test/deploy pipeline. *Roles:* Junior DevOps Engineer, Release Engineer.

### 6.3 Cybersecurity

**Network Security** · ~35% · Intermediate · ~20 wks
- *Intro:* protecting networks and the systems on them from attack.
- *Do:* configure firewalls and segmentation, review access rules, harden devices, watch for threats.
- *Prereqs:* Computer Networking fundamentals. *Skills:* network protocols, firewalls, VPNs, secure configuration, risk basics · soft: careful documentation. *Tools:* firewall software/appliances, packet analyzer, scanners (authorized lab systems only).
- *Related:* Networking, SOC, Penetration Testing. *Lab idea:* find the faulty firewall rule. *Project idea:* design a segmented network with a written security policy. *Roles:* Network Security Technician, Security Administrator.

**SOC Analysis** · ~30% · Intermediate · ~18 wks
- *Intro:* watching alerts and investigating suspicious activity.
- *Do:* triage alerts, read logs, escalate incidents, write clear incident notes.
- *Prereqs:* networking and operating-system basics. *Skills:* log analysis, attack basics, incident handling, report writing · soft: calm under pressure, shift teamwork. *Tools:* SIEM, endpoint-detection tools, log/packet analysis, ticketing.
- *Related:* Network Security, Penetration Testing. *Lab idea:* phishing-email triage (spot indicators, choose a response); carried over from earlier prototypes. *Project idea:* investigate a provided log sample and write an incident report. *Roles:* SOC Analyst (Tier 1).

**Penetration Testing** · ~55% · Advanced · ~28 wks
- *Intro:* ethically testing systems, with permission, to find weaknesses before criminals do.
- *Do:* scope tests, probe authorized targets, document findings and fixes.
- *Prereqs:* networking, Linux, scripting; solid grounding in law and ethics. *Skills:* vulnerability assessment, web/network testing techniques, scripting, reporting · soft: integrity, rigor. *Tools:* security toolkits, proxy tools, vulnerability scanners, **only in legal, isolated lab environments**.
- *Related:* Network Security, SOC, Software Development. *Lab idea:* read a vulnerability report and judge risk and fix (no exploitation). *Project idea:* assess a deliberately vulnerable practice app in an isolated lab and write the report. *Roles:* Junior Penetration Tester, Vulnerability Analyst.

### 6.4 Data & AI

**Data Analysis** · ~35% · Beginner · ~16 wks
- *Intro:* turning raw data into insights people can act on.
- *Do:* clean data, query databases, build charts and dashboards, explain findings.
- *Prereqs:* basic spreadsheets and arithmetic. *Skills:* spreadsheets, SQL, statistics basics, visualization · soft: data storytelling. *Tools:* spreadsheet software, a SQL database, a BI tool, optionally Python.
- *Related:* Data Science, Digital Marketing. *Lab idea:* spot the outlier in a small table and write the insight. *Project idea:* analyze a public dataset and publish a short report. *Roles:* Data Analyst, Reporting Analyst.

**Data Science** · ~65% · Intermediate · ~30 wks
- *Intro:* using statistics and programming to answer questions and make predictions.
- *Do:* explore data, build and evaluate models, present results.
- *Prereqs:* statistics basics, programming, data analysis basics. *Skills:* statistics, Python or R, data wrangling, modelling, experiment design. *Tools:* Python, notebooks, data libraries, SQL.
- *Related:* Data Analysis (builds on), Machine Learning, AI. *Lab idea:* choose the right chart or test for a question. *Project idea:* predict an outcome from a public dataset and evaluate honestly. *Roles:* Junior Data Scientist.

**Artificial Intelligence** · ~75% · Advanced · ~36 wks
- *Intro:* building systems that do tasks that normally need human intelligence.
- *Do:* design AI-powered features, use and adapt existing models, test quality and safety.
- *Prereqs:* programming, basic maths. *Skills:* Python, machine-learning concepts, working with model APIs, evaluation, responsible-AI basics. *Tools:* Python, notebooks, model libraries/APIs.
- *Related:* Machine Learning, Data Science. *Lab idea:* judge whether a model output is reliable. *Project idea:* small app built on a pre-trained model with documented limits. *Roles:* Junior AI Engineer.

**Machine Learning** · ~60% · Advanced · ~32 wks
- *Intro:* teaching computers to find patterns in data.
- *Do:* prepare data, train and tune models, measure performance.
- *Prereqs:* probability and linear algebra basics, Python. *Skills:* supervised/unsupervised learning, evaluation, feature engineering. *Tools:* Python, ML libraries, notebooks.
- *Related:* Data Science, AI. *Lab idea:* read a training chart and diagnose overfitting. *Project idea:* train and evaluate a classifier on a public dataset. *Roles:* Junior ML Engineer.

### 6.5 Design

**UI/UX Design** · ~10% · Beginner · ~12 wks
- *Intro:* designing how digital products look and feel to use.
- *Do:* research users, sketch flows, build prototypes, test and refine.
- *Prereqs:* none. *Skills:* user research, wireframing, visual hierarchy, prototyping, usability testing · soft: empathy, communication. *Tools:* a design/prototyping tool, whiteboarding tools.
- *Related:* Graphic Design, Web, Mobile. *Lab idea:* "fix this checkout screen" and justify choices. *Project idea:* redesign a flow and test it with 3 to 5 people. *Roles:* UI Designer, UX Designer.

**Graphic Design** · ~0% · Beginner · ~12 wks
- *Intro:* communicating ideas visually.
- *Do:* create logos, posters, social graphics, and layouts to a brief.
- *Prereqs:* none. *Skills:* composition, colour, typography, brand basics, file preparation · soft: handling feedback. *Tools:* vector and raster design software.
- *Related:* UI/UX, Motion Graphics, Content Creation. *Lab idea:* choose the stronger layout (hierarchy and contrast). *Project idea:* a mini brand kit for a fictional business. *Roles:* Graphic Designer.

**Motion Graphics** · ~5% · Intermediate · ~16 wks
- *Intro:* bringing designs to life with animation.
- *Do:* animate titles, logos, and explainers; sync to audio; deliver in required formats.
- *Prereqs:* design basics help. *Skills:* animation timing and easing, composition, storyboarding. *Tools:* motion/compositing software, vector tools.
- *Related:* Graphic Design, Video Editing. *Lab idea:* compare timing curves and pick what feels right. *Project idea:* a 15 to 30 second animated logo or explainer. *Roles:* Junior Motion Designer.

### 6.6 Digital Media

**Video Editing** · ~0% · Beginner · ~10 wks
- *Intro:* shaping raw footage into a story.
- *Do:* cut and sequence clips, fix audio and colour, add titles, export for platforms.
- *Prereqs:* none. *Skills:* pacing and storytelling, audio basics, colour basics, export formats · soft: deadline discipline. *Tools:* non-linear editing software.
- *Related:* Motion Graphics, Content Creation. *Lab idea:* trim a scene by choosing cuts. *Project idea:* a 1 to 2 minute edit with titles and captions. *Roles:* Video Editor.

**Content Creation** · ~0% · Beginner · ~8 wks
- *Intro:* making written, visual, or video content people want to read or watch.
- *Do:* plan content, write/shoot/edit, publish, and learn from performance.
- *Prereqs:* none. *Skills:* writing, storytelling, basic design or video, audience research, consistency. *Tools:* writing tools, simple editors, platform analytics.
- *Related:* Digital Marketing, Graphic Design, Video Editing. *Lab idea:* choose the stronger hook for an audience. *Project idea:* a 4-week content series with a posting plan and review. *Roles:* Content Creator, Junior Content Strategist.

**Digital Marketing** · ~5% · Beginner · ~10 wks
- *Intro:* reaching and growing audiences online.
- *Do:* plan campaigns, run search/social/email activity, track results, adjust.
- *Prereqs:* none. *Skills:* audience targeting, SEO basics, paid-media basics, copywriting, analytics, A/B testing. *Tools:* web analytics, ad platforms, SEO tools, email tools.
- *Related:* Content Creation, Data Analysis. *Lab idea:* read a small campaign report and choose the next action. *Project idea:* plan and measure a small organic campaign within platform rules. *Roles:* Digital Marketing Associate, SEO Associate.

## 7. Draft RIASEC profiles for the recommendation engine **[Draft content]**

Scale 0 to 5 per dimension. These are **expert-judgment estimates** written by me, not validated data; they need review by the team and, ideally, a career-guidance specialist before use. Values for the prototype's tracks are carried over unchanged (Networking, Data Analysis, UI/UX, Web, Digital Marketing); the prototype's single Cybersecurity profile was split.

| Track | R | I | A | S | E | C | Coding % (est.) |
|---|---|---|---|---|---|---|---|
| Software Development | 2 | 4 | 1 | 1 | 1 | 3 | 90 |
| Web Development | 2 | 3 | 3 | 0 | 1 | 2 | 90 |
| Mobile Development | 2 | 3 | 3 | 1 | 1 | 2 | 90 |
| Computer Networking | 3 | 2 | 0 | 1 | 1 | 3 | 25 |
| Cloud Computing | 3 | 3 | 0 | 0 | 1 | 3 | 40 |
| DevOps | 3 | 3 | 0 | 1 | 1 | 4 | 60 |
| Network Security | 2 | 4 | 0 | 0 | 1 | 4 | 35 |
| SOC Analysis | 1 | 4 | 0 | 1 | 1 | 4 | 30 |
| Penetration Testing | 3 | 5 | 1 | 0 | 1 | 2 | 55 |
| Data Analysis | 0 | 5 | 1 | 1 | 2 | 4 | 35 |
| Data Science | 0 | 5 | 1 | 1 | 1 | 3 | 65 |
| Artificial Intelligence | 1 | 5 | 2 | 1 | 1 | 2 | 75 |
| Machine Learning | 3 | 5 | 3 | 1 | 1 | 0 | 60 |
| UI/UX Design | 0 | 2 | 5 | 4 | 2 | 1 | 10 |
| Graphic Design | 0 | 1 | 5 | 2 | 2 | 1 | 0 |
| Motion Graphics | 1 | 1 | 5 | 1 | 1 | 2 | 5 |
| Video Editing | 2 | 1 | 5 | 2 | 1 | 2 | 0 |
| Content Creation | 0 | 1 | 4 | 4 | 3 | 1 | 0 |
| Digital Marketing | 0 | 2 | 3 | 4 | 5 | 2 | 5 |

*Machine Learning was changed on purpose (v10): vector [3, 5, 3, 1, 1, 0] and coding level 60. The earlier [1, 5, 1, 0, 0, 3] at 80 sat inside Data Science, AI and Software Development and could not reach the top 3; 60 is a level the quiz answers can express (the engine normalises comfort-with-code against the highest answer value). The other 18 rows are unchanged.*

**Important limitation:** the prototype quiz has 6 questions. With 19 overlapping tracks, 6 questions **cannot** reliably separate neighbors such as Data Science vs Machine Learning, or Network Security vs SOC Analysis. See `TECHNICAL_ARCHITECTURE.md` §10.1.

## 8. Publish gate (a track is visible to users only when all of this is true) **[Recommended]**

1. All 17 content items complete in **both** English and Arabic.
2. At least one published roadmap with 3 or more stages.
3. Every stage has at least one resource, and **every published resource has been verified by a person** (see `ROADMAP_CONTENT_STRATEGY.md`).
4. At least one practical project and at least three entry roles.
5. Relations to other tracks set; RIASEC profile reviewed.
6. A Taster Lab assigned, or the track is explicitly marked "lab coming soon".
7. A second team member has reviewed and signed off.

A track that fails the gate stays hidden or shows as "coming soon". This protects quality better than publishing 19 half-finished tracks.

## 9. Open decisions

1. Approve the 6 recommended additions (§4), pick some, or none?
2. Keep Cybersecurity as a category only (3 tracks), or also add a general "Cybersecurity Fundamentals" entry track for beginners?
3. Confirm the depth target per track (see `ROADMAP_CONTENT_STRATEGY.md` §8), because it decides total content workload.
4. Who reviews the RIASEC profiles and the track descriptions (supervisor or an external specialist)?

## 10. Implementation status (M2)

All 19 tracks are in the application (`src/data/tracks.ts`) and reachable in Explore, Track Details, Roadmap, and Discover. The full per-track table (catalog, Explore, Details, Roadmap, lab, status) is in `M2_COMPLETION_REPORT.md` section 3.

- Catalog values in the app are the **draft** values of this document. The five tracks from the approved prototype keep their prototype values (Networking, Data Analysis, UI/UX Design, Web Development, Digital Marketing).
- Arabic names and descriptions for the other 13 tracks are **drafts** that need review by a fluent reviewer.
- URL ids are short (`net`, `sw`, `nsec`, ...); this document's slugs are stored in the app for the database later.
- Only 6 of the 17 content items are displayed so far (name, category, introduction, difficulty, skills, duration/coding level). Responsibilities, prerequisites, projects, roles, related paths and lab recommendations are planned for the content milestones.
- Every roadmap is a **placeholder template**. No track passes the publish gate in section 8 yet.
