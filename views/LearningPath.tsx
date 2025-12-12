import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { CheckCircle2, Lock, Circle, ChevronLeft, Loader2, Play, ArrowRight, XCircle } from 'lucide-react';
import { generateLessonTheoryStream, generateLessonTask, evaluateCode } from '../services/geminiService';
import { LessonContent, LearningModule } from '../types';
import CodeEditor from '../components/CodeEditor';

// Comprehensive Data Structure for Paths
const PATHS: Record<string, { title: string, modules: LearningModule[] }> = {
    'csharp': {
        title: "C# Basics",
        modules: [
            { id: 'cs-1', title: 'Introduction & Setup', description: 'Understanding .NET and C#.', status: 'active' },
            { id: 'cs-2', title: 'Hello World & Syntax', description: 'Structure of a C# program.', status: 'locked' },
            { id: 'cs-3', title: 'Variables & Data Types', description: 'Int, double, bool, and strings.', status: 'locked' },
            { id: 'cs-4', title: 'String Manipulation', description: 'Concatenation and interpolation.', status: 'locked' },
            { id: 'cs-5', title: 'Basic Math & Operators', description: 'Arithmetic and modulus.', status: 'locked' },
            { id: 'cs-6', title: 'Type Conversion', description: 'Casting and parsing.', status: 'locked' },
            { id: 'cs-7', title: 'If-Else Statements', description: 'Conditional logic.', status: 'locked' },
            { id: 'cs-8', title: 'Switch Expressions', description: 'Pattern matching basics.', status: 'locked' },
            { id: 'cs-9', title: 'While Loops', description: 'Repeating code while true.', status: 'locked' },
            { id: 'cs-10', title: 'For Loops', description: 'Iterating with counters.', status: 'locked' },
            { id: 'cs-11', title: 'Arrays', description: 'Fixed-size collections.', status: 'locked' },
            { id: 'cs-12', title: 'Lists & Collections', description: 'Dynamic arrays.', status: 'locked' },
            { id: 'cs-13', title: 'Foreach Loops', description: 'Iterating collections.', status: 'locked' },
            { id: 'cs-14', title: 'Methods (Functions)', description: 'Defining reusable blocks.', status: 'locked' },
            { id: 'cs-15', title: 'Method Overloading', description: 'Same name, different params.', status: 'locked' },
            { id: 'cs-16', title: 'Classes & Objects', description: 'OOP fundamentals.', status: 'locked' },
            { id: 'cs-17', title: 'Properties & Fields', description: 'Getters and setters.', status: 'locked' },
            { id: 'cs-18', title: 'Constructors', description: 'Initializing objects.', status: 'locked' },
            { id: 'cs-19', title: 'Inheritance', description: 'Base and derived classes.', status: 'locked' },
            { id: 'cs-20', title: 'Polymorphism', description: 'Overriding methods.', status: 'locked' },
            { id: 'cs-21', title: 'Abstract Classes', description: 'Partial implementation.', status: 'locked' },
            { id: 'cs-22', title: 'Interfaces', description: 'Contracts for classes.', status: 'locked' },
            { id: 'cs-23', title: 'Enums', description: 'Named constants.', status: 'locked' },
            { id: 'cs-24', title: 'Exception Handling', description: 'Try, catch, finally.', status: 'locked' },
            { id: 'cs-25', title: 'File I/O', description: 'Reading and writing text.', status: 'locked' },
            { id: 'cs-26', title: 'LINQ Basics', description: 'Querying collections.', status: 'locked' },
            { id: 'cs-27', title: 'Lambda Expressions', description: 'Inline functions.', status: 'locked' },
            { id: 'cs-28', title: 'Async/Await', description: 'Asynchronous programming.', status: 'locked' },
            { id: 'cs-29', title: 'Nullable Types', description: 'Handling nulls safely.', status: 'locked' },
            { id: 'cs-30', title: 'Records', description: 'Immutable data objects.', status: 'locked' }
        ]
    },
    'fortran': {
        title: "Scientific Fortran",
        modules: [
            { id: 'ft-1', title: 'HPC Introduction', description: 'Why Fortran is fast.', status: 'active' },
            { id: 'ft-2', title: 'Program Structure', description: 'Program, end program.', status: 'locked' },
            { id: 'ft-3', title: 'Implicit vs Explicit', description: 'Implicit none usage.', status: 'locked' },
            { id: 'ft-4', title: 'Variables & Types', description: 'Integer, real, logical.', status: 'locked' },
            { id: 'ft-5', title: 'Arithmetic Operations', description: 'Math in Fortran.', status: 'locked' },
            { id: 'ft-6', title: 'Standard I/O', description: 'Print and Read.', status: 'locked' },
            { id: 'ft-7', title: 'If-Then-Else', description: 'Branching logic.', status: 'locked' },
            { id: 'ft-8', title: 'Select Case', description: 'Multiple conditionals.', status: 'locked' },
            { id: 'ft-9', title: 'Do Loops', description: 'Iterative processing.', status: 'locked' },
            { id: 'ft-10', title: 'Do While', description: 'Conditional looping.', status: 'locked' },
            { id: 'ft-11', title: 'Static Arrays', description: 'Fixed dimension arrays.', status: 'locked' },
            { id: 'ft-12', title: 'Array Constructors', description: 'Initializing arrays.', status: 'locked' },
            { id: 'ft-13', title: 'Array Slicing', description: 'Sub-array access.', status: 'locked' },
            { id: 'ft-14', title: 'Allocatable Arrays', description: 'Dynamic memory.', status: 'locked' },
            { id: 'ft-15', title: 'Intrinsic Functions', description: 'Sum, maxval, dot_product.', status: 'locked' },
            { id: 'ft-16', title: 'Elemental Operations', description: 'Whole array math.', status: 'locked' },
            { id: 'ft-17', title: 'Subroutines', description: 'Void functions.', status: 'locked' },
            { id: 'ft-18', title: 'Functions', description: 'Returning values.', status: 'locked' },
            { id: 'ft-19', title: 'Modules', description: 'Encapsulating code.', status: 'locked' },
            { id: 'ft-20', title: 'Public & Private', description: 'Access control.', status: 'locked' },
            { id: 'ft-21', title: 'Derived Types', description: 'Structs in Fortran.', status: 'locked' },
            { id: 'ft-22', title: 'Interfaces', description: 'Explicit interfaces.', status: 'locked' },
            { id: 'ft-23', title: 'File Handling', description: 'Open, write, close.', status: 'locked' },
            { id: 'ft-24', title: 'Kinds & Precision', description: 'Double precision.', status: 'locked' },
            { id: 'ft-25', title: 'Pointers', description: 'Memory referencing.', status: 'locked' },
            { id: 'ft-26', title: 'Pure Functions', description: 'Side-effect free code.', status: 'locked' },
            { id: 'ft-27', title: 'OpenMP Concepts', description: 'Parallel processing.', status: 'locked' },
            { id: 'ft-28', title: 'MPI Concepts', description: 'Message passing.', status: 'locked' },
            { id: 'ft-29', title: 'Optimization Flags', description: 'Compiler settings.', status: 'locked' },
            { id: 'ft-30', title: 'Modern Fortran 2018', description: 'New features.', status: 'locked' }
        ]
    },
    'python': {
        title: "Python Mastery",
        modules: [
            { id: 'py-1', title: 'Introduction & Setup', description: 'Interpreter and IDLE.', status: 'active' },
            { id: 'py-2', title: 'Variables & Types', description: 'Dynamic typing basics.', status: 'locked' },
            { id: 'py-3', title: 'Strings & F-Strings', description: 'Text processing.', status: 'locked' },
            { id: 'py-4', title: 'Numbers & Math', description: 'Integers, floats, complex.', status: 'locked' },
            { id: 'py-5', title: 'Lists', description: 'Ordered mutable sequences.', status: 'locked' },
            { id: 'py-6', title: 'Tuples', description: 'Immutable sequences.', status: 'locked' },
            { id: 'py-7', title: 'Dictionaries', description: 'Key-value pairs.', status: 'locked' },
            { id: 'py-8', title: 'Sets', description: 'Unique collections.', status: 'locked' },
            { id: 'py-9', title: 'If, Elif, Else', description: 'Control flow.', status: 'locked' },
            { id: 'py-10', title: 'While Loops', description: 'Conditional iteration.', status: 'locked' },
            { id: 'py-11', title: 'For Loops', description: 'Iterating iterables.', status: 'locked' },
            { id: 'py-12', title: 'Functions', description: 'Defining def.', status: 'locked' },
            { id: 'py-13', title: 'Args & Kwargs', description: 'Flexible arguments.', status: 'locked' },
            { id: 'py-14', title: 'List Comprehensions', description: 'Concise loops.', status: 'locked' },
            { id: 'py-15', title: 'Lambda Functions', description: 'Anonymous functions.', status: 'locked' },
            { id: 'py-16', title: 'Scope', description: 'Local vs Global.', status: 'locked' },
            { id: 'py-17', title: 'Modules & Imports', description: 'Code organization.', status: 'locked' },
            { id: 'py-18', title: 'File I/O', description: 'Reading/Writing files.', status: 'locked' },
            { id: 'py-19', title: 'Error Handling', description: 'Try, except, finally.', status: 'locked' },
            { id: 'py-20', title: 'Classes & Objects', description: 'OOP basics.', status: 'locked' },
            { id: 'py-21', title: 'Inheritance', description: 'Extending classes.', status: 'locked' },
            { id: 'py-22', title: 'Magic Methods', description: '__init__ and __str__.', status: 'locked' },
            { id: 'py-23', title: 'Iterators', description: '__iter__ and __next__.', status: 'locked' },
            { id: 'py-24', title: 'Generators', description: 'Yield keyword.', status: 'locked' },
            { id: 'py-25', title: 'Decorators', description: 'Modifying functions.', status: 'locked' },
            { id: 'py-26', title: 'Context Managers', description: 'The "with" statement.', status: 'locked' },
            { id: 'py-27', title: 'Pip & Virtual Envs', description: 'Package management.', status: 'locked' },
            { id: 'py-28', title: 'JSON Parsing', description: 'Data serialization.', status: 'locked' },
            { id: 'py-29', title: 'Requests Module', description: 'HTTP basics.', status: 'locked' },
            { id: 'py-30', title: 'Asyncio', description: 'Asynchronous Python.', status: 'locked' }
        ]
    },
    'sql': {
        title: "SQL Fundamentals",
        modules: [
            { id: 'sql-1', title: 'Database Concepts', description: 'Tables and Rows.', status: 'active' },
            { id: 'sql-2', title: 'SELECT Statements', description: 'Retrieving data.', status: 'locked' },
            { id: 'sql-3', title: 'DISTINCT', description: 'Removing duplicates.', status: 'locked' },
            { id: 'sql-4', title: 'WHERE Clause', description: 'Filtering rows.', status: 'locked' },
            { id: 'sql-5', title: 'AND, OR, NOT', description: 'Complex logic.', status: 'locked' },
            { id: 'sql-6', title: 'ORDER BY', description: 'Sorting results.', status: 'locked' },
            { id: 'sql-7', title: 'LIMIT / TOP', description: 'Restricting results.', status: 'locked' },
            { id: 'sql-8', title: 'MIN & MAX', description: 'Basic aggregates.', status: 'locked' },
            { id: 'sql-9', title: 'COUNT, AVG, SUM', description: 'Math aggregates.', status: 'locked' },
            { id: 'sql-10', title: 'LIKE Operator', description: 'Pattern matching.', status: 'locked' },
            { id: 'sql-11', title: 'IN & BETWEEN', description: 'Range filtering.', status: 'locked' },
            { id: 'sql-12', title: 'Aliases', description: 'Renaming columns.', status: 'locked' },
            { id: 'sql-13', title: 'GROUP BY', description: 'Grouping data.', status: 'locked' },
            { id: 'sql-14', title: 'HAVING', description: 'Filtering groups.', status: 'locked' },
            { id: 'sql-15', title: 'INNER JOIN', description: 'Matching rows.', status: 'locked' },
            { id: 'sql-16', title: 'LEFT JOIN', description: 'Preserving left table.', status: 'locked' },
            { id: 'sql-17', title: 'RIGHT/FULL JOIN', description: 'Other join types.', status: 'locked' },
            { id: 'sql-18', title: 'UNION', description: 'Combining results.', status: 'locked' },
            { id: 'sql-19', title: 'INSERT INTO', description: 'Adding data.', status: 'locked' },
            { id: 'sql-20', title: 'UPDATE', description: 'Modifying data.', status: 'locked' },
            { id: 'sql-21', title: 'DELETE', description: 'Removing data.', status: 'locked' },
            { id: 'sql-22', title: 'CREATE TABLE', description: 'Defining schemas.', status: 'locked' },
            { id: 'sql-23', title: 'Data Types', description: 'VARCHAR, INT, DATE.', status: 'locked' },
            { id: 'sql-24', title: 'ALTER TABLE', description: 'Modifying schemas.', status: 'locked' },
            { id: 'sql-25', title: 'Primary Keys', description: 'Unique identifiers.', status: 'locked' },
            { id: 'sql-26', title: 'Foreign Keys', description: 'Relationships.', status: 'locked' },
            { id: 'sql-27', title: 'Constraints', description: 'NOT NULL, UNIQUE.', status: 'locked' },
            { id: 'sql-28', title: 'Subqueries', description: 'Nested selects.', status: 'locked' },
            { id: 'sql-29', title: 'Views', description: 'Virtual tables.', status: 'locked' },
            { id: 'sql-30', title: 'Indexes', description: 'Performance tuning.', status: 'locked' }
        ]
    },
    'aws': {
        title: "AWS Fundamentals",
        modules: [
            { id: 'aws-1', title: 'Cloud Computing', description: 'Intro to the Cloud.', status: 'active' },
            { id: 'aws-2', title: 'AWS Infrastructure', description: 'Regions & AZs.', status: 'locked' },
            { id: 'aws-3', title: 'IAM Users', description: 'Identity basics.', status: 'locked' },
            { id: 'aws-4', title: 'IAM Roles', description: 'Permissions.', status: 'locked' },
            { id: 'aws-5', title: 'EC2 Instances', description: 'Virtual servers.', status: 'locked' },
            { id: 'aws-6', title: 'Security Groups', description: 'Instance firewalls.', status: 'locked' },
            { id: 'aws-7', title: 'EBS Volumes', description: 'Block storage.', status: 'locked' },
            { id: 'aws-8', title: 'S3 Buckets', description: 'Object storage.', status: 'locked' },
            { id: 'aws-9', title: 'S3 Classes', description: 'Storage tiers.', status: 'locked' },
            { id: 'aws-10', title: 'VPC Overview', description: 'Private clouds.', status: 'locked' },
            { id: 'aws-11', title: 'Subnets', description: 'Network segmentation.', status: 'locked' },
            { id: 'aws-12', title: 'Internet Gateways', description: 'Public access.', status: 'locked' },
            { id: 'aws-13', title: 'Route Tables', description: 'Traffic directing.', status: 'locked' },
            { id: 'aws-14', title: 'NAT Gateways', description: 'Outbound access.', status: 'locked' },
            { id: 'aws-15', title: 'Load Balancers', description: 'ELB basics.', status: 'locked' },
            { id: 'aws-16', title: 'Auto Scaling', description: 'Dynamic capacity.', status: 'locked' },
            { id: 'aws-17', title: 'RDS', description: 'Relational DBs.', status: 'locked' },
            { id: 'aws-18', title: 'DynamoDB', description: 'NoSQL tables.', status: 'locked' },
            { id: 'aws-19', title: 'ElastiCache', description: 'In-memory caching.', status: 'locked' },
            { id: 'aws-20', title: 'Route 53', description: 'DNS management.', status: 'locked' },
            { id: 'aws-21', title: 'Lambda', description: 'Serverless compute.', status: 'locked' },
            { id: 'aws-22', title: 'API Gateway', description: 'REST APIs.', status: 'locked' },
            { id: 'aws-23', title: 'CloudFront', description: 'CDN delivery.', status: 'locked' },
            { id: 'aws-24', title: 'CloudWatch', description: 'Monitoring.', status: 'locked' },
            { id: 'aws-25', title: 'CloudTrail', description: 'Auditing.', status: 'locked' },
            { id: 'aws-26', title: 'SNS', description: 'Notifications.', status: 'locked' },
            { id: 'aws-27', title: 'SQS', description: 'Message queues.', status: 'locked' },
            { id: 'aws-28', title: 'Elastic Beanstalk', description: 'App deployment.', status: 'locked' },
            { id: 'aws-29', title: 'CloudFormation', description: 'IaC basics.', status: 'locked' },
            { id: 'aws-30', title: 'Well-Architected', description: 'Best practices.', status: 'locked' }
        ]
    },
    'gcp': {
        title: "GCP Essentials",
        modules: [
            { id: 'gcp-1', title: 'GCP Overview', description: 'Google infrastructure.', status: 'active' },
            { id: 'gcp-2', title: 'Projects & Folders', description: 'Hierarchy.', status: 'locked' },
            { id: 'gcp-3', title: 'Cloud IAM', description: 'Access management.', status: 'locked' },
            { id: 'gcp-4', title: 'Cloud Shell', description: 'CLI access.', status: 'locked' },
            { id: 'gcp-5', title: 'Compute Engine', description: 'VM instances.', status: 'locked' },
            { id: 'gcp-6', title: 'Preemptible VMs', description: 'Cost saving.', status: 'locked' },
            { id: 'gcp-7', title: 'VPC Networks', description: 'Global networking.', status: 'locked' },
            { id: 'gcp-8', title: 'Firewall Rules', description: 'Network security.', status: 'locked' },
            { id: 'gcp-9', title: 'Cloud Storage', description: 'Unified object store.', status: 'locked' },
            { id: 'gcp-10', title: 'Storage Classes', description: 'Cold vs Hot.', status: 'locked' },
            { id: 'gcp-11', title: 'Cloud SQL', description: 'Managed MySQL/PG.', status: 'locked' },
            { id: 'gcp-12', title: 'Cloud Spanner', description: 'Global relational.', status: 'locked' },
            { id: 'gcp-13', title: 'Firestore', description: 'NoSQL documents.', status: 'locked' },
            { id: 'gcp-14', title: 'Bigtable', description: 'Wide-column store.', status: 'locked' },
            { id: 'gcp-15', title: 'App Engine', description: 'PaaS offering.', status: 'locked' },
            { id: 'gcp-16', title: 'Cloud Functions', description: 'Event-driven.', status: 'locked' },
            { id: 'gcp-17', title: 'Cloud Run', description: 'Serverless containers.', status: 'locked' },
            { id: 'gcp-18', title: 'GKE Basics', description: 'Kubernetes Engine.', status: 'locked' },
            { id: 'gcp-19', title: 'GKE Pods', description: 'Container orchestration.', status: 'locked' },
            { id: 'gcp-20', title: 'Load Balancing', description: 'Global traffic.', status: 'locked' },
            { id: 'gcp-21', title: 'Cloud DNS', description: 'Domain names.', status: 'locked' },
            { id: 'gcp-22', title: 'BigQuery', description: 'Data warehouse.', status: 'locked' },
            { id: 'gcp-23', title: 'Pub/Sub', description: 'Messaging.', status: 'locked' },
            { id: 'gcp-24', title: 'Dataflow', description: 'Stream processing.', status: 'locked' },
            { id: 'gcp-25', title: 'Cloud Operations', description: 'Logging/Monitoring.', status: 'locked' },
            { id: 'gcp-26', title: 'Cloud Build', description: 'CI/CD.', status: 'locked' },
            { id: 'gcp-27', title: 'Artifact Registry', description: 'Container images.', status: 'locked' },
            { id: 'gcp-28', title: 'Identity Proxy', description: 'Zero trust access.', status: 'locked' },
            { id: 'gcp-29', title: 'Cost Management', description: 'Billing tools.', status: 'locked' },
            { id: 'gcp-30', title: 'Free Tier', description: 'Usage limits.', status: 'locked' }
        ]
    },
    'ml': {
        title: "Machine Learning 101",
        modules: [
            { id: 'ml-1', title: 'Intro to AI/ML', description: 'Definitions.', status: 'active' },
            { id: 'ml-2', title: 'Supervised Learning', description: 'Labeled data.', status: 'locked' },
            { id: 'ml-3', title: 'Unsupervised Learning', description: 'Unlabeled patterns.', status: 'locked' },
            { id: 'ml-4', title: 'Reinforcement Learning', description: 'Rewards & agents.', status: 'locked' },
            { id: 'ml-5', title: 'Data Preprocessing', description: 'Cleaning data.', status: 'locked' },
            { id: 'ml-6', title: 'Train/Test Split', description: 'Validation.', status: 'locked' },
            { id: 'ml-7', title: 'Linear Regression', description: 'Predicting values.', status: 'locked' },
            { id: 'ml-8', title: 'Logistic Regression', description: 'Binary classification.', status: 'locked' },
            { id: 'ml-9', title: 'Decision Trees', description: 'Flowchart logic.', status: 'locked' },
            { id: 'ml-10', title: 'Random Forests', description: 'Ensemble methods.', status: 'locked' },
            { id: 'ml-11', title: 'SVM', description: 'Support Vector Machines.', status: 'locked' },
            { id: 'ml-12', title: 'K-Nearest Neighbors', description: 'Similarity.', status: 'locked' },
            { id: 'ml-13', title: 'K-Means Clustering', description: 'Grouping data.', status: 'locked' },
            { id: 'ml-14', title: 'PCA', description: 'Dimensionality reduction.', status: 'locked' },
            { id: 'ml-15', title: 'Bias vs Variance', description: 'Model errors.', status: 'locked' },
            { id: 'ml-16', title: 'Overfitting', description: 'Generalization issues.', status: 'locked' },
            { id: 'ml-17', title: 'Regularization', description: 'L1/L2 penalties.', status: 'locked' },
            { id: 'ml-18', title: 'Confusion Matrix', description: 'Performance checks.', status: 'locked' },
            { id: 'ml-19', title: 'Precision & Recall', description: 'Accuracy metrics.', status: 'locked' },
            { id: 'ml-20', title: 'ROC & AUC', description: 'Thresholds.', status: 'locked' },
            { id: 'ml-21', title: 'Neural Networks', description: 'Perceptrons.', status: 'locked' },
            { id: 'ml-22', title: 'Activation Functions', description: 'ReLU, Sigmoid.', status: 'locked' },
            { id: 'ml-23', title: 'Backpropagation', description: 'Learning weights.', status: 'locked' },
            { id: 'ml-24', title: 'Loss Functions', description: 'Error measurement.', status: 'locked' },
            { id: 'ml-25', title: 'Gradient Descent', description: 'Optimization.', status: 'locked' },
            { id: 'ml-26', title: 'CNNs', description: 'Computer vision.', status: 'locked' },
            { id: 'ml-27', title: 'RNNs', description: 'Sequential data.', status: 'locked' },
            { id: 'ml-28', title: 'NLP Basics', description: 'Text processing.', status: 'locked' },
            { id: 'ml-29', title: 'Deployment', description: 'Model serving.', status: 'locked' },
            { id: 'ml-30', title: 'AI Ethics', description: 'Bias and safety.', status: 'locked' }
        ]
    },
    'math': {
        title: "Discrete Math",
        modules: [
            { id: 'math-1', title: 'Propositions', description: 'Logic statements.', status: 'active' },
            { id: 'math-2', title: 'Logical Equivalences', description: 'Tautologies.', status: 'locked' },
            { id: 'math-3', title: 'Predicates', description: 'Quantifiers.', status: 'locked' },
            { id: 'math-4', title: 'Inference Rules', description: 'Modus Ponens.', status: 'locked' },
            { id: 'math-5', title: 'Direct Proofs', description: 'Step by step.', status: 'locked' },
            { id: 'math-6', title: 'Proof by Contradiction', description: 'Assuming false.', status: 'locked' },
            { id: 'math-7', title: 'Induction', description: 'Base case & step.', status: 'locked' },
            { id: 'math-8', title: 'Sets', description: 'Collections.', status: 'locked' },
            { id: 'math-9', title: 'Set Operations', description: 'Union/Intersection.', status: 'locked' },
            { id: 'math-10', title: 'Functions', description: 'One-to-one, onto.', status: 'locked' },
            { id: 'math-11', title: 'Sequences', description: 'Series notation.', status: 'locked' },
            { id: 'math-12', title: 'Cardinality', description: 'Set size.', status: 'locked' },
            { id: 'math-13', title: 'Matrices', description: 'Grid operations.', status: 'locked' },
            { id: 'math-14', title: 'Modular Arithmetic', description: 'Clock math.', status: 'locked' },
            { id: 'math-15', title: 'Primes & GCD', description: 'Number theory.', status: 'locked' },
            { id: 'math-16', title: 'Cryptography', description: 'RSA concepts.', status: 'locked' },
            { id: 'math-17', title: 'Counting', description: 'Product rule.', status: 'locked' },
            { id: 'math-18', title: 'Pigeonhole Principle', description: 'Allocation.', status: 'locked' },
            { id: 'math-19', title: 'Permutations', description: 'Ordering.', status: 'locked' },
            { id: 'math-20', title: 'Combinations', description: 'Selection.', status: 'locked' },
            { id: 'math-21', title: 'Binomial Coeffs', description: 'Expansion.', status: 'locked' },
            { id: 'math-22', title: 'Discrete Prob.', description: 'Events.', status: 'locked' },
            { id: 'math-23', title: 'Recurrence', description: 'Recursive definitions.', status: 'locked' },
            { id: 'math-24', title: 'Inclusion-Exclusion', description: 'Set counting.', status: 'locked' },
            { id: 'math-25', title: 'Relations', description: 'Reflexive, symmetric.', status: 'locked' },
            { id: 'math-26', title: 'Graphs', description: 'Nodes and edges.', status: 'locked' },
            { id: 'math-27', title: 'Connectivity', description: 'Paths.', status: 'locked' },
            { id: 'math-28', title: 'Euler Paths', description: 'Traversals.', status: 'locked' },
            { id: 'math-29', title: 'Trees', description: 'Acyclic graphs.', status: 'locked' },
            { id: 'math-30', title: 'Spanning Trees', description: 'Connecting nodes.', status: 'locked' }
        ]
    }
};

