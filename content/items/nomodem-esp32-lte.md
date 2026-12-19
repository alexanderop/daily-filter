---
title: "NoModem: LTE on a $5 ESP32-S3, no modem chip, no SIM card"
url: "https://github.com/jonathanmuller/NoModem"
date: 2026-12-19
sources:
  - { name: HN, detail: "683 points · 180 comments", url: "https://news.ycombinator.com/item?id=50947421" }
tags: [hardware, embedded, sdr]
minutes: 10
why: "Not about AI: a hardware hack that fits an LTE stack into 512 KB of RAM."
---
NoModem repurposes the ESP32-S3's Wi-Fi radio as a software-defined radio, runs LTE signal processing on the chip with parts of srsRAN 4G, and replaces the SIM with a SoftSIM file. The default firmware is a receive-only cell scanner; an experimental lab-only mode signs in to a cell and gives ordinary TCP and UDP sockets, connecting in 24 of 24 runs against a lab cell. Limits are tight: an 80-byte MTU, 0.4 to 2 seconds per small uplink packet, links that drop after about a minute, and one precomputed cell per build.
