CREATE DATABASE IF NOT EXISTS thiran_db;

USE thiran_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS academic_records (
    id BIGINT NOT NULL AUTO_INCREMENT,
    owner_id BIGINT NOT NULL,
    kind VARCHAR(40) NOT NULL,
    title VARCHAR(160) NOT NULL,
    data_json LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_academic_records_owner_kind (owner_id, kind),
    KEY idx_academic_records_kind (kind),
    CONSTRAINT fk_academic_records_owner
        FOREIGN KEY (owner_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    cgpa DOUBLE NOT NULL DEFAULT 0,
    branch VARCHAR(80) NULL,
    backlogs INT NOT NULL DEFAULT 0,
    skills VARCHAR(1000) NULL,
    aptitude_score INT NOT NULL DEFAULT 0,
    coding_score INT NOT NULL DEFAULT 0,
    communication_score INT NOT NULL DEFAULT 0,
    resume_score INT NOT NULL DEFAULT 0,
    project_score INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_profiles_user_id (user_id),
    CONSTRAINT fk_student_profiles_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS companies (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(1000) NULL,
    min_cgpa DOUBLE NOT NULL DEFAULT 0,
    max_backlogs INT NOT NULL DEFAULT 0,
    allowed_branches VARCHAR(1000) NULL,
    required_skills VARCHAR(1000) NULL,
    package_lpa DOUBLE NOT NULL DEFAULT 0,
    exam_pattern VARCHAR(1500) NULL,
    interview_rounds VARCHAR(1000) NULL,
    question_types VARCHAR(1000) NULL,
    salary_details VARCHAR(500) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_companies_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS placement_drives (
    id BIGINT NOT NULL AUTO_INCREMENT,
    company_name VARCHAR(120) NOT NULL,
    role_title VARCHAR(120) NOT NULL,
    drive_date DATE NOT NULL,
    registration_deadline DATE NOT NULL,
    details VARCHAR(1500) NULL,
    registration_url VARCHAR(2048) NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS placement_resources (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(40) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    description VARCHAR(1000) NULL,
    tags VARCHAR(1000) NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS practice_questions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    category VARCHAR(20) NOT NULL,
    prompt VARCHAR(1200) NOT NULL,
    `options` VARCHAR(2000) NOT NULL,
    correct_option INT NOT NULL,
    explanation VARCHAR(1000) NULL,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'EASY',
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS practice_attempts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    category VARCHAR(20) NOT NULL,
    score INT NOT NULL,
    total INT NOT NULL,
    duration_seconds INT NOT NULL,
    answer_json LONGTEXT NOT NULL,
    completed_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_practice_attempts_user_id (user_id),
    CONSTRAINT fk_practice_attempts_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS code_drafts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    source_code LONGTEXT NOT NULL,
    saved_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_code_drafts_user_id (user_id),
    CONSTRAINT fk_code_drafts_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS interview_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    round_type VARCHAR(20) NOT NULL,
    question VARCHAR(1200) NOT NULL,
    answer LONGTEXT NOT NULL,
    practice_score INT NOT NULL,
    feedback VARCHAR(1000) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_interview_sessions_user_id (user_id),
    CONSTRAINT fk_interview_sessions_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS readiness_snapshots (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    score INT NOT NULL,
    recorded_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_readiness_snapshots_user_recorded (user_id, recorded_at),
    CONSTRAINT fk_readiness_snapshots_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS resume_analyses (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    extracted_text LONGTEXT NOT NULL,
    ats_score INT NOT NULL,
    findings_json LONGTEXT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_resume_analyses_user_id (user_id),
    CONSTRAINT fk_resume_analyses_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS student_roadmaps (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_role VARCHAR(120) NOT NULL,
    weeks INT NOT NULL,
    weak_areas VARCHAR(1000) NOT NULL,
    plan_json LONGTEXT NOT NULL,
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_roadmaps_user_id (user_id),
    CONSTRAINT fk_student_roadmaps_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    code VARCHAR(30) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_subjects_user_code (user_id, code),
    CONSTRAINT fk_subjects_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exam_schedule (
    id BIGINT NOT NULL AUTO_INCREMENT,
    subject_id BIGINT NOT NULL,
    exam_name VARCHAR(120) NOT NULL,
    exam_date DATE NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_exam_schedule_subject_id (subject_id),
    CONSTRAINT fk_exam_schedule_subject
        FOREIGN KEY (subject_id) REFERENCES subjects (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS syllabus_units (
    id BIGINT NOT NULL AUTO_INCREMENT,
    subject_id BIGINT NOT NULL,
    unit_number INT NOT NULL,
    title VARCHAR(160) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_syllabus_units_subject_number (subject_id, unit_number),
    CONSTRAINT fk_syllabus_units_subject
        FOREIGN KEY (subject_id) REFERENCES subjects (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS question_papers (
    id BIGINT NOT NULL AUTO_INCREMENT,
    subject_id BIGINT NOT NULL,
    title VARCHAR(160) NOT NULL,
    `year` INT NOT NULL,
    url VARCHAR(2048) NOT NULL,
    topics VARCHAR(2000) NULL,
    PRIMARY KEY (id),
    KEY idx_question_papers_subject_id (subject_id),
    CONSTRAINT fk_question_papers_subject
        FOREIGN KEY (subject_id) REFERENCES subjects (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS study_plans (
    id BIGINT NOT NULL AUTO_INCREMENT,
    exam_schedule_id BIGINT NOT NULL,
    plan_json LONGTEXT NOT NULL,
    generated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_study_plans_exam_schedule_id (exam_schedule_id),
    CONSTRAINT fk_study_plans_exam_schedule
        FOREIGN KEY (exam_schedule_id) REFERENCES exam_schedule (id)
) ENGINE=InnoDB;

-- Indicative fresher eligibility and package details; verify against each campus drive.
INSERT INTO companies (
    name, description, min_cgpa, max_backlogs, allowed_branches, required_skills,
    package_lpa, exam_pattern, interview_rounds, question_types, salary_details
)
VALUES
(
    'TCS',
    'Tata Consultancy Services is a leading IT services and consulting company hiring fresh graduates for Ninja, Digital and Prime roles.',
    6.0, 0,
    'CSE, IT, ECE, EEE, Mechanical, Civil, Biotechnology, Other eligible engineering branches, MCA, MSc',
    'C, C++, Java, Python, SQL, Data Structures, Algorithms, OOP, DBMS, Aptitude, Communication Skills',
    3.6,
    'Numerical Ability, Verbal Ability, Reasoning Ability, Advanced Quantitative and Reasoning, Coding Questions',
    'Online Assessment, Technical Interview, Managerial Interview, HR Interview',
    'Aptitude, Logical Reasoning, Coding, Programming, OOP, DBMS, SQL, Projects, Technical Fundamentals',
    'Ninja: 3.36-3.6 LPA; Digital: 7-9 LPA; Prime: 9-12+ LPA. Depends on hiring category.'
),
(
    'Microsoft',
    'Microsoft is a global technology company offering software engineering, cloud computing, AI and technology development opportunities.',
    7.0, 0,
    'CSE, IT, ECE, Other computer-related engineering branches depending on the job role',
    'C++, Java, Python, Data Structures, Algorithms, OOP, DBMS, Operating Systems, Computer Networks, System Design, Problem Solving',
    20.0,
    'Online Coding Assessment, Data Structures and Algorithms, Problem Solving, Technical Evaluation',
    'Online Assessment, Technical Interview 1, Technical Interview 2, System Design Interview, Hiring Manager Interview',
    'DSA, Arrays, Strings, Trees, Graphs, Dynamic Programming, OOP, DBMS, OS, System Design, Projects, Behavioral Questions',
    'Indicative fresher CTC: 15-30+ LPA depending on role, location and compensation structure.'
),
(
    'Infosys',
    'Infosys is a multinational IT consulting and services company recruiting graduates for software development and technology roles.',
    6.0, 0,
    'CSE, IT, ECE, EEE, Mechanical, Civil, Other eligible engineering branches, MCA, MSc CS/IT',
    'Java, Python, C, C++, SQL, OOP, DBMS, Data Structures, Algorithms, Aptitude, Communication Skills',
    3.6,
    'Quantitative Aptitude, Logical Reasoning, Verbal Ability, Pseudocode, Programming and Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Aptitude, Logical Reasoning, Pseudocode, Coding, Java, Python, SQL, OOP, DBMS, Projects',
    'Systems Engineer: 3.6-4.5 LPA; Digital Specialist Engineer: 6-10 LPA; Specialist Programmer: 9-21+ LPA. Role dependent.'
),
(
    'Accenture',
    'Accenture is a global professional services company providing consulting, technology, cloud and digital transformation services.',
    6.0, 0,
    'CSE, IT, ECE, EEE, Mechanical, Civil, Other eligible engineering branches, MCA, MSc CS/IT',
    'Java, Python, C, C++, SQL, Cloud Computing, Networking, OOP, DBMS, Aptitude, Communication Skills',
    4.5,
    'Cognitive Assessment, Technical Assessment, Communication Assessment and Coding Assessment depending on role',
    'Online Assessment, Communication Assessment, Technical Interview, HR Interview',
    'Aptitude, Logical Reasoning, Verbal Ability, Coding, Pseudocode, SQL, Networking, Cloud, Technical Fundamentals',
    'Associate Software Engineer: approximately 4.5 LPA; Advanced ASE and other specialized roles may offer higher packages.'
),
(
    'EY',
    'EY (Ernst and Young) is a global professional services organization providing consulting, assurance, tax and technology services.',
    6.0, 0,
    'CSE, IT, ECE, EEE, Other eligible engineering branches depending on the role, BBA, BCom, Other degrees for selected positions',
    'Java, Python, SQL, Excel, Power BI, Data Analytics, Cloud Computing, Communication, Problem Solving',
    4.5,
    'Aptitude Test, Logical Reasoning, Verbal Ability, Technical Assessment and Communication Assessment',
    'Online Assessment, Technical Interview, Managerial Interview, HR Interview',
    'Aptitude, SQL, Excel, Programming, Data Analytics, Power BI, Projects, Situational and Behavioral Questions',
    'Indicative fresher package: 4-7 LPA depending on service line, role and location.'
),
(
    'Capgemini',
    'Capgemini is a multinational technology and consulting company offering IT services, engineering and digital transformation solutions.',
    6.0, 0,
    'CSE, IT, ECE, EEE, Mechanical, Civil, Other eligible engineering branches, MCA, MSc CS/IT',
    'Java, Python, C, C++, SQL, OOP, DBMS, Data Structures, Aptitude, Communication Skills',
    4.25,
    'Technical Assessment, Pseudocode, Quantitative Aptitude, Logical Reasoning, English Communication and Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Pseudocode, Coding, Aptitude, Logical Reasoning, OOP, DBMS, SQL, Programming Fundamentals, Projects',
    'Analyst: approximately 4-5 LPA; higher specialist roles may offer 6-7.5+ LPA.'
),
(
    'Amazon',
    'Amazon is a global technology and e-commerce company offering software development, cloud computing and technology roles.',
    7.0,
    0,
    'CSE, IT, ECE and other eligible computer-related branches',
    'Java, Python, C++, DSA, Algorithms, OOP, DBMS, Operating Systems, Computer Networks, System Design',
    18.0,
    'Online Coding Assessment, DSA, Problem Solving and Technical Assessment',
    'Online Assessment, Technical Interview 1, Technical Interview 2, Hiring Manager Interview',
    'Arrays, Strings, Trees, Graphs, Dynamic Programming, DSA, OOP, System Design, Projects',
    'Indicative fresher package: 12-25+ LPA depending on role and location.'
),

(
    'Zoho',
    'Zoho is a software product company developing business applications, cloud software and enterprise solutions.',
    7.0,
    0,
    'CSE, IT, ECE, EEE and other eligible engineering branches',
    'C, C++, Java, Python, SQL, Data Structures, Algorithms, OOP, Problem Solving',
    4.5,
    'Aptitude Test, Programming Test, Technical Coding and Problem Solving',
    'Written Test, Programming Round, Technical Interview, Advanced Technical Interview, HR Interview',
    'C Programming, Java, Python, Arrays, Strings, Patterns, Recursion, SQL, Logical Reasoning, Problem Solving',
    'Indicative fresher package: 4-12+ LPA depending on role and experience level.'
),

(
    'V Technology',
    'V Technology is included as a technology company entry for fresher placement tracking. Confirm the exact company identity and recruitment profile.',
    6.0,
    0,
    'CSE, IT, ECE, EEE and other eligible branches depending on recruitment',
    'C, C++, Java, Python, SQL, HTML, CSS, JavaScript, Communication Skills',
    3.0,
    'Aptitude, Logical Reasoning, Technical MCQs and Basic Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Programming Fundamentals, OOP, SQL, Aptitude, Logical Reasoning, Projects',
    'Package to be confirmed from the specific company recruitment notification.'
),

(
    'Wipro',
    'Wipro is a global IT services and consulting company offering software development and digital transformation services.',
    6.0,
    0,
    'CSE, IT, ECE, EEE, Mechanical and other eligible branches',
    'Java, Python, C, C++, SQL, OOP, DBMS, Aptitude, Communication',
    3.5,
    'Aptitude, Logical Reasoning, Verbal Ability, Coding and Communication Assessment',
    'Online Assessment, Technical Interview, HR Interview',
    'Aptitude, Coding, Pseudocode, OOP, DBMS, SQL, Programming Fundamentals',
    'Indicative fresher package: 3.5-6.5 LPA depending on hiring role.'
),

(
    'HCLTech',
    'HCLTech is a global technology company providing IT services, engineering and digital solutions.',
    6.0,
    0,
    'CSE, IT, ECE, EEE, Mechanical and other eligible engineering branches',
    'C, C++, Java, Python, SQL, Networking, Cloud, OOP, DBMS',
    4.0,
    'Aptitude, Logical Reasoning, Verbal Ability, Technical MCQs and Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Programming, SQL, DBMS, OOP, Networking, Aptitude, Coding',
    'Indicative fresher package: 3.5-8 LPA depending on role.'
),

(
    'Cognizant',
    'Cognizant is a multinational IT services company specializing in consulting, technology and digital transformation.',
    6.0,
    0,
    'CSE, IT, ECE, EEE, Mechanical and other eligible engineering branches',
    'Java, Python, C, SQL, HTML, CSS, JavaScript, OOP, DBMS, Aptitude',
    4.0,
    'Communication Assessment, Aptitude, Technical Assessment and Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Coding, SQL, Java, Python, Aptitude, Logical Reasoning, Communication',
    'Indicative fresher package: 4-7.5 LPA depending on role.'
),

(
    'Tech Mahindra',
    'Tech Mahindra is a global IT services and consulting company providing telecommunications and digital technology solutions.',
    6.0,
    0,
    'CSE, IT, ECE, EEE, Mechanical and other eligible branches',
    'Java, Python, C, C++, SQL, Networking, OOP, Communication Skills',
    3.25,
    'Aptitude, English Communication, Technical MCQs, Coding and Psychometric Assessment',
    'Online Assessment, Technical Interview, HR Interview',
    'Aptitude, Coding, Programming Fundamentals, Networking, SQL, OOP',
    'Indicative fresher package: 3.25-6.5 LPA depending on role.'
),

(
    'IBM',
    'IBM is a global technology company specializing in software, artificial intelligence, cloud computing and consulting.',
    6.0,
    0,
    'CSE, IT, ECE and other eligible engineering branches depending on role',
    'Java, Python, C++, SQL, Cloud Computing, AI, Machine Learning, DSA, DBMS',
    4.5,
    'Aptitude, Coding, Technical Assessment and Communication Assessment',
    'Online Assessment, Technical Interview, Managerial Interview, HR Interview',
    'DSA, Programming, SQL, OOP, Cloud, AI, Machine Learning, Problem Solving',
    'Indicative fresher package: 4.5-10+ LPA depending on role.'
),

(
    'LTIMindtree',
    'LTIMindtree is an IT services and consulting company offering digital transformation and technology solutions.',
    6.0,
    0,
    'CSE, IT, ECE, EEE and other eligible engineering branches',
    'Java, Python, C, SQL, HTML, CSS, JavaScript, OOP, DBMS, Cloud',
    4.0,
    'Aptitude, Logical Reasoning, Verbal Ability, Technical MCQs and Coding',
    'Online Assessment, Technical Interview, HR Interview',
    'Programming, SQL, DBMS, OOP, Aptitude, Coding, Projects',
    'Indicative fresher package: 4-8 LPA depending on role.'
),

(
    'Oracle',
    'Oracle is a multinational technology company specializing in database software, cloud infrastructure and enterprise applications.',
    7.0,
    0,
    'CSE, IT, ECE and other eligible computer-related engineering branches',
    'Java, Python, C++, SQL, DBMS, DSA, Algorithms, Cloud Computing, Operating Systems',
    12.0,
    'Online Coding Assessment, DSA, Technical MCQs and Problem Solving',
    'Online Assessment, Technical Interview, Managerial Interview, HR Interview',
    'DSA, SQL, DBMS, Java, OOP, Operating Systems, Computer Networks, Coding',
    'Indicative fresher package: 8-18+ LPA depending on role.'
)
ON DUPLICATE KEY UPDATE
    description = VALUES(description),
    min_cgpa = VALUES(min_cgpa),
    max_backlogs = VALUES(max_backlogs),
    allowed_branches = VALUES(allowed_branches),
    required_skills = VALUES(required_skills),
    package_lpa = VALUES(package_lpa),
    exam_pattern = VALUES(exam_pattern),
    interview_rounds = VALUES(interview_rounds),
    question_types = VALUES(question_types),
    salary_details = VALUES(salary_details);


INSERT INTO placement_drives (
    company_name,
    role_title,
    drive_date,
    registration_deadline,
    details,
    registration_url
)
VALUES

(
    'TCS',
    'Graduate Trainee',
    '2027-01-15',
    '2027-01-05',
    'Campus placement drive for fresh graduates. Selection includes aptitude, coding, technical interview and HR interview. Ninja, Digital and Prime roles may have different eligibility.',
    NULL
),

(
    'Microsoft',
    'Software Engineer',
    '2027-01-20',
    '2027-01-10',
    'Sample recruitment drive for software engineering freshers. Focus on data structures, algorithms, problem solving, system design and technical interviews.',
    NULL
),

(
    'Infosys',
    'Systems Engineer',
    '2027-01-25',
    '2027-01-15',
    'Fresher recruitment for software development and IT services roles. Selection includes aptitude, logical reasoning, coding and technical interviews.',
    NULL
),

(
    'Accenture',
    'Associate Software Engineer',
    '2027-02-01',
    '2027-01-22',
    'Fresher recruitment for technology and consulting roles. Assessment includes aptitude, communication, technical skills and coding.',
    NULL
),

(
    'EY',
    'Technology Consultant',
    '2027-02-05',
    '2027-01-25',
    'Recruitment for technology consulting and IT roles. Candidates should have programming, analytical, communication and problem-solving skills.',
    NULL
),

(
    'Capgemini',
    'Analyst',
    '2027-02-10',
    '2027-01-30',
    'Fresher hiring for software development and IT services. Selection includes aptitude, pseudocode, technical assessment and interviews.',
    NULL
),

(
    'Amazon',
    'Software Development Engineer',
    '2027-02-15',
    '2027-02-05',
    'Sample SDE fresher drive focusing on data structures, algorithms, coding, problem solving and technical interviews.',
    NULL
),

(
    'Zoho',
    'Software Developer',
    '2027-02-20',
    '2027-02-10',
    'Fresher recruitment for software development. Selection may include written programming tests, coding rounds and technical interviews.',
    NULL
),

(
    'V Technology',
    'Software Engineer',
    '2027-02-25',
    '2027-02-15',
    'Sample placement drive for software and technology roles. Exact company identity and recruitment requirements should be confirmed.',
    NULL
),

(
    'Wipro',
    'Project Engineer',
    '2027-03-01',
    '2027-02-20',
    'Fresher recruitment for IT services and software development roles. Assessment includes aptitude, coding and technical interviews.',
    NULL
),

(
    'HCLTech',
    'Graduate Engineer Trainee',
    '2027-03-05',
    '2027-02-25',
    'Fresher recruitment for engineering and technology positions. Selection includes aptitude, technical assessment and interviews.',
    NULL
),

(
    'Cognizant',
    'Programmer Analyst Trainee',
    '2027-03-10',
    '2027-03-01',
    'Campus hiring for software development and IT services. Assessment includes communication, aptitude, coding and technical interviews.',
    NULL
),

(
    'Tech Mahindra',
    'Associate Software Engineer',
    '2027-03-15',
    '2027-03-05',
    'Fresher recruitment for software and IT support roles. Selection includes aptitude, technical assessment and HR interview.',
    NULL
),

(
    'IBM',
    'Associate System Engineer',
    '2027-03-20',
    '2027-03-10',
    'Fresher hiring for technology and software engineering roles. Focus on programming, databases, cloud computing and problem solving.',
    NULL
),

(
    'LTIMindtree',
    'Graduate Engineer Trainee',
    '2027-03-25',
    '2027-03-15',
    'Campus recruitment for software engineering and IT services. Selection includes aptitude, coding, technical and HR rounds.',
    NULL
),

(
    'Oracle',
    'Associate Software Engineer',
    '2027-03-30',
    '2027-03-20',
    'Sample software engineering fresher drive. Focus on Java, SQL, DBMS, data structures, algorithms and technical interviews.',
    NULL
);

INSERT INTO placement_resources
(title, category, url, description, tags)
VALUES
('LeetCode', 'Coding',
 'https://leetcode.com/',
 'Practice coding problems and prepare for technical interviews.',
 'coding,DSA,interview'),

('GeeksforGeeks', 'Coding',
 'https://www.geeksforgeeks.org/',
 'Learn data structures, algorithms, and programming concepts.',
 'DSA,programming,coding'),

('HackerRank', 'Coding',
 'https://www.hackerrank.com/',
 'Practice coding challenges and technical assessments.',
 'coding,problem-solving,assessment'),

('InterviewBit', 'Interview Preparation',
 'https://www.interviewbit.com/',
 'Prepare for technical interviews with structured learning paths.',
 'interview,DSA,programming'),

('IndiaBix', 'Aptitude',
 'https://www.indiabix.com/',
 'Practice quantitative aptitude, logical reasoning, and verbal ability.',
 'aptitude,reasoning,verbal'),

('PrepInsta', 'Placement Preparation',
 'https://prepinsta.com/',
 'Prepare for company-specific placement tests and interviews.',
 'placement,aptitude,companies'),

('NPTEL', 'Learning',
 'https://nptel.ac.in/',
 'Access free online courses to improve technical knowledge.',
 'courses,technical,learning'),

('GitHub', 'Projects',
 'https://github.com/',
 'Explore projects and build a portfolio for placements.',
 'projects,portfolio,development'),

('HackerEarth', 'Coding',
 'https://www.hackerearth.com/',
 'Practice coding challenges and participate in technical assessments.',
 'coding,contests,interview'),

('Resume Worded', 'Resume Preparation',
 'https://resumeworded.com/',
 'Improve your resume and LinkedIn profile for job applications.',
 'resume,career,job');

