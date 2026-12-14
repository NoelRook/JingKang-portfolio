---
title: Box Cropper
summary: A command-line tool that finds the front of a box in a photo and crops it straight.
stack: [Python, OpenCV]
cover: /projects/box-cropper.png
coverAlt: Cover for Box Cropper, showing a tilted box inside crop marks
role: Creator
repo: https://github.com/NoelRook/box-cropper
order: 8
---

## Problem

Photos of boxes are almost never taken straight on. Cropping and straightening them by hand is slow, and tedious when there is a whole folder to get through.

## Approach

- **Find the edges.** Two passes of edge detection are merged, then searched for a shape with four corners.
- **Keep trying.** If nothing is found, the tool tries again on altered copies of the photo, with changes to contrast, brightness and sharpness.
- **Straighten.** The corners are mapped back to the original photo, and the perspective is corrected at full size.

It reads HEIC, JPG and PNG files and can work through a whole folder.

## Result

A small tool for Windows, macOS and Linux. Photos it cannot handle are listed in a file, and a debug mode saves the steps in between so it is clear why one failed.
