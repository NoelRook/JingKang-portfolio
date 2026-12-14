---
title: SplitMate
summary: An Android app that splits shared expenses, scans receipts and works out who owes whom.
stack: [Java, Android, Firebase]
cover: /projects/splitmate.png
coverAlt: Cover for SplitMate, showing a coin divided into three shares
role: Developer in a student team. Database, accounts, friends and groups
repo: https://github.com/NoelRook/SplitMate
order: 5
---

## Problem

Splitting a meal fairly is fiddly: people order different things, service charge and GST go on top, and someone has to remember who still owes what. This was a team project for an SUTD module, finished in April 2025.

## Approach

- **Less typing.** A photo of the receipt is read by an OCR service, then its items are assigned to people.
- **Fair totals.** GST and service charge are added automatically, and the app adds up who owes whom.
- **Always in sync.** Expenses live in Firebase Realtime Database, so a group sees the same numbers, and the app keeps working offline.

I worked mostly on the data layer: shared database code behind one common interface, sign-in, friends and groups, and offline storage.

## Result

A working Android app with email and Google sign-in, groups, receipt scanning, and a summary of debts.
