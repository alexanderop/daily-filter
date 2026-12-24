---
title: "Claude 5.6 changes the structured-output contract"
url: "https://claude.com/changelog/structured-outputs-v2"
date: "2026-12-24"
sources:
  - name: "claude.com"
topics: []
tags:
  - "api"
  - "claude"
  - "structured-output"
  - "testing"
  - "enterprise"
minutes: 3
format: "article"
brief: "Opus and Sonnet 5.6 can terminate with schema_enforcement_failed rather than supplying valid structured output. Bedrock currently reports HTTP 400 for that case."
why: "Add the schema-failure response as a first-class branch in the agent state machine and test it before migrating a production integration."
myPosts: []
---
Anthropic’s December 21 API changelog says strict tool and JSON output generation can fail to satisfy the supplied schema. A client must inspect the stop reason and handle the Bedrock-specific error rather than assuming every response can be decoded as the desired type. The separate [data-retention clarification](https://claude.com/changelog/claude-opus-5-6-data-retention), updated December 22, also matters for enterprises: Opus 5.6 self-serve API retains data for 30 days by default, while eligible enterprise zero-retention access remains available. Consumer Claude plans are unchanged.
