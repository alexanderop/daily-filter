---
title: "Git 2.98: Skip Unchanged Trees in Connectivity Checks"
url: "https://blog.github.com/open-source/git/highlights-from-git-2-98/"
date: "2026-12-22"
sources:
  - name: "HN"
    detail: "151 points · 46 comments"
    url: "https://news.ycombinator.com/item?id=50994523"
topics: []
tags:
  - "git"
  - "ci"
  - "performance"
minutes: 9
format: "article"
brief: "Git can check that a small update is complete without scanning all unchanged directories; a separate fix avoids walking millions of borrowed objects on a shallow fetch."
why: "If a CI runner borrows a large clone, measure object connectivity time separately from downloading the pack before tuning checkout depth."
myPosts: []
---
Git’s incremental check walks new commits in order and descends only into tree entries that differ from their parents. The release also fixes a separate shallow-fetch path for shared object stores: in the GitLab example, downloading the empty pack took under a second, while the old connectivity check took 227 seconds. That is one setup and is not a general speedup claim.