const STORAGE_KEY = 'code_rank_learning_progress';

const MarkdownComponents: any = {
  h1: ({node, ...props}: any) => <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3" {...props} />,
  p: ({node, ...props}: any) => <p className="text-gray-600 dark:text-gray-300 mb-3 leading-relaxed text-sm" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc list-outside ml-4 mb-3 text-gray-600 dark:text-gray-300 space-y-1 text-sm" {...props} />,
  ol: ({node, ...props}: any) => <ol className="list-decimal list-outside ml-4 mb-3 text-gray-600 dark:text-gray-300 space-y-1 text-sm" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  strong: ({node, ...props}: any) => (
      <strong className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/50" {...props} />
  ),
  code: ({node, inline, className, children, ...props}: any) => {
    if (inline) {
       return <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200" {...props}>{children}</code>;
    }
    return (
        <div className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0d1117] shadow-sm">
           <div className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
               <div className="flex gap-1.5 mr-auto opacity-50">
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 dark:bg-gray-600"></div>
                </div>
           </div>
           <div className="p-4 overflow-x-auto">
             <code className="font-mono text-sm text-gray-800 dark:text-gray-300 whitespace-pre" {...props}>{children}</code>
           </div>
        </div>
    );
  },
  pre: ({children}: any) => <>{children}</> 
};

