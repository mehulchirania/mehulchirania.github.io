/* All portfolio content in one place. No savings or percentage claims. */
const T=(n,i,c,k,inv)=>({n,i,c,k,inv});
const TECH=[
 T('Databricks','databricks.svg','#ff3621','Data platform'),T('Snowflake','snowflake.svg','#29b5e8','Data platform'),
 T('Apache Spark','apachespark.svg','#e25a1c','Processing'),T('Python','python.svg','#3776ab','Language'),
 T('AWS','aws.svg','#ff9900','Cloud'),T('Azure','azure.svg','#2f8fe6','Cloud'),T('SQL','sql.svg','#5b8def','Databases'),
 T('Delta Lake','delta.png','#00add4','Data platform'),T('Airflow','airflow.svg','#00c7d4','Orchestration'),
 T('Kafka','apachekafka.svg','#c9d1e4','Streaming',1),T('NiFi','apachenifi.svg','#728e9b','Ingestion'),
 T('MarkLogic','marklogic.png','#e0344b','Databases'),T('Neo4j','neo4j.svg','#4581c3','Databases'),
 T('Power BI','powerbi.svg','#f2c811','Analytics'),T('JavaScript','javascript.svg','#f7df1e','Language'),
 T('Git','git.svg','#f03c2e','Engineering practice'),T('GitHub','github.svg','#c9d1e4','Engineering practice',1),
 T('Jenkins','jenkins.svg','#d24939','Engineering practice'),T('pytest','pytest.svg','#0a9edc','Testing')];
const ico=t=>`<img src="/site/ic/${t.i}" alt="" width="22" height="22"${t.inv?' class="inv"':''}>`;

const CASES=[
 {k:'Retail analytics, Nike',t:'Multi-region lakehouse expansion',
  p:'Adding Canada inventory and purchase orders to North America analytics risked breaking US reporting. A product-master join was also double-counting availability.',
  b:'Daily incremental pipelines and repeatable historical backfills, with separate US and Canada write paths and automated quality gates.',
  o:'Canada launched with no regressions in US reporting, and inventory verified across the gold tables.',
  g:['PySpark','Databricks','Snowflake','spark-expectations']},
 {k:'Platform modernization, Nike',t:'AI-ready observability',
  p:'Brittle legacy Airflow DAGs and silent startup failures slowed down every incident.',
  b:'A shared Python alerting framework that streams structured errors to Slack for an internal LLM ops agent, plus a move to Databricks Workflows and AWS Graviton.',
  o:'Legacy DAGs retired, leaner compute, and automated triage across the data products.',
  g:['LLM Ops','Brickflow','AWS Graviton','Python']},
 {k:'Healthcare, Datavid',t:'Healthcare APIs and data layer',
  p:'Slow queries and strict compliance rules across a multi-source member dataset.',
  b:'NiFi ingestion into MarkLogic, with role-secured search and export APIs, audit logging, index tuning and Swagger docs.',
  o:'Faster search, and audited API releases that matched the business spec.',
  g:['REST APIs','RBAC','Apache NiFi','MarkLogic']},
 {k:'Insurance, ValueMomentum',t:'Cloud migration and delivery',
  p:'A growing backlog, recurring BI failures, and an open question: move Databricks SQL workloads to Snowflake or not?',
  b:'Auto Loader pipelines, Snowflake semantic models and workload benchmarks, while running sprints as Offshore Lead and Product Owner.',
  o:'The recurring reporting failures stopped, and the backlog came down.',
  g:['Snowflake','Azure','Delta Lake','Product ownership']}];

const SITES=[
 {n:'GR Jewellers',i:'grjewellers.jpg',u:'https://grjewellers.in',d:'Jewellers in Ballari, internal billing portal live too'},
 {n:'SVE Castings',i:'sve.jpg',u:'https://svecastings.com',d:'Alloy steel foundry, Ballari'},
 {n:'Hotel Royal Fort',i:'hotel.jpg',u:'https://hotelroyalfort.in',d:'3-star hotel, Ballari'},
 {n:'Studio Envelope',i:'studio.jpg',u:'https://www.studioenvelope.com',d:'Architecture and interiors, Bengaluru'},
 {n:'Mind Power',i:'mindpower.png',u:'https://mindpowersolutions.in',d:'Solar and water solutions, Ballari'},
 {n:'Golchhashree Polymers',i:'golchha.png',u:'https://golchhashree.com',d:'Chemicals distribution, Kolkata'},
 {n:'Shubham Shyam',i:'shubham.jpg',u:'https://shubhamshyam.in',d:'Teaching and poetry, Mumbai'}];
const dom=s=>s.u.replace(/https:\/\/(www\.)?/,'');

const JOBS=[
 {c:'Knowledgeforce',r:'Senior Data Engineer, client Nike',w:'Mar 2026 to now',y:[2026,2026],
  l:['Retail analytics, search clickstream and marketing CRM data products on Databricks, Delta Lake, Unity Catalog and Snowflake.','Owns production reliability, CI/CD for analytics views, and on-call support across teams.']},
 {c:'ValueMomentum',r:'Senior Software Engineer, Offshore Lead',w:'May 2024 to Jan 2026',y:[2026,2024],
  l:['Insurance policy and claims platform on Databricks, Snowflake, Azure Data Lake and MarkLogic.','Led the offshore engineering and support team as Product Owner, running sprints and overnight incident triage.']},
 {c:'Datavid',r:'Consultant',w:'Feb 2022 to May 2024',y:[2024,2022],
  l:['Data ingestion and backend APIs for a healthcare platform with 300K+ members, on Apache NiFi and MarkLogic.','Turned business requirements into tested, documented REST APIs.']},
 {c:'Tata Consultancy Services',r:'Systems Engineer',w:'Jul 2018 to Feb 2022',y:[2022,2018],
  l:['MarkLogic and JavaScript backends and REST APIs for financial portfolio data.','Automated data reconciliation, and was the security contact for audits and disaster-recovery readiness.']}];

const CERTS=[
 {n:'Databricks',d:'Data Engineer Associate',w:'Jul 2025',i:'databricks-data-engineer-associate',c:'#ff3621',u:'https://credentials.databricks.com/fa662a97-2f48-4536-8cfb-2a9e3f2de8d3#acc.Wf8tPDRB'},
 {n:'Snowflake',d:'SnowPro Core',w:'Sep 2025',i:'snowflake-snowpro-core',c:'#29b5e8',u:'https://achieve.snowflake.com/1527c8f2-08b9-4f2c-9095-87ad4d0d26c8#acc.ZTUFJmwc'},
 {n:'Microsoft',d:'Azure Fundamentals AZ-900',w:'Jul 2025',i:'azure-az-900',c:'#2f8fe6',u:'https://learn.microsoft.com/en-us/users/mehulchirania-5056/credentials/2ff8e7feedf1f91d'},
 {n:'Neo4j',d:'Certified Professional',w:'Jul 2025',i:'neo4j-certified-professional',c:'#4581c3',u:'https://graphacademy.neo4j.com/c/6298e1f4-4568-4893-9902-36266aae4a34'},
 {n:'MarkLogic',d:'Certified Developer, Version 12',w:'Apr 2026',i:'marklogic-certified-developer',c:'#e0344b'}];
const EDU='B.Tech, Vellore Institute of Technology (VIT), 2014 to 2018';
const LI='https://www.linkedin.com/in/mehul-chirania',GH='https://github.com/mehulchirania';
const CV='/assets/Mehul_Chirania_CV.pdf';
