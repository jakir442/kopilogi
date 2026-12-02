# Kopilogi Data Science

**Data Science Capstone Project | ASAH 2026 — Team A26-CS185**

## Overview

This repository contains the Data Science workflow and deliverables for the Kopilogi Capstone Project, a web-based information platform developed for Kopilogi, a coffee shop and culinary business with three active branches in Garut and Tasikmalaya, Indonesia.

The Data Science work focuses on collecting, assessing, cleaning, validating, and analyzing business information to support the Kopilogi website and AI-powered chatbot.

In addition to Exploratory Data Analysis (EDA), the project includes FAQ dataset preparation, Knowledge Base development in PDF and JSON formats, and data documentation for integration with the Full-Stack and AI Engineer teams.

## Project Objectives

- Collect and organize Kopilogi's menu, branch, and business information.
- Perform data assessing, cleaning, and validation.
- Conduct Exploratory Data Analysis to answer business questions.
- Analyze customer information needs using available survey responses.
- Generate business insights and recommendations.
- Prepare structured FAQ datasets for the Kopilogi website.
- Develop Knowledge Bases to support chatbot development using Retrieval-Augmented Generation (RAG).
- Prepare data documentation and integration handoff materials.
- Demonstrate sales analytics using a separate public dataset.

## Tech Stack

| Technology | Purpose |
|---|---|
| Python | Data processing, analysis, and automation |
| Pandas | Data manipulation, cleaning, and validation |
| NumPy | Numerical data processing |
| Matplotlib | Data visualization |
| OpenPyXL | Excel data processing |
| Jupyter Notebook | Data Science workflow and documentation |
| Microsoft Excel | Initial dataset collection and organization |
| ReportLab | PDF Knowledge Base generation |
| JSON | Structured data exchange and chatbot Knowledge Base |
| Git & GitHub | Version control and team collaboration |

## Project Structure

The following structure represents the Data Science workspace developed throughout the project. Exact notebook filenames and exported files should be checked against the latest local repository before committing.

```text
data-science/
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── external/
│
├── notebooks/
│   ├── 01_data_assessing.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_exploratory_data_analysis.ipynb
│   ├── 04_branches_assessing.ipynb
│   ├── 05_branches_cleaning.ipynb
│   ├── 06_branches_eda.ipynb
│   ├── 07_survey_assessing.ipynb
│   ├── 08_survey_cleaning.ipynb
│   ├── 09_survey_eda.ipynb
│   ├── 10_sales_assessing.ipynb
│   ├── 11_sales_cleaning.ipynb
│   ├── 12_sales_eda.ipynb
│   ├── 13_general_information_assessing.ipynb
│   ├── 14_general_information_cleaning.ipynb
│   ├── 15_final_data_validation.ipynb
│   ├── 16_knowledge_base_preparation.ipynb
│   └── 17_website_knowledge_base_preparation.ipynb
│
├── knowledge_base/
│   ├── pdf/
│   │   ├── umum.pdf
│   │   ├── kopilogi_cikuray.pdf
│   │   ├── waroeng_kopilogi.pdf
│   │   ├── kopilogi_tasik.pdf
│   │   └── website_kopilogi.pdf
│   │
│   ├── json/
│   │   ├── umum.json
│   │   ├── kopilogi_cikuray.json
│   │   ├── waroeng_kopilogi.json
│   │   ├── kopilogi_tasik.json
│   │   └── website_kopilogi.json
│   │
│   ├── faq/
│   │   ├── faq_dataset.csv
│   │   └── faq_dataset.json
│   │
│   └── website/
│       ├── website_features.csv
│       ├── website_guides.json
│       ├── website_faq.csv
│       └── website_faq.json
│
├── reports/
│   ├── data_dictionary.md
│   ├── final_validation_report.csv
│   ├── final_validation_issues.csv
│   ├── faq_implementation_report.md
│   ├── faq_final_review.csv
│   ├── website_feature_assessment.csv
│   ├── website_kb_validation.csv
│   ├── website_kb_final_validation.csv
│   └── website_functional_test.csv
│
├── handoff/
│   ├── README.md
│   ├── data_contract.md
│   ├── integration_checklist.md
│   └── website_kb_handoff.md
│
└── README.md
```

