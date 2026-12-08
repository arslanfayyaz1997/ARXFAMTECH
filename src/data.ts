const t=(n:string,d:string,c:string,h:number)=>({n,d,c,h});
export const tracks=[
t('UI/UX Design','User-centered design, wireframing, prototyping and modern interfaces.','Design',150),
t('Prompt Engineering','Effective AI prompting and modern AI tools.','AI',170),
t('Front-End Development','Responsive interfaces with HTML, CSS, JavaScript and modern frameworks.','Development',140),
t('Web Development','Frontend, backend and full-stack web development.','Development',130),
t('Artificial Intelligence & Machine Learning','AI concepts, machine learning models and intelligent applications.','AI',190),
t('Backend Development with Supabase','Authentication, databases, APIs and backend integrations.','Development',120),
t('Python & Automation','Python programming and automating repetitive tasks.','Development',110),
t('GitHub & Open Source Development','Version control, repositories, workflows and collaboration.','Development',100),
t('AI Workflow Automation','Connect AI tools, APIs and platforms to automate business processes.','AI',160),
t('Data Analytics & Visualization','Analyze datasets, extract insights and build visualizations.','Data & Security',180),
t('Cloud & DevOps Engineering','Cloud infrastructure, deployment and DevOps fundamentals.','Data & Security',200),
t('Software Testing & QA Automation','Testing, bug detection and automated quality assurance.','Data & Security',95),
t('AI Chatbot & RAG Development','Build chatbots and knowledge-based apps using RAG.','AI',175),
t('Cyber Security','Security fundamentals, vulnerabilities and safe digital practices.','Data & Security',210),
t('Flutter Development','Cross-platform mobile apps with Flutter and Dart.','Development',155)];
export const trackFilters=['All','Development','AI','Design','Data & Security'];
export const services=[['Custom Software Development','Tailored software built around your workflow.'],['SaaS Development','Subscription products from MVP to scale.'],['Web Design','Clear, modern interfaces for your brand.'],['Web Development','Fast, accessible, maintainable websites.'],['Brand Design','Identities that look consistent everywhere.'],['Graphic Design','Visuals for social, print and product.'],['WordPress Development','Editable sites your team can manage.'],['Logo Design','Distinctive marks and usage guides.'],['AI Automation & AI Agents','Agents that handle repeat work for you.'],['Business Process Automation','Connect tools and remove manual steps.'],['AI Chatbots & RAG Systems','Chatbots grounded in your own documents.'],['API & Third-Party Integrations','Make your systems talk to each other.']];
export const steps=[['Apply & get started','Complete the application and pick your preferred internship track.'],['Selection & onboarding','Selected candidates receive confirmation and onboarding instructions.'],['Learn & build','Work on practical projects with guidance throughout the program.'],['Project submission','Submit completed projects through the internship portal for review.'],['Completion & recognition','Eligible interns receive a certificate and Letter of Recommendation after completing the required process.']];
export const projects=[['Real-Time Analytics Dashboard','Analytics Dashboards','Live metrics for business teams.',['React','Supabase']],['AI-Powered Chatbot','AI Agents','Answers questions from company documents.',['RAG','Python']],['Business Automation System','AI Agents','Automates approvals and reporting.',['n8n','APIs']],['E-Commerce Platform','E-Commerce','Storefront with cart and checkout.',['React','Stripe']],['Mobile Application','Mobile Applications','Cross-platform app for learners.',['Flutter','Dart']],['Internship Management Platform','Analytics Dashboards','Applications, tracks and submissions.',['TypeScript','Supabase']]] as [string,string,string,string[]][];
export const partners=[['Google Cloud','Technology'],['Supabase','Technology'],['GitHub','Technology'],['Sentry','Technology'],['Freshworks','Technology'],['Zoho','Technology'],['Cisco Networking Academy','Learning'],['Coursera','Learning'],['Udemy','Learning'],['Paytm','Campus Network']];
