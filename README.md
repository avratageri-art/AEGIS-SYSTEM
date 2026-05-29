AEGIS System:-

Overview 

AEGIS System (Advanced Forensic Intelligence Node) is a full-stack, browser-based OSINT
(Open-Source Intelligence) platform that aggregates Al-powered digital investigation capabilities into a single, cyber-aesthetic interface. Built using React , TypeScript, and Vite, with an Express.js backend, the application enables users to run multi-modal intelligence scans against public targets - persons, domains, emails, phone numbers, and usernames - and visualise the resulting data as an interactive force-directed graph.

The platform integrates four distinct investigation modes inspired by established real-world
OSINT tools: Maltego (relationship mapping), Epieos (email and phone intelligence), Maigret
(social profile discovery), and Google Dorking (document and deep-web enumeration). All Al
inference is delegated to Google Gemini with GoogleSearch grounding, while social-media
probing is handled directly by the backend server, which pings 65+ platforms to verify username existence in real time.

Results are visualised in a neon-themed, force-directed graph with colour-coded node types,
and can be exported as Markdown or PDF intelligence reports. 

Goal

AEGIS System aims to make professional-grade OSINT accessible through a single, visually
compelling web interface. Key goals include:

. Automate multi-source intelligence gathering with minimal user input
. Surface publicly available data in a structured, traversable graph format
. Support investigation pivoting - clicking a node reveals its metadata and external links
. Produce exportable, professional intelligence reports (Markdown and PDF)