## Datasets

The project uses several datasets with different purposes and levels of verification.

| Dataset | Records | Description |
|---|---:|---|
| Menu Catalog | 183 | Menu names, categories, descriptions, prices, and branch references |
| Branch Information | 3 | Branch locations, operating hours, facilities, and contact information |
| General Information | 9 | Business history, profile, services, and general business information |
| Customer Survey | 100 | Customer information needs and website expectations |
| Public Coffee Shop Sales | 149,116 | External sales transactions for analytical demonstration |

### Data Classification

**Actual Business Data**

Menu, branch, and general information datasets were collected from available Kopilogi business information sources.

Branch and general information records have been updated to `verified_pic` according to the latest dataset, while menu records remain `source_checked`.

**Customer Survey**

The survey dataset contains:

- 2 actual responses.
- 98 dummy responses.

Actual and dummy responses are processed separately. The two actual responses are insufficient for making representative conclusions about all Kopilogi customers.

**Public Sales Dataset**

The Coffee Shop Sales dataset contains 149,116 transaction records from January to June 2023.

This dataset is used exclusively for data analysis and dashboard demonstration. It does not represent actual Kopilogi transactions or revenue.

## Data Science Workflow

### 1. Business Understanding

Identify the information management challenges faced by Kopilogi and formulate business questions related to menu information, branch completeness, customer information needs, and data utilization.

### 2. Data Gathering

Collect business information from available sources, including business documentation, interviews, menu catalogs, branch information, and survey responses.

### 3. Data Assessing

Evaluate dataset quality through:

- Missing value analysis.
- Duplicate detection.
- Data type validation.
- Data consistency checks.
- Source and verification status assessment.
- Relationship validation between datasets.

### 4. Data Cleaning

Prepare consistent and structured datasets by standardizing text, categories, data formats, and missing value representations while preserving source metadata.

### 5. Exploratory Data Analysis

Perform descriptive analysis of menu distribution, price characteristics, branch information completeness, customer survey responses, and public sales transaction patterns.

### 6. Data Validation

Validate the cleaned datasets before they are used for website features and Knowledge Base preparation.

The validation process includes record uniqueness, positive prices, valid branch relationships, metadata consistency, and source verification checks.

### 7. Knowledge Base Preparation

Transform cleaned business datasets into structured Knowledge Bases for the Kopilogi chatbot.

Knowledge Bases are organized by business scope and branch to reduce the risk of mixing information between locations.

### 8. FAQ Preparation

Prepare structured question-and-answer datasets based on verified or traceable business information.

FAQ records include intent labels, source references, verification metadata, and publication status.

### 9. Website Knowledge Base Preparation

Analyze website source code to document public features, navigation routes, usage guides, and website-specific FAQ.

### 10. Documentation and Handoff

Prepare data dictionaries, validation reports, integration documentation, and Knowledge Base files for the Full-Stack and AI Engineer teams.

## Exploratory Data Analysis Results

### Menu Catalog Analysis

The menu dataset contains **183 catalog records** distributed across three branches.

| Category | Records | Percentage |
|---|---:|---:|
| Beverage | 110 | 60.11% |
| Food | 65 | 35.52% |
| Dessert | 6 | 3.28% |
| Package | 2 | 1.09% |
| **Total** | **183** | **100%** |

Additional findings:

- 114 unique menu names.
- 127 unique combinations of menu names and categories.
- Median menu price: IDR 22,500.
- Average menu price: approximately IDR 23,964.
- Minimum recorded price: IDR 10,000.
- Maximum recorded price: IDR 130,500.

These values describe catalog records, not actual sales or customer purchasing behavior.

### Branch Information Analysis

The dataset contains three active branches.

