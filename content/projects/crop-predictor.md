---
title: Crop Predictor
summary: A web app that predicts crop yields from growing conditions, with a forum for its users.
stack: [Python, Flask, SQL, Machine learning]
cover: /projects/crop-predictor.png
coverAlt: Cover for Crop Predictor, showing a seedling above a rising line
role: Developer
repo: https://github.com/NoelRook/crop-predictor
order: 6
---

## Problem

How much a field will yield depends on many things at once, including temperature, rainfall and the nutrients in the soil. This project, for SUTD's Data Driven World module in 2024, set out to make a prediction from them that anyone could use in a browser.

## Approach

- **The model.** Linear regression trained by gradient descent, written directly in NumPy on normalised data.
- **The app.** Built with Flask, with accounts and hashed passwords, a page for uploading training data, and a plot showing how the model fits.
- **The community.** A forum where users can post questions.

## Result

A working web app where people can enter growing conditions, get a predicted yield, and train the model on their own data.
