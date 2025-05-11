---
title: Information Pollution
date: 2024-06-12T00:00:00.000Z
description: >-
  An exploration of how recursive AI training can lead to model collapse,
  explained through the lens of thermodynamics and information physics.
contentType: article
draft: true
categories:
  - AI
  - Recursive
  - Physics
  - Entropy
  - Information
tags:
  - Model Collapse
  - Thermodynamics
  - Information Theory
  - AI Training
  - System Complexity
mediaTypes:
  - text
  - image
bullets:
  - >-
    Recursive AI training without new data can lead to model collapse, similar
    to entropy in closed systems
  - >-
    Information acts as 'energy' that maintains model complexity and prevents
    degradation
  - >-
    Models need continuous input of accurate, external data to maintain sanity
    and prevent collapse
  - >-
    The parallel between thermodynamic principles and AI model behavior helps
    explain degradation patterns
shareBlurbs:
  facebook: >-
    Why do AI models go crazy when trained on their own outputs? I have been
    exploring how recursive AI training can lead to model collapse, using
    principles from thermodynamics as an analogy.
  linkedin: >-
    I have been exploring the phenomenon of model collapse in recursively
    trained AI systems through the lens of thermodynamics and information
    physics.
  twitter: >-
    Why do AI models go crazy when trained on their own outputs? It is like
    entropy in physics - without fresh information energy, models degrade into
    incoherence.
coverImage:
  url: ./images/information_pollution_and_recursive_training-2.png
  alt: Illustration for information_pollution_and_recursive_training
  caption: Generated illustration
---

AI models that are trained [recursively](https://www.managen.ai/Understanding/architectures/training/recursive.html) can experience what is known as **model collapse** leads to [model collapse](https://www.nature.com/articles/s41586-024-07566-y). But why does this happen? 🤔

<!-- more -->

To understand this, let's draw an analogy to principles of complexity and information physics, particularly those related to the **second law of thermodynamics**. This law states that in a closed system, the amount of disorder, or entropy, will naturally increase over time unless energy is added to maintain or increase the system's complexity.

In the context of AI models, *information* serves as the 'energy' that sustains the model's complexity. Information has a 'temperature' related to how accurately it represents the source data. If an AI model doesn't receive new, accurate information continuously, it is similar to a closed system that doesn't get an energy infusion. Over time, the quality of the model degrades, a process analogous to entropic degradation. This degradation happens at a rate determined by the 'temperature' (noise) of the information and the model's capacity to manage complexity (its 'heat capacity').

When an AI model is trained recursively, it often reuses its own output as new input. This is akin to a closed system recycling its energy. Without new, external information, the recycled data introduces more noise, raising the system's 'temperature.' Even well-designed models can only handle this increased noise for so long before their performance starts to degrade, or they 'go off the rails.' 🚂

The concept of *sanity* in models is critical. It describes the model's ability to accurately understand and represent both internal and external realities. When a model is trained recursively without new data, it becomes 'insane' in the sense that its representations of reality become increasingly distorted. Eventually, this leads to model collapse, where the AI can no longer generate sensible results. 😵

A useful analogy from physics is a closed system without external energy. Over time, such a system loses its complexity as it approaches thermal equilibrium. In the same way, a recursively trained AI model without new information will degrade. However, if the model continuously receives new, accurate data, it can maintain its complexity, improve its understanding of reality, and enhance its utility. This ongoing influx of information is analogous to the external energy that a physical system needs to sustain its complexity.

Therefore, to prevent model collapse, AI models need a constant stream of new and accurate information, much like a physical system needs energy to prevent entropy from increasing. This ensures that the model remains valuable and continues to function effectively, providing accurate and reliable outputs. 
