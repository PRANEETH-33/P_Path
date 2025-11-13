import { NextRequest, NextResponse } from 'next/server'

// Real assessment domains with curated questions (5 MCQs per domain)
export const ASSESSMENT_DOMAINS = [
  {
    id: 'javascript',
    title: 'JavaScript Fundamentals',
    category: 'Programming',
    difficulty: 'Intermediate',
    duration: '15 min',
    skills: ['ES6+', 'Async/Await', 'DOM Manipulation', 'Array Methods'],
    questions: [
      {
        id: 1,
        question: 'What is the output of: console.log(typeof null)?',
        options: ['null', 'undefined', 'object', 'number'],
        correctAnswer: 2,
        explanation: 'typeof null returns "object" due to a historical bug in JavaScript that was never fixed for backward compatibility.'
      },
      {
        id: 2,
        question: 'Which method is used to add elements to the end of an array?',
        options: ['unshift()', 'push()', 'shift()', 'pop()'],
        correctAnswer: 1,
        explanation: 'push() adds one or more elements to the end of an array and returns the new length.'
      },
      {
        id: 3,
        question: 'What does "async/await" help with in JavaScript?',
        options: ['Synchronous code', 'Handling asynchronous operations', 'Variable declaration', 'DOM manipulation'],
        correctAnswer: 1,
        explanation: 'async/await provides a cleaner syntax for working with promises and asynchronous operations.'
      },
      {
        id: 4,
        question: 'What is the difference between "let" and "const"?',
        options: ['No difference', 'let allows reassignment, const does not', 'const is faster', 'let has global scope'],
        correctAnswer: 1,
        explanation: 'const creates a constant reference that cannot be reassigned, while let allows reassignment.'
      },
      {
        id: 5,
        question: 'Which operator is used for strict equality comparison?',
        options: ['==', '===', '=', '!='],
        correctAnswer: 1,
        explanation: '=== checks both value and type equality, while == only checks value with type coercion.'
      }
    ]
  },
  {
    id: 'python',
    title: 'Python Programming',
    category: 'Programming',
    difficulty: 'Intermediate',
    duration: '15 min',
    skills: ['Data Types', 'Functions', 'OOP', 'List Comprehension'],
    questions: [
      {
        id: 1,
        question: 'Which Python data type is immutable?',
        options: ['list', 'dict', 'tuple', 'set'],
        correctAnswer: 2,
        explanation: 'Tuples are immutable, meaning their elements cannot be changed after creation.'
      },
      {
        id: 2,
        question: 'What is list comprehension in Python?',
        options: ['A way to import lists', 'A concise way to create lists', 'A list sorting method', 'A data type'],
        correctAnswer: 1,
        explanation: 'List comprehension provides a concise syntax to create lists based on existing iterables.'
      },
      {
        id: 3,
        question: 'What does the "self" parameter represent in Python classes?',
        options: ['The class itself', 'The instance of the class', 'A global variable', 'A module'],
        correctAnswer: 1,
        explanation: 'self refers to the instance of the class, allowing access to instance variables and methods.'
      },
      {
        id: 4,
        question: 'Which function is used to get the length of a list?',
        options: ['length()', 'size()', 'len()', 'count()'],
        correctAnswer: 2,
        explanation: 'len() is the built-in function to get the number of items in an object.'
      },
      {
        id: 5,
        question: 'What is the output of: print(3 ** 2)?',
        options: ['5', '6', '9', '8'],
        correctAnswer: 2,
        explanation: '** is the exponentiation operator in Python, so 3 ** 2 equals 9.'
      }
    ]
  },
  {
    id: 'react',
    title: 'React Development',
    category: 'Frontend',
    difficulty: 'Intermediate',
    duration: '15 min',
    skills: ['Components', 'Hooks', 'State Management', 'JSX'],
    questions: [
      {
        id: 1,
        question: 'What is the purpose of useState hook in React?',
        options: ['To fetch data', 'To manage component state', 'To handle routing', 'To style components'],
        correctAnswer: 1,
        explanation: 'useState is a Hook that lets you add state to functional components.'
      },
      {
        id: 2,
        question: 'What is JSX in React?',
        options: ['A programming language', 'JavaScript XML syntax extension', 'A CSS framework', 'A testing library'],
        correctAnswer: 1,
        explanation: 'JSX is a syntax extension that allows writing HTML-like code in JavaScript.'
      },
      {
        id: 3,
        question: 'Which hook is used for side effects in React?',
        options: ['useState', 'useEffect', 'useContext', 'useRef'],
        correctAnswer: 1,
        explanation: 'useEffect lets you perform side effects in functional components like data fetching or subscriptions.'
      },
      {
        id: 4,
        question: 'What is prop drilling in React?',
        options: ['Creating props', 'Passing props through multiple levels', 'Deleting props', 'Validating props'],
        correctAnswer: 1,
        explanation: 'Prop drilling is passing props through multiple component layers to reach a deeply nested component.'
      },
      {
        id: 5,
        question: 'What is the Virtual DOM?',
        options: ['A real DOM copy', 'A JavaScript representation of the real DOM', 'A database', 'A server'],
        correctAnswer: 1,
        explanation: 'Virtual DOM is a lightweight copy of the actual DOM kept in memory for efficient updates.'
      }
    ]
  },
  {
    id: 'sql',
    title: 'SQL & Databases',
    category: 'Database',
    difficulty: 'Intermediate',
    duration: '15 min',
    skills: ['Queries', 'Joins', 'Indexing', 'Normalization'],
    questions: [
      {
        id: 1,
        question: 'Which SQL command is used to retrieve data?',
        options: ['GET', 'SELECT', 'FETCH', 'RETRIEVE'],
        correctAnswer: 1,
        explanation: 'SELECT is the SQL command used to query and retrieve data from database tables.'
      },
      {
        id: 2,
        question: 'What is a PRIMARY KEY in SQL?',
        options: ['A unique identifier for records', 'A foreign key reference', 'An index', 'A constraint'],
        correctAnswer: 0,
        explanation: 'PRIMARY KEY uniquely identifies each record in a table and cannot contain NULL values.'
      },
      {
        id: 3,
        question: 'Which JOIN returns all records from both tables?',
        options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'],
        correctAnswer: 3,
        explanation: 'FULL OUTER JOIN returns all records when there is a match in either left or right table.'
      },
      {
        id: 4,
        question: 'What is database normalization?',
        options: ['Backing up data', 'Organizing data to reduce redundancy', 'Encrypting data', 'Compressing data'],
        correctAnswer: 1,
        explanation: 'Normalization is organizing data to minimize redundancy and improve data integrity.'
      },
      {
        id: 5,
        question: 'Which clause is used to filter grouped results?',
        options: ['WHERE', 'FILTER', 'HAVING', 'GROUP BY'],
        correctAnswer: 2,
        explanation: 'HAVING is used to filter results after GROUP BY, while WHERE filters before grouping.'
      }
    ]
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning Basics',
    category: 'AI/ML',
    difficulty: 'Advanced',
    duration: '15 min',
    skills: ['Algorithms', 'Model Training', 'Evaluation Metrics', 'Feature Engineering'],
    questions: [
      {
        id: 1,
        question: 'What is overfitting in machine learning?',
        options: ['Model is too simple', 'Model performs well on training but poorly on test data', 'Model trains too fast', 'Model uses too many features'],
        correctAnswer: 1,
        explanation: 'Overfitting occurs when a model learns training data too well, including noise, leading to poor generalization.'
      },
      {
        id: 2,
        question: 'Which algorithm is best for classification?',
        options: ['Linear Regression', 'Random Forest', 'K-Means', 'PCA'],
        correctAnswer: 1,
        explanation: 'Random Forest is an ensemble method excellent for classification tasks with high accuracy.'
      },
      {
        id: 3,
        question: 'What is the purpose of cross-validation?',
        options: ['Data cleaning', 'Model evaluation', 'Feature selection', 'Data visualization'],
        correctAnswer: 1,
        explanation: 'Cross-validation evaluates model performance and helps prevent overfitting by testing on different data subsets.'
      },
      {
        id: 4,
        question: 'What metric is used for regression problems?',
        options: ['Accuracy', 'Precision', 'RMSE', 'F1-score'],
        correctAnswer: 2,
        explanation: 'RMSE (Root Mean Square Error) measures the average prediction error in regression models.'
      },
      {
        id: 5,
        question: 'What is feature engineering?',
        options: ['Removing features', 'Creating new features from existing data', 'Visualizing features', 'Storing features'],
        correctAnswer: 1,
        explanation: 'Feature engineering creates new meaningful features from raw data to improve model performance.'
      }
    ]
  },
  {
    id: 'devops',
    title: 'DevOps & Cloud',
    category: 'Infrastructure',
    difficulty: 'Advanced',
    duration: '15 min',
    skills: ['Docker', 'Kubernetes', 'CI/CD', 'AWS'],
    questions: [
      {
        id: 1,
        question: 'What is the primary purpose of Docker?',
        options: ['Version control', 'Application containerization', 'Database management', 'Web hosting'],
        correctAnswer: 1,
        explanation: 'Docker packages applications with dependencies into containers for consistent deployment across environments.'
      },
      {
        id: 2,
        question: 'What does CI/CD stand for?',
        options: ['Code Integration/Code Deployment', 'Continuous Integration/Continuous Deployment', 'Container Integration/Container Deployment', 'Cloud Integration/Cloud Deployment'],
        correctAnswer: 1,
        explanation: 'CI/CD automates software integration and deployment through continuous integration and deployment pipelines.'
      },
      {
        id: 3,
        question: 'Which tool is used for container orchestration?',
        options: ['Docker', 'Kubernetes', 'Git', 'Jenkins'],
        correctAnswer: 1,
        explanation: 'Kubernetes orchestrates containerized applications, managing deployment, scaling, and operations.'
      },
      {
        id: 4,
        question: 'What is Infrastructure as Code (IaC)?',
        options: ['Writing application code', 'Managing infrastructure through code', 'Cloud computing', 'Documentation'],
        correctAnswer: 1,
        explanation: 'IaC manages and provisions infrastructure using machine-readable definition files rather than manual processes.'
      },
      {
        id: 5,
        question: 'Which AWS service provides compute capacity?',
        options: ['S3', 'RDS', 'EC2', 'Lambda'],
        correctAnswer: 2,
        explanation: 'EC2 (Elastic Compute Cloud) provides scalable computing capacity in the AWS cloud.'
      }
    ]
  },
  {
    id: 'data-structures',
    title: 'Data Structures & Algorithms',
    category: 'Computer Science',
    difficulty: 'Advanced',
    duration: '15 min',
    skills: ['Arrays', 'Trees', 'Graphs', 'Sorting', 'Complexity'],
    questions: [
      {
        id: 1,
        question: 'What is the time complexity of binary search?',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
        correctAnswer: 1,
        explanation: 'Binary search has O(log n) time complexity as it divides the search space in half each iteration.'
      },
      {
        id: 2,
        question: 'Which data structure uses LIFO principle?',
        options: ['Queue', 'Stack', 'Array', 'Tree'],
        correctAnswer: 1,
        explanation: 'Stack follows Last-In-First-Out (LIFO) principle where the last element added is the first to be removed.'
      },
      {
        id: 3,
        question: 'What is a hash table used for?',
        options: ['Sorting data', 'Fast key-value lookups', 'Tree traversal', 'Graph searching'],
        correctAnswer: 1,
        explanation: 'Hash tables provide O(1) average-case time complexity for key-value lookups using hash functions.'
      },
      {
        id: 4,
        question: 'Which sorting algorithm has best average-case performance?',
        options: ['Bubble Sort', 'Quick Sort', 'Selection Sort', 'Insertion Sort'],
        correctAnswer: 1,
        explanation: 'Quick Sort has O(n log n) average-case time complexity, making it efficient for most datasets.'
      },
      {
        id: 5,
        question: 'What is a binary tree?',
        options: ['A tree with two nodes', 'A tree where each node has at most two children', 'A sorted array', 'A linked list'],
        correctAnswer: 1,
        explanation: 'A binary tree is a hierarchical structure where each node has at most two children (left and right).'
      }
    ]
  },
  {
    id: 'web-security',
    title: 'Web Security',
    category: 'Security',
    difficulty: 'Advanced',
    duration: '15 min',
    skills: ['XSS', 'CSRF', 'Authentication', 'Encryption'],
    questions: [
      {
        id: 1,
        question: 'What does XSS stand for?',
        options: ['Cross-Site Scripting', 'Cross-System Security', 'External Site Script', 'Extra Security System'],
        correctAnswer: 0,
        explanation: 'XSS (Cross-Site Scripting) is a security vulnerability allowing attackers to inject malicious scripts into web pages.'
      },
      {
        id: 2,
        question: 'What is HTTPS?',
        options: ['A programming language', 'HTTP with SSL/TLS encryption', 'A database protocol', 'A web framework'],
        correctAnswer: 1,
        explanation: 'HTTPS is HTTP with SSL/TLS encryption, providing secure communication over computer networks.'
      },
      {
        id: 3,
        question: 'What is JWT used for?',
        options: ['Database queries', 'Token-based authentication', 'File storage', 'Email sending'],
        correctAnswer: 1,
        explanation: 'JWT (JSON Web Token) is used for securely transmitting information between parties as a JSON object.'
      },
      {
        id: 4,
        question: 'What is CSRF attack?',
        options: ['Cross-Site Request Forgery', 'Client-Side Rendering Failure', 'Cookie Storage Random Failure', 'Code Security Risk Factor'],
        correctAnswer: 0,
        explanation: 'CSRF tricks users into executing unwanted actions on authenticated web applications.'
      },
      {
        id: 5,
        question: 'Which HTTP header prevents clickjacking?',
        options: ['Content-Type', 'X-Frame-Options', 'Authorization', 'Cache-Control'],
        correctAnswer: 1,
        explanation: 'X-Frame-Options header prevents your site from being embedded in iframes, protecting against clickjacking.'
      }
    ]
  },
  {
    id: 'api-design',
    title: 'RESTful API Design',
    category: 'Backend',
    difficulty: 'Intermediate',
    duration: '15 min',
    skills: ['REST', 'HTTP Methods', 'Status Codes', 'API Best Practices'],
    questions: [
      {
        id: 1,
        question: 'Which HTTP method is idempotent?',
        options: ['POST', 'GET', 'PATCH', 'All of the above'],
        correctAnswer: 1,
        explanation: 'GET is idempotent - multiple identical requests have the same effect as a single request.'
      },
      {
        id: 2,
        question: 'What HTTP status code indicates resource created?',
        options: ['200', '201', '204', '301'],
        correctAnswer: 1,
        explanation: 'HTTP status code 201 (Created) indicates successful resource creation.'
      },
      {
        id: 3,
        question: 'What is API versioning?',
        options: ['Updating API documentation', 'Managing different API versions', 'API testing', 'API security'],
        correctAnswer: 1,
        explanation: 'API versioning manages different API versions to maintain backward compatibility when making changes.'
      },
      {
        id: 4,
        question: 'Which format is commonly used for API responses?',
        options: ['XML only', 'JSON', 'Plain text', 'Binary'],
        correctAnswer: 1,
        explanation: 'JSON is the most common format for API responses due to its lightweight and readable nature.'
      },
      {
        id: 5,
        question: 'What is rate limiting in APIs?',
        options: ['Speeding up requests', 'Limiting number of requests per time period', 'Encrypting data', 'Caching responses'],
        correctAnswer: 1,
        explanation: 'Rate limiting controls how many requests a client can make in a given time period to prevent abuse.'
      }
    ]
  },
  {
    id: 'git-version-control',
    title: 'Git & Version Control',
    category: 'Development Tools',
    difficulty: 'Beginner',
    duration: '15 min',
    skills: ['Git Commands', 'Branching', 'Merging', 'Collaboration'],
    questions: [
      {
        id: 1,
        question: 'Which command creates a new Git branch?',
        options: ['git new branch', 'git branch <name>', 'git create branch', 'git add branch'],
        correctAnswer: 1,
        explanation: 'git branch <name> creates a new branch without switching to it.'
      },
      {
        id: 2,
        question: 'What does "git pull" do?',
        options: ['Pushes changes', 'Fetches and merges changes', 'Creates a branch', 'Deletes a branch'],
        correctAnswer: 1,
        explanation: 'git pull fetches changes from remote repository and merges them into current branch.'
      },
      {
        id: 3,
        question: 'What is a merge conflict?',
        options: ['A git error', 'When changes overlap in different branches', 'A network issue', 'A permission problem'],
        correctAnswer: 1,
        explanation: 'Merge conflicts occur when Git cannot automatically resolve differences between branches.'
      },
      {
        id: 4,
        question: 'Which command shows commit history?',
        options: ['git history', 'git log', 'git show', 'git commits'],
        correctAnswer: 1,
        explanation: 'git log displays the commit history for the current branch.'
      },
      {
        id: 5,
        question: 'What is a Git repository?',
        options: ['A folder', 'A storage location for code with version history', 'A server', 'A database'],
        correctAnswer: 1,
        explanation: 'A Git repository is a storage location where your project files and version history are stored.'
      }
    ]
  }
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')
    const shuffle = searchParams.get('shuffle') === 'true'

    if (domain) {
      const assessment = ASSESSMENT_DOMAINS.find(d => d.id === domain)
      if (!assessment) {
        return NextResponse.json(
          { error: 'Assessment domain not found' },
          { status: 404 }
        )
      }
      
      // Shuffle questions if requested
      let questions = [...assessment.questions]
      if (shuffle) {
        questions = shuffleArray(questions)
        // Also shuffle options for each question
        questions = questions.map(q => {
          const shuffled = shuffleOptionsWithCorrectAnswer(q.options, q.correctAnswer)
          return {
            ...q,
            options: shuffled.options,
            correctAnswer: shuffled.correctAnswer
          }
        })
      }
      
      return NextResponse.json({
        success: true,
        data: {
          ...assessment,
          questions
        }
      })
    }

    // Return all available domains
    return NextResponse.json({
      success: true,
      data: ASSESSMENT_DOMAINS.map(domain => ({
        id: domain.id,
        title: domain.title,
        category: domain.category,
        difficulty: domain.difficulty,
        duration: domain.duration,
        skills: domain.skills,
        questionCount: domain.questions.length
      }))
    })
  } catch (error) {
    console.error('Error in assessments API:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assessments' },
      { status: 500 }
    )
  }
}

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Shuffle options while maintaining correct answer tracking
function shuffleOptionsWithCorrectAnswer(options: string[], correctAnswer: number) {
  const correctOption = options[correctAnswer]
  const shuffledOptions = shuffleArray(options)
  const newCorrectIndex = shuffledOptions.indexOf(correctOption)
  
  return {
    options: shuffledOptions,
    correctAnswer: newCorrectIndex
  }
}
