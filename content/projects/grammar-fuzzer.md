---
title: Grammar-Guided Fuzzer
summary: A fuzzing engine, inspired by Nautilus, that finds bugs by generating and mutating inputs that follow a grammar.
stack: [Python]
cover: /projects/grammar-fuzzer.png
coverAlt: Cover for Grammar-Guided Fuzzer, showing a tree of nodes with one branch changed
role: Co-developer. Input representation, mutation operators and integration
order: 2
---

## Problem

Random input rarely gets past a program's parser, so ordinary fuzzing spends most of its time on inputs that are rejected at once. Finding deeper bugs needs inputs that are valid enough to get in, and strange enough to break something.

This was a team project for a software testing and verification course, from February to April 2026.

## Approach

- **Inputs as trees.** Each input is kept as a tree built from a grammar, so it can be changed without losing its structure.
- **Structured mutation.** Operators change, swap and reuse whole subtrees, an idea taken from the Nautilus fuzzer.
- **An adaptive loop.** I designed how grammar-aware generation, adapting the grammar while running, and an AFL-style execution loop fit together, covering both valid and malformed inputs.

## Result

We built the fuzzer in Python and ran it against IPv4, IPv6, JSON and Cidrize targets, including a program written in C++. It supports automated bug discovery, gives each crash a fingerprint, removes duplicates, and lets a run be reproduced to confirm what it found.
