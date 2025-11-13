"""
Skills database and patterns for NER
"""

# Common programming languages and technologies
SKILL_PATTERNS = [
    # Programming Languages
    "Python", "JavaScript", "Java", "C++", "C#", "Go", "Ruby", "PHP", "Swift", "Kotlin",
    "TypeScript", "Rust", "Scala", "R", "MATLAB", "Perl", "Dart", "Objective-C",
    
    # Web Technologies
    "HTML", "CSS", "React", "Angular", "Vue.js", "Node.js", "Express", "Next.js", "Nuxt.js",
    "Django", "Flask", "FastAPI", "Spring", "ASP.NET", "Laravel", "Rails",
    
    # Databases
    "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "Oracle", "SQL Server",
    "DynamoDB", "Cassandra", "Neo4j", "SQLite", "MariaDB",
    
    # Cloud & DevOps
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Jenkins", "GitLab CI", "CircleCI",
    "Terraform", "Ansible", "CloudFormation", "Helm",
    
    # Data Science & ML
    "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Keras", "Apache Spark",
    "Hadoop", "Tableau", "Power BI", "Jupyter", "Machine Learning", "Deep Learning",
    "Natural Language Processing", "Computer Vision", "Data Analysis",
    
    # Mobile
    "React Native", "Flutter", "iOS", "Android", "Xamarin", "Ionic",
    
    # Tools & Others
    "Git", "GitHub", "GitLab", "Bitbucket", "JIRA", "Confluence", "Slack",
    "VS Code", "IntelliJ", "Eclipse", "Postman", "Selenium", "Jest", "Mocha",
    "Linux", "Unix", "Bash", "PowerShell", "Nginx", "Apache",
    
    # Methodologies
    "Agile", "Scrum", "Kanban", "CI/CD", "TDD", "BDD", "Microservices",
    "REST API", "GraphQL", "OAuth", "JWT", "WebSockets"
]

# Degree patterns
DEGREE_PATTERNS = [
    "B.Tech", "B.E.", "B.Sc", "B.S.", "Bachelor",
    "M.Tech", "M.E.", "M.Sc", "M.S.", "Master", "MBA",
    "Ph.D", "PhD", "Doctorate",
    "Associate Degree", "Diploma", "Certificate"
]

# Skill categories
SKILL_CATEGORIES = {
    "programming": [
        "Python", "JavaScript", "Java", "C++", "C#", "Go", "Ruby", "PHP", "Swift",
        "Kotlin", "TypeScript", "Rust", "Scala", "R"
    ],
    "web_development": [
        "HTML", "CSS", "React", "Angular", "Vue.js", "Node.js", "Express", "Next.js",
        "Django", "Flask", "FastAPI", "Spring", "ASP.NET", "Laravel", "Rails"
    ],
    "database": [
        "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "Oracle",
        "SQL Server", "DynamoDB", "Cassandra", "Neo4j", "SQLite"
    ],
    "cloud": [
        "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CloudFormation"
    ],
    "devops": [
        "Jenkins", "GitLab CI", "CircleCI", "Ansible", "Docker", "Kubernetes"
    ],
    "data_science": [
        "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Keras",
        "Apache Spark", "Hadoop", "Tableau", "Power BI", "Machine Learning"
    ],
    "mobile": [
        "React Native", "Flutter", "iOS", "Android", "Xamarin", "Ionic"
    ],
    "tools": [
        "Git", "GitHub", "JIRA", "VS Code", "Postman", "Selenium"
    ]
}
