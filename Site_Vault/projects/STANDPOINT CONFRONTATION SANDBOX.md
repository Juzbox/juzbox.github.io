---
title: STANDPOINT CONFRONTATION SANDBOX
description: A tool for facilitating and mapping dialogue across complementary perspectives and visions.
introduction: How might conflicting visions of worlds, projects, and designs be put in conversation?
date: "2026"
role: UX Designer
orgs: Self-initiated
funded:
collaborator: Mourdjen Bari
location: Europe
headerimage: /assets/img/Simulator_mockupmain.png
tags:
  - designresearch
  - uxdesign
layout: layouts/projects.njk
permalink: /projects/vision-mediation-simulator/
published: true
approved: true
---
## Overview

The Standpoint Confrontation Sandbox is a space for staging conversations between people who see the world differently. Participants define a "thing" they disagree about (a technology, a project, a design), place a handful of perspectives around it, and watch AI-generated characters argue, concede and negotiate over several turns. The aim is not to reach agreement quickly, but to make disagreement visible, legible and productive before the stakes are real.

I designed the interface and the interaction flow, working with developer Mourdjen Bari on the prototype. It is a self-initiated, ongoing project, designed for workshops and teaching contexts where a group can replay a scenario, compare outcomes, and build scenarios of their own.

![[Simulator_mockup.png]]

## Conceptual approach

The sandbox draws on different perspectives about designing for dissent rather than consensus:

- **Provoke, don't predict.** Following Max Mollon's work on [design for debate](http://designfordebate.fr), scenarios should be "uncanny enough": strange enough to unsettle assumptions, familiar enough that people engage instead of dismissing them.
- **Show plurality, not just consensus.** Tools like [Polis](https://pol.is) cluster opinions and highlight statements that bridge groups. The sandbox borrows this logic for its end-of-session view, where the trajectory of each character is drawn on the map.
- **Pluralistic agonism.** Chantal Mouffe's agonistic democracy treats conflict as the substance of political life rather than a failure to be fixed: opponents are adversaries who recognize each other's right to exist, not enemies to be eliminated. Participatory design has taken up this idea (see [Ecologies of Contestation in Participatory Design](https://doi.org/10.1145/3385010.3385028), PDC 2020) to ask who gets a voice in design processes, and how designers can host disagreement rather than smooth it over. The sandbox tries to do this at small scale, by giving every position a character and keeping the disagreement in view instead of averaging it out.
- **Standpoint theory.** Developed in feminist thought by scholars such as Nancy Hartsock, Sandra Harding and Patricia Hill Collins, [standpoint theory](https://iep.utm.edu/fem-stan/) holds that what we know is shaped by where we stand in society, and that positions at the margins of power can reveal what dominant ones overlook. A standpoint is therefore not just an opinion but a situated way of seeing. In the sandbox, each character is built from a backstory and motivators, so that their position on the axes of tension reads as coming from somewhere, not as a free-floating view.
- **Role-playing AIs.** Mourdjen and I were inspired by [WondaVR](https://www.wonda.pro/case-studies/sheffield-student-support), a no-code platform for building AI-powered conversation simulations for learning, which uses LLM-driven characters to let people practice conversation, for example when learning languages. 


## Proof of Concept
The initial test was created in a spreadsheet, moving dialoguing characters by hand, as if on a table-top game. It allowed for testing key dynamics and relations between the characters, axes, and what made a compelling arc tot he experience; for instance raising the question: how should the discussion end?

The basic dynamic is to have each session run as a short series of turn-based dialogues. A facilitator or participant picks which character speaks next and which move they make (convince, compromise or defend); the character replies within the position they were given, and the map updates.

:::carousel
![[Screenshot 2026-07-09 143024.png]]


![[AI city - Frame 9 1.png]]
:::
:::side
![[Screenshot 2026-07-09 143310.png]]

Early on we chose a test case: three co-workers in a truck delivery co-op deciding how they feel about AI in the next dispatch platform they plan to join. We defined two axes of divergence (profitability to well-being, tech optimism to tech scrutiny) and gave each character a backstory, motivators and a starting position on both axes. As the exchange goes on, each stance shifts, and the screen shows the turn history, each speaker's available moves, and a map where positions drift together or apart.
:::


## Alpha prototype

The alpha prototype is online and running demos. There are three ways to use it: run the existing simulations and watch the negotiations unfold; craft your own simulations by defining the agents and the axes they sit on; or look under the hood, where the backend exposes the prompt sent to the LLM so you can read it and even modify it to change how the characters behave.

:::carousel
![[02_SIMULATION_START.png]]
![[03_SIMULATION_ONGOING (HOVER EFFECTS).png]]

![[04_CONCLUSION.png]]

:::
## Backstory

:::carousel
![[T3_UiMockups-01.png]]
:::

<span class="u">Building on counter-twinning:</span><br>
This project is a continuation of the third counter-twin I developed during my MFA in Design, the Ideological Simulator, in which student protestors, representatives of the leadership and local residents were made to talk about the presence of the Gazaplatsen camp in Gothenburg. The first interface (above, left) was an illustrated map of the campus with a political compass and speech bubbles. More details on the original project can be found in the [Counter-Twinning in Gothenburg](/projects/counter-twinning-in-gothenburg/) page.

