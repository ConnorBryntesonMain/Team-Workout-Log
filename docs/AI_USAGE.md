Connor:

Tools: Claude Code, using Claude Opus 5.5 for planning / complex features and Claude Sonnet 5.5 for smaller implementation tasks / fixes.

Why: I used AI mainly to make up for my limited JavaScript experience. I made the architecture and design decisions myself; AI helped me implement them.

When: I used AI mainly during implementation and debugging. The overall structure were written without AI.

How: I followed a spec-driven process. For each feature I wrote a spec describing the expected behaviour, inputs and edge cases, gave it to Claude Code, and reviewed the generated code against it. When I didn't understand code, I asked Claude to explain it before accepting it. Every change was tested by manual testing / unit tests / method before being pushed; untested code was never pushed.

Limitations: A few parts of the JavaScript I don't fully understand, mainly the client side and the use of JSX. I am limited in my understanding of how and why should make certain design decisions within the UI.


Jax:

When using AI (Microsoft Copilot), I focused on implementation instead of design. All decisions about the design of the app were made by me, but the code implementation was often AI-generated with personal overhead. This looked like having requirements and design decisions ready, using AI-generated code as a starting point, reviewing the code, investigating where I didn’t understand parts of the code (because I am unfamiliar with js), then testing it in the app to ensure functionality. 
