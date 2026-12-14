---
title: BearWithIt
summary: An AI study companion you can talk to, which watches for you falling asleep and wakes you up.
stack: [Python, AWS Bedrock, AWS Transcribe, AWS Polly, OpenCV]
cover: /projects/bearwithit.png
coverAlt: Cover for BearWithIt, showing a friendly bear's face
role: Hackathon team member
repo: https://github.com/NoelRook/BearWithIt
order: 4
---

## Problem

Studying alone makes it easy to drift off, and reaching for a phone to ask a question is an easy way to lose focus. We wanted a companion that could help without a screen to get lost in. We built it in 24 hours at What the Hack 2024.

## Approach

- **Voice first.** Saying "hello bear" wakes it up. AWS Transcribe turns speech into text as you talk, a language model on AWS Bedrock answers, and AWS Polly speaks the reply.
- **Study mode.** Asking for study time turns on the camera. OpenCV looks for your face and eyes, and if your eyes stay closed for more than five seconds, the bear plays a sound to wake you.

## Result

A working prototype that holds a spoken conversation and spots a sleeping student. It won the Best Automation award.
