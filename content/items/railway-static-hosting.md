---
title: How Railway serves static websites
url: https://blog.railway.com/p/railway-websites
date: '2026-12-12'
sources:
- name: Railway
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50861338
  detail: Shared 12 Dec 2026
tags:
- frontend
- infrastructure
- hosting
minutes: 7
brief: Railway explains the network costs behind its new free static hosting and how it separates assets from requests that need a server.
why: The split fits an Astro site with a static reading path and a few interactive endpoints.
---
The launch post follows a deployment from a repository or a local directory to Railway’s CDN. It explains how owning the network changes bandwidth costs and where compute enters the picture once a site adds an API. The announcement appeared December 10.
