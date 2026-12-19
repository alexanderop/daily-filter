---
title: Why not rewrite ESLint in Rust?
url: https://github.com/eslint/eslint/discussions/21626
date: '2026-12-05'
sources:
- name: ESLint discussion
- name: Hacker News
  url: https://news.ycombinator.com/item?id=50773224
  detail: Shared 5 Dec 2026
tags:
- eslint
- oxlint
- tooling
minutes: 6
brief: Nicholas Zakas lays out the work it would take to keep existing JavaScript rules, plugins and parsers running through a rewrite.
why: Your ESLint and Oxlint setup already splits the work between two tools. Here’s the cost of trying to put everything in one.
myPosts:
- title: My Opinionated ESLint + Oxlint Setup for Vue Projects
  url: https://alexop.dev/posts/opinionated-eslint-setup-vue-projects
---
The ESLint maintainer starts with the hours volunteers have available alongside regular maintenance. He then considers the JavaScript plugin boundary and the performance users would actually see. The original discussion opened on December 3.