| Branch ID | Branch Name | City | Menu Records |
|---|---|---|---:|
| BR001 | Kopilogi Cikuray | Garut | 56 |
| BR002 | Waroeng Kopilogi | Garut | 71 |
| BR003 | Kopilogi Tasik | Tasikmalaya | 56 |

Branch information analysis results:

- Core information completeness: 100%.
- Supporting information completeness: 75%.
- Overall information completeness: 90.91%.
- Branch records marked `verified_pic`: 3 of 3.
- Missing GrabFood URLs: 3.

The identical menu catalogs recorded for BR001 and BR003 remain an item requiring source confirmation.

### Customer Survey Analysis

The customer survey was processed by separating actual responses from dummy responses.

Only two actual responses were available. Both selected price as their main information need.

One actual response was identified as inconsistent because its selected main information did not appear among the information types selected in the corresponding multiple-choice response.

Due to the limited actual sample, the results are treated as exploratory input rather than representative customer findings.

### Public Sales Data Analysis

The public Coffee Shop Sales dataset was analyzed to demonstrate transaction-based descriptive analytics.

Key results:

| Indicator | Value |
|---|---:|
| Transaction records | 149,116 |
| Total units sold | 214,470 |
| Total calculated sales | 698,812.33 |
| Unique products | 80 |
| Store locations | 3 |
| Analysis period | January–June 2023 |

The analysis covers monthly trends, product categories, store locations, top-selling products, and hourly transaction patterns.

**Important:** These results belong to the external public dataset and must not be presented as Kopilogi's actual sales performance.

## FAQ Dataset Development

The Data Science team prepared **26 initial business FAQ records** using the cleaned Kopilogi datasets.

The FAQ content covers business information, branch locations, operating hours, products, facilities, contact information, and ordering channels.

The FAQ website uses six user-friendly categories:

1. Tentang Kopilogi.
2. Cabang & Lokasi.
3. Menu & Harga.
4. Fasilitas.
5. Pemesanan & Layanan.
6. Kontak & Media Sosial.

Technical intent labels are retained separately from website display categories to support AI development.

The 26 FAQ records have been manually entered into the website FAQ management feature.

FAQ publication approval remains separate from technical data validation.

## Knowledge Base Development

The project prepares Knowledge Base documents in both PDF and JSON formats to support chatbot development.

### Business and Branch Knowledge Bases

| Knowledge Base | Scope | FAQ Records |
|---|---|---:|
| `umum` | General business information | 8 |
| `kopilogi_cikuray` | Branch BR001 | 6 |
| `waroeng_kopilogi` | Branch BR002 | 6 |
| `kopilogi_tasik` | Branch BR003 | 6 |
| **Total** | | **26** |

Each branch Knowledge Base includes structured branch information and menu records.

PDF files provide extractable document content, while JSON files preserve structured information and metadata.

### Website Knowledge Base

A separate Knowledge Base was developed to document the public-facing Kopilogi website.

The initial scope includes:

- 6 website features.
- 6 usage guides.
- 12 website FAQ records.

The website Knowledge Base covers the homepage, FAQ navigation, branch pages, menu catalogs, and menu detail pages.

The deliverables are:

- `website_kopilogi.pdf`
- `website_kopilogi.json`
- `website_features.csv`
- `website_guides.json`
- `website_faq.csv`
- `website_faq.json`

Website feature information was derived from source code assessment. Functional behavior on the deployed website requires separate testing.

## Data Validation and Quality Assurance

Validation is performed throughout the Data Science workflow.

### Dataset Validation

The initial final validation report contained:

| Status | Checks |
|---|---:|
| PASS | 22 |
| REVIEW | 4 |
| FAIL | 0 |

Subsequent dataset updates changed the verification status of branch and general information records.

The latest validation outputs should be used when reporting final counts, rather than relying on the initial results above.

### FAQ Validation

The FAQ preparation workflow includes:

- Unique FAQ ID checks.
- Source record validation.
- Branch relationship validation.
- Question duplication checks.
- Answer consistency checks.
- Publication status checks.

