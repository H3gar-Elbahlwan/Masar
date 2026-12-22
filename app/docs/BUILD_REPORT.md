# BUILD_REPORT

Master: MASAR master model v2, built_on 2026-12-03
Platform totals: tracks=19, track cards=477, phase_0 cards=7, sources=827, track gaps=218, projects=62, optional=87, shared modules=7
counts block: {"phase_0":{"cards":7,"references":4},"total_cards":484,"total_sources":827,"shared_modules":7,"tracks_total":19,"tracks_built":19,"tracks_pending":[],"total_optional_outside_path":87,"total_gaps":218,"total_projects":62}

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
- pentest.p7-05 -> pentest.src.me-ceh: in_path=false
- pentest.p7-05 -> pentest.src.me-ceh: rejected
- swdev.p6-01 -> swdev.src.mh-2: in_path=false
- gd.p2 -> gd.src.gd-3: in_path=false
- gd.p3 -> gd.src.gd-7: in_path=false
- gd.p4 -> gd.src.gd-8: in_path=false
- dm.p1-01 -> dm.src.s-ayman: in_path=false
- dm.p3-06 -> dm.src.s-smm-mohtawa: in_path=false
- dm.p3-06 -> dm.src.s-mo-smm-mgmt: in_path=false
- mg.p4-05 -> mg.src.adobeae-ar: in_path=false
- web.p4-01 -> web.src.el-cmd: in_path=false
- web.p9-04 -> web.src.el-host: in_path=false
- ai.p5-01 -> ai.src.opencv-ar-gh: in_path=false

## Source references found outside the four standard fields (e.g. additional_resources)
- devops.top-01-01-01 -> devops.src.res-hamed-linux (field additional_resources.source_ids[])
- devops.top-03-01-01 -> devops.src.res-shiyar-git (field additional_resources.source_ids[])
- devops.top-05-01-01 -> devops.src.res-pwd (field additional_resources.source_ids[])
- devops.top-05-01-01 -> devops.src.res-docker-install (field additional_resources.source_ids[])
- devops.top-05-01-02 -> devops.src.res-dolf-docker75 (field additional_resources.source_ids[])
- devops.top-07-01-01 -> devops.src.res-moe-az (field additional_resources.source_ids[])
- devops.top-08-01-01 -> devops.src.res-tf-docker (field additional_resources.source_ids[])
- devops.top-08-01-02 -> devops.src.res-ansible-inst (field additional_resources.source_ids[])
- devops.top-09-01-01 -> devops.src.res-kind (field additional_resources.source_ids[])
- devops.top-09-01-01 -> devops.src.res-k8s-tools (field additional_resources.source_ids[])
- devops.top-09-01-02 -> devops.src.res-helm (field additional_resources.source_ids[])
- swdev.p2-02 -> swdev.src.ez-jsoop (field additional_resources.source_ids[])
- swdev.p2-03 -> swdev.src.yt-ds-desouki (field additional_resources.source_ids[])
- swdev.p2-03 -> swdev.src.yt-ds-litprog (field additional_resources.source_ids[])
- swdev.p2-03 -> swdev.src.yt-ds-graphs (field additional_resources.source_ids[])
- swdev.p5-03 -> swdev.src.mh-2305 (field additional_resources.source_ids[])
- swdev.p6-01 -> swdev.src.mh-2 (field additional_resources.source_ids[])
- swdev.p9-03 -> swdev.src.yt-technawi-devsecops (field additional_resources.source_ids[])
- swdev.p11-01 -> swdev.src.yt-sad-newur (field additional_resources.source_ids[])
- web.p2-04 -> web.src.cdz-front (field additional_resources.source_ids[])
- web.p4-01 -> web.src.el-cmd (field additional_resources.source_ids[])
- data.p0-01 -> data.src.ext-da-bootcamp-alex (field additional_resources.source_ids[])
- data.p1-01 -> data.src.ext-excel-elsal (field additional_resources.source_ids[])
- data.p2-01 -> data.src.ext-sql-elzero (field additional_resources.source_ids[])
- data.p3-01 -> data.src.ext-powerbi-elsal (field additional_resources.source_ids[])
- data.p5-01 -> data.src.ext-python-saffan (field additional_resources.source_ids[])
- data.p5-02 -> data.src.ext-pandas-notes (field additional_resources.source_ids[])
- ai.p1-01 -> ai.src.zg1 (field additional_resources.source_ids[])
- ai.p3-03 -> ai.src.zg12 (field additional_resources.source_ids[])
- ai.p5-01 -> ai.src.opencv-ar-gh (field additional_resources.source_ids[])
- ai.p5-03 -> ai.src.yolo-video (field additional_resources.source_ids[])
- ai.p5-03 -> ai.src.roi-video (field additional_resources.source_ids[])
- ai.p7-01 -> ai.src.tariq-agents (field additional_resources.source_ids[])

## Vocabulary violations
- none

## Id / structure problems
- none

## Missing or null fields (card ids; never filled in)
- title_ar: 120 cards
- estimated_hours: 287 cards
- assessment: 178 cards
- completion_criterion: 132 cards

## Em dash characters inside the master file: 7 (UI strips none silently; see STATE.md)
