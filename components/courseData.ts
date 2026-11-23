export type CourseModule = { title: string; topics: string[] };

export type TierKey = "apprentice" | "warrior" | "master";

export type CourseTier = {
  key: TierKey;
  name: string;
  sessions: number;
  months: number;
  price: number;
  originalPrice: number;
  promise: string;
  features: string[];
  modules: CourseModule[];
};

export type GradeGroup = {
  key: GradeKey;
  label: string;
  blurb: string;
  tiers: CourseTier[];
};

export const GRADE_KEYS = ["UKG-1", "2-3", "4-6", "7-8", "9-10"] as const;
export type GradeKey = (typeof GRADE_KEYS)[number];

const tierMeta = {
  apprentice: {
    key: "apprentice" as TierKey,
    name: "Apprentice Ninja",
    sessions: 40,
    months: 3,
    price: 6999,
    originalPrice: 15999,
    promise: "Build unshakeable basics and real math confidence.",
  },
  warrior: {
    key: "warrior" as TierKey,
    name: "Warrior Ninja",
    sessions: 80,
    months: 6,
    price: 13999,
    originalPrice: 28999,
    promise: "Master the full grade syllabus with weekly practice.",
  },
  master: {
    key: "master" as TierKey,
    name: "Master Ninja",
    sessions: 120,
    months: 9,
    price: 21999,
    originalPrice: 44999,
    promise: "Speed, application and exam-level problem solving.",
  },
};

