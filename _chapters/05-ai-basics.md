---
title: _AI basics_
who: Procurement teams
what: Overview of generative AI and agentic AI technologies, common use cases, and limitations and risks
---

## What is AI

Artificial intelligence, or AI, is a term that describes computer systems designed to perform complex human-like tasks, such as perception, communication, analysis, and content creation.

An overview of different forms of AI include:

* **Machine learning,** which maps input data (often structured or numeric) to outputs such as predictions or classifications.

* **Deep learning**, a branch of machine learning, uses multilayer neural networks to learn from complex, unstructured inputs like images, text, or video, and can produce outputs ranging from simple labels to complex generated content.

* **Generative AI** uses deep learning models to generate new content, such as text, images, audio, or code, based on patterns learned from training data; these models are typically further trained, often with human feedback, to produce helpful responses. Large language models (LLMs) are a form of generative AI.

* **Agentic AI** builds on generative AI technology like LLMs and connects it with databases and tools to independently perform complex tasks based on new and evolving inputs. Agentic AI can be particularly effective for writing and testing code, and governments are starting to explore [leveraging agentic AI](https://agenticstate.org/projects/finland.html) to support direct service delivery.

This guidance is focused on generative AI and agentic AI. We highlight specific considerations for each technology when relevant.

{% callout lightbulb %}

### Defining artificial intelligence

There is no one single standard way of defining artificial intelligence and its various forms. For further information on how entities define AI, check out:

* The definition provided in the [John S. McCain National Defense Authorization Act for Fiscal Year 2019](https://www.congress.gov/115/bills/hr5515/BILLS-115hr5515enr.pdf), a commonly referenced US federal definition
* [The EU Artificial Intelligence Act: General Provisions: Definitions](https://artificialintelligenceact.eu/article/3/)
* The International Organization for Standardization’s [What Is Artificial Intelligence (AI)?](https://www.iso.org/artificial-intelligence/what-is-ai)
{% endcallout %}

## What is generative AI

Generative AI is a type of AI that can *generate* new content in response to requests, using patterns learned from its training data. The technology has  evolved from simple image and text generation to multi-modal models that can generate content that can be challenging to distinguish from human-created content. Generative AI use cases range from text summarization, to question answering, to digital art creation, to code generation, and beyond.

## What is agentic AI

Agentic AI connects generative AI to tools, such as web search, databases, or email. The model never acts directly: it generates a request for an action, in a format it was trained to use, and the software around it (the "harness") carries out the request and passes the result back. The model then generates its next request, and so on, until the task is done. "Agentic" refers to this ability to work toward a goal independently, without step-by-step guidance from a person.

AI agents can communicate with each other and other software systems to automate existing processes, and can respond to information coming in from those systems (such as new emails, documents, or alerts) without a person passing it to them. They are given descriptions of the tools and systems they can use, so they can handle workflows where the next step depends on what happened before.  Often the AI solutions that people interact with now are agentic. For example, any time you use an AI assistant that searches the web to answer your question, you are using agentic AI.

## The AI Stack

AI technology encompasses a lot of different functions. The set of technologies that work together to perform these functionalities is known as the AI technology stack. This stack can be thought of as three layers that build on each other and work together: the foundation layer, middle layer, and application layer.

{% collapsible Foundation layer: the model infrastructure %}
At the bottom of the stack are the foundation models (like OpenAI's GPT, Anthropic's Claude, Google's Gemini, or AWS’ Ergo) and the infrastructure needed to run them. Generative and agentic AI are powered by foundation models. Foundation models are large neural networks. They are pre-trained on tremendously large sets of data. Initially these models were created based on publicly available data, such as large portions of the internet, books, and other text sources. Now models are also trained on licensed and synthetic data. Models can be closed or open-weight.
{% endcollapsible %}

{% collapsible Middle layer: integration services %}
The middle layer makes the foundation models useful for specific tasks. This includes the application programming interface (API) services that provide access to foundation models, development tools for customizing AI capabilities, and security and governance frameworks, as well as integration services that connect AI with existing systems.

For agentic AI, this layer also contains the connectors that let AI use other systems, such as email, databases, or case management software, and the harness that carries out the model's requests. This is where buyers decide what an AI system can access, which actions it may take on its own, which need human approval, and how its activity is logged and audited.
{% endcollapsible %}

{% collapsible Application layer: solutions %}
The top layer consists of the actual applications that people interact with. These might be AI-powered document processing systems, chatbots for public services, content generation solutions for organizational communications, or specialized analytical applications.

{% callout lightbulb grey %}
To understand the AI stack, it can be helpful to think of it like an airplane. The **foundation layer** is like the engine. Just as an engine is needed to get the airplane off the ground, the foundation layer is essential for generative capacity. The **middle layer** is like the body of the aircraft. It is the recipient of the engine’s power, and is what makes the engine usable for flight. It’s also customizable to meet your purposes. For generative AI, this is the layer that takes the model's power, customizes it, and makes it usable. The **application layer** is like the cockpit. Just like a pilot uses instruments and controls to direct the airplane, a user interacts with applications to use the AI model.

To take the airplane example further, **agentic AI** could be considered the autopilot: it’s technology that is intended to be fully capable of flying the airplane, but you’d still want human oversight to deal with emergencies and make sure all goes well.
{% endcallout %}

Most of the technologies in the AI tech stack are cloud-based. While not the focus here, this means that there are also additional hosting infrastructure considerations when buying AI.
{% endcollapsible %}

## When to consider AI

Generative AI can be compared to a highly capable new hire. It has broad knowledge from training on a wide range of material, but it was not trained on your organization, its rules, or its way of working. It does its best work when you give it clear direction and the context it needs, and it tends to fall short when that context is missing. You also remain the judge of whether its work is good: you wouldn't give a new hire a task where you can't tell what "good" looks like, or let them make high-stakes decisions without oversight. AI output usually sounds confident and correct, even when it isn't, so this matters most when you are not an expert in the subject. In that case, either don't base important decisions on its output, or have an expert check it.

AI agents don’t just produce content; they take actions. If generative AI is like a new hire you’re paired with, agentic AI is like one to whom you have delegated a whole task. It can pause for your approval at key steps, or work from start to finish on its own: from receiving a request, to gathering information, to taking actions in other systems. The same limits apply, with higher stakes. It needs the right context and clear limits on what it may do. And because you see less of its work along the way, it matters more to decide in advance which actions need your approval, and to check the result.

AI is great at producing results that are *plausible*. However, *plausible* is not *true or correct*. This is an important distinction. AI can also struggle with uncommon or unusual situations or recent events (even when it checks sources such as the web). Agentic AI also connects multiple tools, so an incorrect output from one of them could feed into another step that it processes inaccurately, leading to a final response that is impacted by multiple stages of errors.  Together, these factors mean that thoughtful moments for human review and approval of AI-generated content matter.

**Consider using AI for:**

* IT modernization and development
* Repetitive tasks, such as low-risk administrative activities
* Multi-step processes with clear rules and human checkpoints, such as checking applications for missing documents
* Creating a synthesis of many different types of data

* Generating first drafts or options for human review

**Avoid using AI for:**

* Letting AI make final decisions for high-stakes or high-risk cases
* Decisions that require transparency and explainability

* Situations where the underlying data is low-quality, incomplete, or biased
* Actions that cannot easily be undone, without human approval
* Tasks where no one can check if the output is correct

## AI use cases

As public and private sector organizations are moving from pilot to widespread implementation of AI technologies, several use cases have emerged.

{% collapsible indented: Document intelligence: %}
AI can be configured to automatically read, summarize, and extract key information from thousands of pages in minutes – work that could take staff weeks to complete. This means that AI has the potential to improve how agencies handle documents, from complex regulations to registration forms. Ultimately, this may result in faster service delivery, better compliance, and significant operational savings. For example, document intelligence for the procurement function could look like having a “super-paralegal” who instantly flips through thousands of contracts, regulations, or vendor proposals and highlights the clauses you need.
{% endcollapsible %}

{% collapsible indented: Supporting service delivery: %}
AI powers intelligent assistants, such as chatbots for internal or external use, which can answer thousands of inquiries simultaneously, providing information and processing routine requests automatically. These systems can integrate with existing service channels, while potentially reducing wait times and freeing up staff for complex cases. The technology can support consistent service levels in some domain areas while scaling automatically to meet demand peaks, with the potential for improving satisfaction while reducing operational costs. Imagine you’re running a call center during the scheduled enrollment period for a public health insurance program. Normally, you’d need to bring in dozens of temporary staff to handle the flood of calls. AI is like having a scalable team of front-desk clerks who answer routine questions and process simple requests automatically, such as updating an address or submitting a form, or scheduling a call with a human to deal with unusual circumstances.
{% endcollapsible %}

{% collapsible indented: Transcription and translation: %}
AI can create real-time text documentation of meetings or calls, as well as provide rapid translations. This functionality can help improve internal efficiency. For example, social workers can spend less time taking notes and more time on working directly with their clients, and public-facing documents can be quickly translated into different languages. Live simultaneous translation can also enable more community members to better participate in public meetings.
{% endcollapsible %}

{% collapsible indented: IT modernization and development: %}
Software development is one of the areas where AI is most mature. AI coding agents can take a task, such as fixing a bug or updating an outdated system, and work through it across a whole codebase, writing the changes, running tests, and proposing the result for a developer to review. Agents can also speed up the response when systems fail. For example, an agent could detect an outage, gather the relevant logs, notify the right team members, draft the incident report, and propose a fix or rollback for an engineer to approve. AI-generated code still needs human review and security testing before it goes live, and agents should only have the system access they need for the task.
{% endcollapsible %}

{% collapsible indented: Data analysis and insights: %}
AI tools can process and analyze vast amounts of information from multiple sources – including reports, sensors, and operational data – to identify patterns and generate actionable insights that improve service delivery. These capabilities can help agencies make data-driven decisions, optimize resource allocation, and proactively address emerging challenges. This can reduce the manual effort required for complex analysis while enabling more responsive and effective public sector services. For example, staff can ask questions about data in plain language, or leverage AI to [summarize large volumes of written feedback](https://www.gov.uk/government/publications/consult-register-your-interest/consult-ai-tool).

However, there is no magic behind data analysis. The model will always give you an answer, but if the data is biased, the answer will be biased too. This is why it matters that your source data is representative and is of high quality.
{% endcollapsible %}

{% callout pin %}

### More on public sector AI use cases

* The Agentic State is tracking cases of AI use in government in their [Agentic State observatory](https://agenticstate.org/)
* The State of California in the US offers a [table](https://www.genai.ca.gov/choose-your-journey/procure-tool/identify-business-need/identifying-use-cases/) with use cases
* McKinsey offers a [global overview of use cases](https://www.mckinsey.com/industries/public-sector/our-insights/unlocking-the-potential-of-generative-ai-three-key-questions-for-government-agencies) organized by archetype
* Dansk Industri published a white paper on [responsible use of AI assistants in the public and private sectors](https://www.danskindustri.dk/globalassets/brancher/di-digital/2024/dokumenter/di-digitaliseringspolitik-2024-ai-hvidbog-lang-version_uk.pdf?v=251009).
* Stanford University Human-Centered Artificial Intelligence has issued a [brief on validating claims about AI for policymakers](https://hai.stanford.edu/policy/validating-claims-about-ai-a-policymakers-guide).
* AI can also be leveraged in the procurement process itself. See OCP's blog post [AI in public procurement: between experimentation and impact](https://www.open-contracting.org/2026/07/09/ai-in-public-procurement-between-experimentation-and-impact/)
{% endcallout %}

## AI limitations and risks

AI solutions hold strong potential to improve organizational efficiency and improve service delivery, but with these opportunities comes risk. It’s critical to understand the limitations of these systems so that your organization can use them strategically, responsibly, and safely.

Common limitations include:

{% collapsible indented: AI solutions hallucinate. %}
Hallucinating means making up information, like facts, figures, or citations, and presenting it confidently as if it were true. Hallucination rates vary by model, and [continue to fall](https://www.nature.com/articles/d41586-026-03753-1), [but no model is hallucination-free](https://www.nytimes.com/2025/05/05/technology/ai-hallucinations-chatgpt-google.html). Examples of hallucinations will be different depending on your use case, but could look like generating a realistic-sounding policy citation that doesn't actually exist, or providing inaccurate or illegal advice to business owners through a chatbot. AI’s tendency to hallucinate makes it essential to have a human-in-the-loop to review and think critically about the results, especially for decision-making that directly impacts service delivery.

Agentic AI hallucinations can be particularly worrisome since they have the potential to impact workflows. For example, if the agent generates false information and then acts on it, incorrect data can rapidly spread, escalating errors in the final output.

For the public sector, AI hallucinations could have severe real-world implications. Organizations must be confident in their use case and solution before using it extensively, and be thoughtful about human review.
{% endcollapsible %}

{% collapsible indented: AI results depend on their training data. %}
AI solutions are only as good as the data they are trained on. For example, if your model is only trained on data up to a certain cutoff date, it would be unable to tell you current regulations (unless it is connected to up-to-date sources). This is why understanding the training data sources, quality, and biases matters a lot. This is especially true for your own data if you will be using it to further refine the model.
{% endcollapsible %}

{% collapsible indented: AI solutions have a limited ability to explain their results. %}
AI solutions cannot explain in perfect detail how they arrived at their conclusions. This lack of explainability can be fine in some situations, but not ok in others where explainability is critical and a matter of legal risk. For example, an AI chatbot that provides assistance with navigating an unemployment application can be ok, while using an AI system to make decisions around qualifying for public benefits could expose governments to legal concerns given an individual’s right to due process.

AI solutions produce results that can be hard to trace or reproduce. Since AI solutions can work independently and with minimal human intervention, this can make testing, debugging, and determining where an AI model has gone wrong a challenge. AI solutions can also give different outputs with the same inputs. Requiring solutions to show their reasoning and sources, or logging every action, can reduce but not eliminate this risk.
{% endcollapsible %}

{% collapsible indented: Agentic AI requires careful design and controls. %}
An AI agent is only as reliable as its setup. It needs a clearly defined task, and access to the right systems and data. It also needs clear limits on what it can do, such as which actions it may take on its own, which need human approval, and which are blocked. Many government systems lack the interfaces (APIs) that agents need, and those that have them were designed for people acting responsibly, not for limiting and logging what an agent does. Fixing this can be a significant project, to scope and budget before buying. Agents also need testing before launch and monitoring afterwards, including logs of every action taken.
{% endcollapsible %}

{% collapsible indented: AI solutions require ongoing support, which has cost implications. %}
When implemented thoughtfully, investments in AI can deliver returns through improved efficiency and service quality. However, the limitations we explore here have real cost implications for implementation. Many AI solutions charge based on usage, and costs can be hard to predict, especially for agents.  Moreover, the need for human oversight, data quality improvements, and ongoing monitoring means AI adoption involves more than just technology costs. Organizations should budget for additional staff time to review AI outputs, potential data preparation work, and ongoing performance monitoring.
{% endcollapsible %}

{% collapsible indented: AI solutions create new security and privacy risks. %}
When organizations use AI tools, the vendor's terms determine whether the information they share with the tool is stored, who can access it, and whether it can be used to train future models. Given that governments work with a lot of personally identifiable information, it is critical to review these terms carefully. While most government versions of AI tools don’t use customer data for training by default, terms can vary and change. AI systems also need appropriate permissions to ensure that they can only access the information that they are supposed to. Otherwise, people - and agents! - can take action based on information they shouldn’t have.

Agentic AI also exposes organizations to a new type of dangerous cyberattack called prompt injection. Because AI agents cannot always tell the difference between human instructions and text in the content they are asked to review, bad actors can hide instructions for agents in documents, emails, or web pages. This can result in an AI agent sharing sensitive information, improperly changing records, or otherwise taking actions that the human user hasn’t asked for. Thoughtful permission settings, human approval, and restrictions around data sharing can help mitigate this risk. However, there isn’t yet a way to reliably prevent prompt injection.
{% endcollapsible %}