const getLanguageFromPath = (pathId: string) => {
    switch(pathId) {
        case 'python': return 'Python';
        case 'csharp': return 'C#';
        case 'fortran': return 'Fortran';
        case 'sql': return 'SQL';
        default: return 'JavaScript';
    }
}

const LearningPath: React.FC = () => {
    const { pathId } = useParams();
    const navigate = useNavigate();
    
    // Path State
    const [pathData, setPathData] = useState<{ title: string, modules: LearningModule[] } | null>(null);
    const [activeModuleIndex, setActiveModuleIndex] = useState(0);
    
    // Content State
    const [content, setContent] = useState<LessonContent | null>(null);
    const [loadingTheory, setLoadingTheory] = useState(false);
    const [loadingTask, setLoadingTask] = useState(false);
    
    // Task State
    const [userCode, setUserCode] = useState('');
    const [quizSelection, setQuizSelection] = useState<number | null>(null);
    const [taskStatus, setTaskStatus] = useState<'idle' | 'running' | 'success' | 'fail'>('idle');
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        if (pathId && PATHS[pathId]) {
            const baseData = PATHS[pathId];
            
            // Load saved progress
            try {
                const savedProgress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
                const pathProgress = savedProgress[pathId];

                if (pathProgress && Array.isArray(pathProgress.modules)) {
                    // Merge status
                    const mergedModules = baseData.modules.map(m => {
                        const savedMod = pathProgress.modules.find((sm: any) => sm.id === m.id);
                        return savedMod ? { ...m, status: savedMod.status } : m;
                    });
                    
                    setPathData({ ...baseData, modules: mergedModules });

                    // Find first active or non-completed module to start with, or defaults to 0
                    const savedIndex = pathProgress.activeIndex !== undefined 
                        ? pathProgress.activeIndex 
                        : mergedModules.findIndex(m => m.status === 'active');
                    
                    const indexToLoad = savedIndex >= 0 ? savedIndex : 0;
                    loadModule(indexToLoad, baseData.title, mergedModules[indexToLoad]);
                } else {
                    // No save data
                    setPathData(baseData);
                    loadModule(0, baseData.title, baseData.modules[0]);
                }
            } catch (e) {
                console.error("Error loading progress", e);
                setPathData(baseData);
                loadModule(0, baseData.title, baseData.modules[0]);
            }
        } else {
            navigate('/learn');
        }
    }, [pathId]);

    const saveProgress = (modules: LearningModule[], activeIndex: number) => {
        if (!pathId) return;
        try {
            const savedProgress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            savedProgress[pathId] = {
                modules: modules.map(m => ({ id: m.id, status: m.status })),
                activeIndex
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProgress));
        } catch (e) {
            console.error("Failed to save progress", e);
        }
    };

    const loadModule = async (index: number, pathTitle: string, module: LearningModule) => {
        setActiveModuleIndex(index);
        
        // Reset State
        const initialContent: LessonContent = {
            title: module.title,
            theory: '',
            taskType: 'quiz', // Default to quiz while loading to prevent crash, will update
            quiz: undefined,
            codingTask: undefined
        };
        setContent(initialContent);
        setUserCode('');
        setTaskStatus('idle');
        setQuizSelection(null);
        setFeedback('');
        setLoadingTheory(true);
        setLoadingTask(true);
        
        // Parallel Generation
        const theoryPromise = (async () => {
            try {
                const stream = await generateLessonTheoryStream(pathTitle, module.title);
                for await (const chunk of stream) {
                    if (chunk.text) {
                        setContent(prev => prev ? ({ ...prev, theory: prev.theory + chunk.text }) : null);
                    }
                }
            } catch (e) {
                console.error("Error streaming theory", e);
            } finally {
                setLoadingTheory(false);
            }
        })();

        const taskPromise = (async () => {
            try {
                const taskData = await generateLessonTask(pathTitle, module.title);
                setContent(prev => prev ? ({ ...prev, ...taskData }) : null);
                if (taskData.codingTask) {
                    setUserCode(taskData.codingTask.starterCode || '');
                }
            } catch (e) {
                console.error("Error generating task", e);
            } finally {
                setLoadingTask(false);
            }
        })();

        await Promise.all([theoryPromise, taskPromise]);
    };

    const handleNextModule = () => {
        if (!pathData) return;
        const nextIndex = activeModuleIndex + 1;
        
        // Update current module to completed
        const newModules = [...pathData.modules];
        newModules[activeModuleIndex].status = 'completed';

        if (nextIndex < pathData.modules.length) {
            // Unlock next module
            newModules[nextIndex].status = 'active';
            
            setPathData({ ...pathData, modules: newModules });
            saveProgress(newModules, nextIndex);
            
            loadModule(nextIndex, pathData.title, newModules[nextIndex]);
        } else {
            // All done
            setPathData({ ...pathData, modules: newModules });
            saveProgress(newModules, activeModuleIndex);
            
            alert("Path Completed! Congratulations!");
            navigate('/learn');
        }
    };

    const checkTask = async () => {
        if (!content) return;
        
        setTaskStatus('running');
        setFeedback('');

        if (content.taskType === 'quiz' && content.quiz) {
            if (quizSelection === content.quiz.correctIndex) {
                setTaskStatus('success');
                setFeedback("Correct! Well done.");
            } else {
                setTaskStatus('fail');
                setFeedback("Incorrect. Try again.");
            }
        } else if (content.taskType === 'code' && content.codingTask) {
            try {
                // We create a "test case" that is just the example one
                const testCase = { 
                    input: content.codingTask.testCase.input,
                    expectedOutput: content.codingTask.testCase.expected,
                    isHidden: false
                };
                
                const lang = getLanguageFromPath(pathId || '');
                
                const result = await evaluateCode(
                    lang, 
                    userCode, 
                    [testCase]
                );

                if (result.passed) {
                    setTaskStatus('success');
                    setFeedback("Code passed! Great job.");
                } else {
                    setTaskStatus('fail');
                    setFeedback(result.error || "Output did not match expected result.");
                }
            } catch (e) {
                setTaskStatus('fail');
                setFeedback("Error executing code.");
            }
        }
    };

    if (!pathData) return null;

    return (
        <div className="flex h-full bg-gray-50 dark:bg-gray-950">
            {/* Left Sidebar: Timeline */}
            <div className="w-80 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
                    <button onClick={() => navigate('/learn')} className="hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded-full">
                        <ChevronLeft size={20} className="text-gray-500" />
                    </button>
                    <h2 className="font-bold text-gray-900 dark:text-white truncate">{pathData.title}</h2>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="relative">
                        {/* Connecting Line */}
                        <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gray-200 dark:bg-gray-800 z-0"></div>

                        <div className="space-y-8 relative z-10">
                            {pathData.modules.map((module, idx) => {
                                const isActive = idx === activeModuleIndex;
                                const isCompleted = module.status === 'completed';
                                const isLocked = module.status === 'locked';

                                return (
                                    <div 
                                        key={module.id} 
                                        className={`flex gap-4 ${isLocked ? 'opacity-50' : 'cursor-pointer'}`}
                                        onClick={() => {
                                            if (!isLocked && idx !== activeModuleIndex) {
                                                 loadModule(idx, pathData.title, module);
                                                 saveProgress(pathData.modules, idx);
                                            }
                                        }}
                                    >
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 bg-white dark:bg-gray-900 ${
                                            isActive ? 'border-blue-500 text-blue-500' :
                                            isCompleted ? 'border-green-500 bg-green-500 text-white' :
                                            'border-gray-300 dark:border-gray-700 text-gray-300'
                                        }`}>
                                            {isCompleted ? <CheckCircle2 size={16} /> :
                                             isLocked ? <Lock size={14} /> :
                                             <Circle size={10} fill="currentColor" />}
                                        </div>
                                        <div className="pt-1">
                                            <h4 className={`text-sm font-bold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}>
                                                {module.title}
                                            </h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                {module.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative">
                {content ? (
                    <>
                        <div className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">{content.title}</h1>
                            
                            {/* Theory Section */}
                            <div className="prose dark:prose-invert max-w-none mb-12 min-h-[100px]">
                                {content.theory ? (
                                    <ReactMarkdown components={MarkdownComponents}>
                                        {content.theory}
                                    </ReactMarkdown>
                                ) : (
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <Loader2 className="animate-spin" size={16} /> Generating explanation...
                                    </div>
                                )}
                            </div>

                            {/* Task Section */}
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm min-h-[300px] flex flex-col">
                                {loadingTask ? (
                                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                                        <Loader2 className="animate-spin mb-3 text-blue-500" size={32} /> 
                                        <span>Designing interactive task...</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                                {content.taskType === 'quiz' ? 'Knowledge Check' : 'Coding Task'}
                                            </h3>
                                            <span className="text-xs font-bold px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                                                +10 XP
                                            </span>
                                        </div>

                                        {content.taskType === 'quiz' && content.quiz && (
                                            <div className="space-y-4">
                                                <p className="text-gray-800 dark:text-gray-200 font-medium text-lg">{content.quiz.question}</p>
                                                <div className="space-y-2">
                                                    {content.quiz.options?.map((opt, i) => (
                                                        <button
                                                            key={i}
                                                            onClick={() => setQuizSelection(i)}
                                                            className={`w-full p-4 rounded-xl text-left border-2 transition-all ${
                                                                quizSelection === i 
                                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                                                : 'border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'
                                                            }`}
                                                        >
                                                            {opt}
                                                        </button>
                                                    )) || <p className="text-red-500">Error loading options.</p>}
                                                </div>
                                            </div>
                                        )}

                                        {content.taskType === 'code' && content.codingTask && (
                                            <div className="space-y-4 h-[400px] flex flex-col">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">{content.codingTask.description}</p>
                                                <div className="flex-1 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
                                                    <CodeEditor 
                                                        code={userCode} 
                                                        onChange={setUserCode} 
                                                        language={getLanguageFromPath(pathId || '')} 
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-6 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                {taskStatus === 'success' && <div className="text-green-500 flex items-center gap-2 font-bold"><CheckCircle2 size={18}/> {feedback}</div>}
                                                {taskStatus === 'fail' && <div className="text-red-500 flex items-center gap-2 font-bold"><XCircle size={18}/> {feedback}</div>}
                                            </div>

                                            {taskStatus === 'success' ? (
                                                <button 
                                                    onClick={handleNextModule}
                                                    className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg flex items-center gap-2 transition-colors"
                                                >
                                                    Next Lesson <ArrowRight size={18} />
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={checkTask}
                                                    disabled={taskStatus === 'running'}
                                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                                                >
                                                    {taskStatus === 'running' ? <Loader2 className="animate-spin" size={18} /> : 'Check Answer'}
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center">
                        <Loader2 className="animate-spin text-blue-500 mb-4" size={32} />
                        <p className="text-gray-500">Starting lesson...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LearningPath;