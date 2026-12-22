# BUILD_REPORT

Master: MASAR master model v2, built_on 2026-12-03
Platform totals: tracks=19, track cards=477, phase_0 cards=7, sources=658, track gaps=218, projects=62, optional=87, shared modules=7
counts block: {"phase_0":{"cards":7,"references":4},"total_cards":484,"total_sources":658,"shared_modules":7,"tracks_total":19,"tracks_built":19,"tracks_pending":[],"total_optional_outside_path":87,"total_gaps":218,"total_projects":62}

## Differences vs counts
- none

## Cards with verification_status null (shown with no badge)
- cloud.p0-01
- cloud.p0-04
- devops.top-02-01-01
- pentest.p0-01
- pentest.p0-05
- swdev.p4-01

## Card gap present with no scope=card row, in tracks that DO list card gaps in the array (file not edited)
- cloud.p0-04-lab
Tracks that keep card gaps on the card only (mg, web, data, swdev, dm, mobile) are not listed: that is their convention, not an error.

## Card gap rows in the array whose card has gap.present false
- none

## Zero-spend / source problems inside phases (data issues)
- cloud.p7-02 -> cloud.src.moe: unreachable
- devops.top-01-01-02 -> devops.src.res-gnu-bash: unreachable
- gd.p2 -> gd.src.gd-3: in_path=false
- gd.p3 -> gd.src.gd-7: in_path=false
- gd.p4 -> gd.src.gd-8: in_path=false
- dm.p1-01 -> dm.src.s-ayman: in_path=false
- dm.p3-06 -> dm.src.s-smm-mohtawa: in_path=false
- dm.p3-06 -> dm.src.s-mo-smm-mgmt: in_path=false
- mg.p4-05 -> mg.src.adobeae-ar: in_path=false
- web.p9-04 -> web.src.el-host: in_path=false

## Vocabulary violations
- none

## Id / structure problems
- none

## Missing or null fields (card ids; never filled in)
- title_ar: 124 cards
- estimated_hours: 287 cards
- assessment: 178 cards
- completion_criterion: 132 cards

## Em dash characters inside the master file: 0 (UI strips none silently; see STATE.md)