Of the 26 business FAQ records, 15 passed the implemented automated consistency checks, while 11 required additional content or website-feature review.

Automated validation does not replace factual review or publication approval.

### Knowledge Base Validation

PDF and JSON validation includes:

- File existence checks.
- JSON structure validation.
- PDF text extraction.
- FAQ question matching.
- Feature and guide relationship validation.
- Documentation of unresolved review items.

The Knowledge Bases remain subject to integration testing and chatbot response evaluation.

## Website and AI Integration

### Full-Stack Integration

The Data Science deliverables support the website through:

- Structured menu and branch information.
- FAQ questions and answers.
- Website category mapping.
- Data quality documentation.
- Integration handoff materials.

### AI Engineer Integration

Knowledge Base PDF and JSON files are prepared as candidate sources for a RAG-based chatbot.

The chatbot should use branch-specific information when answering questions about menu prices, operating hours, facilities, and locations.

When information is missing or unverified, the chatbot should avoid generating unsupported answers.

PDF and JSON files should be tested to determine the most suitable retrieval and indexing approach.

**Integration readiness does not automatically mean successful deployment or production approval.**

## Data Limitations

The project has several important limitations:

- Actual Kopilogi sales transaction data is unavailable.
- Customer survey analysis is based on only two actual responses.
- Dummy survey records cannot be treated as actual customer opinions.
- The public sales dataset does not represent Kopilogi transactions.
- Menu availability and best-seller status remain unknown.
- Menu verification status remains `source_checked`.
- Some FAQ answers depend on website features that require functional confirmation.
- Source code assessment does not guarantee successful behavior in production.
- Chatbot retrieval and response quality require additional testing.
- Public dataset licensing and usage conditions require confirmation before redistribution.

## Current Progress

### Completed Work

- [x] Business problem identification.
- [x] Business question formulation.
- [x] Menu data assessing, cleaning, and EDA.
- [x] Branch data assessing, cleaning, and EDA.
- [x] Customer survey assessing, cleaning, and exploratory analysis.
- [x] Public sales dataset assessing, cleaning, and EDA.
- [x] General information assessing and cleaning.
- [x] Dataset validation workflow.
- [x] Data dictionary and supporting documentation.
- [x] Preparation of 26 business FAQ records.
- [x] Preparation of four business Knowledge Bases in PDF and JSON.
- [x] Manual input of FAQ records into the website.
- [x] Website feature inventory and usage guide preparation.
- [x] Preparation of 12 website FAQ records.
- [x] Website Knowledge Base generation in PDF and JSON.
- [x] Knowledge Base validation scripts and reports.
- [x] Integration handoff documentation.

### Pending Review and Integration

- [ ] Complete outstanding FAQ content review.
- [ ] Confirm menu availability and best-seller information.
- [ ] Resolve outstanding source verification issues.
- [ ] Complete website functional testing.
- [ ] Confirm Knowledge Base integration with the AI Engineer team.
- [ ] Evaluate chatbot retrieval and response accuracy.
- [ ] Confirm final publication approval.
- [ ] Conduct customer review analysis if approved and required.

## Data Privacy and Usage

This repository is intended for academic and educational purposes as part of the ASAH 2026 Capstone Project.

Business information, survey responses, source documents, and third-party datasets must be handled according to their respective permissions and usage restrictions.

Sensitive information and confidential credentials must not be committed to the repository.

Dummy and public datasets must remain clearly labeled and must not be represented as actual Kopilogi customer responses or business transactions.

## Project Status

**Data Wrangling and Knowledge Base Preparation Completed — Integration Testing Pending**

The Data Science workflow has produced cleaned datasets, descriptive analysis, FAQ datasets, and Knowledge Bases for the Kopilogi website and chatbot.

The remaining work focuses on content approval, functional testing, and confirmation of integration with the Full-Stack and AI Engineer teams.

---

**ASAH 2026 — Capstone Project Team A26-CS185**