export const gradeGroups: GradeGroup[] = [
  {
    key: "UKG-1",
    label: "UKG–1",
    blurb:
      "Where math begins — counting, comparing and the first wins that make a child feel clever.",
    tiers: [
      {
        ...tierMeta.apprentice,
        features: [
          "Develop basic skill",
          "Introduction to math",
          "Progressive learning modules",
        ],
        modules: [
          {
            title: "Numbers All Around",
            topics: [
              "History of Math",
              "Counting 1–100",
              "Number Line",
              "Place Value (ones & tens)",
              "Missing Numbers",
              "Comparing Numbers",
            ],
          },
          {
            title: "Kingdom of Addition",
            topics: [
              "Counting On",
              "Addition on the Number Line",
              "Addition Patterns",
              "Facts to 20",
              "Visualisation Bubbles",
            ],
          },
          {
            title: "Mastering Tables",
            topics: [
              "Counting in Groups",
              "Intro to Multiplication",
              "Skip Counting",
              "Multiplication Properties",
              "Tables 2–5",
            ],
          },
          {
            title: "Shapes & Patterns",
            topics: [
              "Shapes Around Us",
              "Open & Closed Shapes",
              "Patterns All Around",
              "Symmetry Hunt",
            ],
          },
        ],
      },
      {
        ...tierMeta.warrior,
        features: [
          "Advanced topics",
          "Weekly practice",
          "Skill enhancement exercises",
          "Comprehensive coverage",
        ],
        modules: [
          {
            title: "Super Subtraction",
            topics: [
              "Back-counting",
              "Subtraction on the Number Line",
              "Facts to 20",
              "Subtraction Word Problems",
            ],
          },
          {
            title: "Measurement & Time",
            topics: ["Length & Weight", "Capacity", "Clock & Calendar", "Money Matters"],
          },
          {
            title: "Fractions — First Steps",
            topics: ["Equal Parts", "Halves & Quarters", "Fair Sharing"],
          },
          {
            title: "Data & Puzzles",
            topics: ["Tally Marks", "Picture Graphs", "Pattern Puzzles", "Math Games"],
          },
        ],
      },
      {
        ...tierMeta.master,
        features: [
          "Speed math techniques",
          "Advanced techniques",
          "Real-world math",
          "Cognitive skill mastery",
        ],
        modules: [
          {
            title: "Mental Math Sprint",
            topics: ["Number Bonds", "Doubles & Near Doubles", "Making 10", "Speed Addition"],
          },
          {
            title: "Geometry Playground",
            topics: ["2D & 3D Shapes", "Position & Direction", "Lines & Curves"],
          },
          {
            title: "Real-World Math",
            topics: ["Shopping Math", "Kitchen Math", "Math in Stories", "Project: My Math Diary"],
          },
        ],
      },
    ],
  },
  {
    key: "2-3",
    label: "Grade 2–3",
    blurb:
      "Place value, tables and problem solving — the years where math starts to click for good.",
    tiers: [
      {
        ...tierMeta.apprentice,
        features: [
          "Intermediate math concepts",
          "Problem-solving techniques",
          "Intro to logical reasoning",
        ],
        modules: [
          {
            title: "Place Value Power",
            topics: [
              "3-digit Numbers",
              "Expanded Form",
              "Comparing & Ordering",
              "Rounding Off",
              "Number Patterns",
            ],
          },
          {
            title: "Addition & Subtraction Mastery",
            topics: [
              "Carrying & Borrowing",
              "Word Problems",
              "Estimation",
              "Checking Your Answer",
            ],
          },
          {
            title: "Times Tables Lab",
            topics: [
              "Tables 2–12",
              "Multiplication Patterns",
              "Commutative & Distributive Laws",
              "Missing Factors",
            ],
          },
          {
            title: "Division Basics",
            topics: ["Equal Sharing", "Grouping", "Division & Multiplication Link", "Remainders"],
          },
        ],
      },
      {
        ...tierMeta.warrior,
        features: [
          "Complex problem analysis",
          "Weekly math puzzles",
          "Introduction to algebra",
        ],
        modules: [
          {
            title: "Fractions & Decimals Intro",
            topics: [
              "Halves, Thirds & Quarters",
              "Equivalent Fractions",
              "Comparing Fractions",
              "Tenths & Hundredths",
            ],
          },
          {
            title: "Shapes & Measurement",
            topics: ["Perimeter", "Area by Counting Squares", "Units of Measure", "Time & Money"],
          },
          {
            title: "Patterns & Algebra Thinking",
            topics: ["Growing Patterns", "Missing Numbers", "Simple Equations", "Balance Puzzles"],
          },
          {
            title: "Data Handling",
            topics: ["Tally Charts", "Pictographs", "Bar Graphs", "Reading Tables"],
          },
        ],
      },
      {
        ...tierMeta.master,
        features: [
          "Speed math mastery",
          "Geometry basics",
          "Critical thinking & application",
        ],
        modules: [
          {
            title: "Speed Math Tricks",
            topics: ["Multiply by 11", "Multiply by 5 & 9", "Split Method", "Mental Addition"],
          },
          {
            title: "Geometry & Symmetry",
            topics: ["Lines & Angles", "Symmetry", "3D Nets", "Turns & Directions"],
          },
          {
            title: "Olympiad-Style Puzzles",
            topics: [
              "Logic Puzzles",
              "Number Riddles",
              "Magic Squares",
              "Project: Math in My Day",
            ],
          },
        ],
      },
    ],
  },
  {
    key: "4-6",
    label: "Grade 4–6",
    blurb:
      "Fractions, factors and the bridge to algebra — the make-or-break middle years.",
    tiers: [
      {
        ...tierMeta.apprentice,
        features: [
          "Basic arithmetic skills",
          "Simple problem solving",
          "Introduction to shapes",
        ],
        modules: [
          {
            title: "Large Numbers & Operations",
            topics: [
              "Numbers to Crores",
              "Rounding & Estimation",
              "BODMAS",
              "Multi-step Word Problems",
            ],
          },
          {
            title: "Factors & Multiples",
            topics: ["Divisibility Rules", "Prime & Composite", "HCF", "LCM"],
          },
          {
            title: "Fractions Mastery",
            topics: [
              "Types of Fractions",
              "Equivalent Fractions",
              "Add & Subtract",
              "Multiply & Divide",
            ],
          },
          {
            title: "Decimals & Money",
            topics: ["Decimal Place Value", "Decimal Operations", "Conversions", "Money Problems"],
          },
        ],
      },
      {
        ...tierMeta.warrior,
        features: [
          "Intermediate math concepts",
          "Problem-solving techniques",
          "Intro to logical reasoning",
        ],
        modules: [
          {
            title: "Geometry & Angles",
            topics: ["Lines & Angles", "Triangles", "Quadrilaterals", "Circles"],
          },
          {
            title: "Perimeter & Area",
            topics: [
              "Rectangles & Squares",
              "Triangles",
              "Composite Shapes",
              "Real-life Measurement",
            ],
          },
          {
            title: "Ratio, Proportion & Percentage",
            topics: ["Unitary Method", "Percentage", "Profit & Loss", "Simple Interest"],
          },
          {
            title: "Integers & Number System",
            topics: ["Negative Numbers", "Integer Operations", "Number Line", "Properties"],
          },
        ],
      },
      {
        ...tierMeta.master,
        features: [
          "Speed math mastery",
          "Geometry basics",
          "Critical thinking & application",
        ],
        modules: [
          {
            title: "Intro to Algebra",
            topics: ["Variables", "Algebraic Expressions", "Simple Equations", "Pattern Rules"],
          },
          {
            title: "Data Handling & Graphs",
            topics: ["Mean, Median & Mode", "Bar & Double Bar Graphs", "Pie Charts"],
          },
          {
            title: "Speed Math & Vedic Tricks",
            topics: [
              "Squares & Cubes",
              "Mental Multiplication",
              "Digit Sums",
              "Project: Math Around Me",
            ],
          },
        ],
      },
    ],
  },
  {
    key: "7-8",
    label: "Grade 7–8",
    blurb:
      "Rational numbers, algebra and geometry — building the analytical toolkit for boards.",
    tiers: [
      {
        ...tierMeta.apprentice,
        features: [
          "Intermediate algebra & geometry",
          "Advanced word problems",
          "Pre-algebra foundations",
        ],
        modules: [
          {
            title: "Integers & Rational Numbers",
            topics: ["Integer Operations", "Properties", "Rational Numbers", "Word Problems"],
          },
          {
            title: "Exponents & Powers",
            topics: [
              "Laws of Exponents",
              "Standard Form",
              "Squares & Square Roots",
              "Cubes & Cube Roots",
            ],
          },
          {
            title: "Algebraic Expressions",
            topics: ["Terms & Coefficients", "Like Terms", "Simplification", "Identities"],
          },
          {
            title: "Linear Equations",
            topics: ["One Variable", "Transposition", "Word Problems", "Checking Solutions"],
          },
        ],
      },
      {
        ...tierMeta.warrior,
        features: [
          "Advanced math concepts",
          "Complex problem solving",
          "Advanced logical reasoning",
        ],
        modules: [
          {
            title: "Ratio, Proportion & Percentage",
            topics: [
              "Direct & Inverse Proportion",
              "Profit & Loss",
              "Simple & Compound Interest",
              "Discounts",
            ],
          },
          {
            title: "Lines, Angles & Triangles",
            topics: ["Angle Properties", "Triangle Properties", "Congruence", "Pythagoras Theorem"],
          },
          {
            title: "Mensuration",
            topics: ["Area & Perimeter", "Surface Area", "Volume", "Composite Solids"],
          },
          {
            title: "Data Handling & Probability",
            topics: ["Graphs", "Mean, Median & Mode", "Chance & Probability", "Interpreting Data"],
          },
        ],
      },
      {
        ...tierMeta.master,
        features: [
          "Speed math mastery",
          "Advanced geometry techniques",
          "Critical thinking & advanced problem solving",
        ],
        modules: [
          {
            title: "Coordinate Geometry & Graphs",
            topics: ["Cartesian Plane", "Plotting Points", "Linear Graphs", "Slope"],
          },
          {
            title: "Factorisation & Identities",
            topics: [
              "Algebraic Identities",
              "Factorisation Methods",
              "Division of Polynomials",
              "Applications",
            ],
          },
          {
            title: "Speed Math & Olympiad Prep",
            topics: [
              "Mental Calculation",
              "Reasoning Puzzles",
              "Mock Contests",
              "Project: Math Modelling",
            ],
          },
        ],
      },
    ],
  },
  {
    key: "9-10",
    label: "Grade 9–10",
    blurb:
      "Board-ready mastery of algebra, geometry, trigonometry and statistics.",
    tiers: [
      {
        ...tierMeta.apprentice,
        features: [
          "Board-exam foundations",
          "Algebra & geometry strengthening",
          "Chapter-wise practice",
        ],
        modules: [
          {
            title: "Real Numbers & Polynomials",
            topics: [
              "Euclid's Division Lemma",
              "Irrational Numbers",
              "Zeros of Polynomials",
              "Division Algorithm",
            ],
          },
          {
            title: "Linear Equations in Two Variables",
            topics: ["Graphical Method", "Substitution", "Elimination", "Word Problems"],
          },
          {
            title: "Coordinate Geometry",
            topics: ["Distance Formula", "Section Formula", "Area of a Triangle", "Collinearity"],
          },
          {
            title: "Triangles & Similarity",
            topics: [
              "Similarity Criteria",
              "Basic Proportionality Theorem",
              "Areas of Similar Triangles",
              "Pythagoras Theorem",
            ],
          },
        ],
      },
      {
        ...tierMeta.warrior,
        features: [
          "Complete board syllabus coverage",
          "Previous-year paper practice",
          "Exam strategy & time management",
        ],
        modules: [
          {
            title: "Quadrilaterals & Circles",
            topics: [
              "Parallelogram Properties",
              "Cyclic Quadrilaterals",
              "Chords & Tangents",
              "Angle Subtended",
            ],
          },
          {
            title: "Trigonometry",
            topics: ["Ratios", "Identities", "Complementary Angles", "Heights & Distances"],
          },
          {
            title: "Surface Areas & Volumes",
            topics: ["Cylinder & Cone", "Sphere & Hemisphere", "Frustum", "Combination Solids"],
          },
          {
            title: "Statistics & Probability",
            topics: ["Mean, Median & Mode", "Ogive", "Probability", "Case-based Data"],
          },
        ],
      },
      {
        ...tierMeta.master,
        features: [
          "Full syllabus + revision cycles",
          "Sample-paper mock tests",
          "1-on-1 doubt sessions",
        ],
        modules: [
          {
            title: "Quadratic Equations & AP",
            topics: [
              "Roots & Discriminant",
              "Sum & Product of Roots",
              "nth Term",
              "Sum of n Terms",
            ],
          },
          {
            title: "Board Exam Lab",
            topics: [
              "Sample Papers",
              "Case Studies",
              "Time Management",
              "Previous-Year Analysis",
            ],
          },
          {
            title: "Speed Math & Competitive Edge",
            topics: [
              "Mental Calculation",
              "Olympiad / NTSE-style Problems",
              "Mock Tests",
              "Project: Math in Finance",
            ],
          },
        ],
      },
    ],
  },
];

export function getGradeGroup(key: GradeKey): GradeGroup {
  return gradeGroups.find((g) => g.key === key) ?? gradeGroups[2];
}
