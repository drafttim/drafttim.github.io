import type { Localized } from '../types';

export interface OverviewContent {
  optimizing: string;
  complexity: string;
  field: string;
  focus: string;
  featuredPaper: string;
  featuredProjects: string;
  viewPaper: string;
  browseProjects: string;
  milestones: string;
  academic: string;
  researchAreas: string;
  readPapers: string;
  contactMe: string;
  available: string;
  studyStatus: string;
  activeProjects: string;
  systemModules: string;
  kernelLog: string;
  degreeTypeLabel: string;
  degreeType: string;
  majorLabel: string;
  major: string;
  researchInterest: string;
  studentStatus: string;
  institution: string;
  researchSummary: string;
  approximationAlgorithms: string;
  graphTheory: string;
  distributedConsensus: string;
  project1: string;
  introduction: string;
  viewDetails: string;
  logStatus: Record<string, string>;
}

export const overviewContent: Localized<OverviewContent> = {
  en: {
    optimizing: 'Building',
    complexity: 'Optimization',
    field: 'Statistics × LLM security',
    focus: 'Algorithms & LLMs',
    featuredPaper: 'Featured paper',
    featuredProjects: 'Selected projects',
    viewPaper: 'View paper',
    browseProjects: 'Browse projects',
    milestones: 'Academic Milestones',
    academic: 'Academic Status',
    researchAreas: 'Research Areas',
    readPapers: 'Read Papers',
    contactMe: 'Contact Me',
    available: 'Endless progress',
    studyStatus: 'Master’s Program · In Progress',
    activeProjects: 'Active Projects',
    systemModules: 'TOOLKIT',
    kernelLog: 'Kernel_Log',
    degreeTypeLabel: 'Degree Type',
    degreeType: 'Research-based Master’s',
    majorLabel: 'Major',
    major: 'Statistics',
    researchInterest: 'I am particularly interested in the intersection of theory and practice. My work often involves designing algorithms with provable guarantees that are also practical for deployment in real-world large language models.',
    studentStatus: 'Master’s Student in Statistics',
    institution: 'Beijing Normal University',
    researchSummary: 'My research focuses on LLM security, particularly strengthening the robustness of watermark embedding and detection mechanisms for large language models.',
    approximationAlgorithms: 'LLM Security',
    graphTheory: 'Transfer Learning',
    distributedConsensus: 'Large-sample Theory',
    project1: 'Robust LLM watermark detection based on Cauchy combinations',
    introduction: 'Welcome to my home page! I explore the intersection of LLM safety and statistics. My goal is to uncover efficient solutions to hard problems in large language models.',
    viewDetails: 'View dossier',
    logStatus: { SUCCESS: 'SUCCESS', PASSED: 'PASSED', HONORS: 'HONORS' },
  },
  zh: {
    optimizing: '构建',
    complexity: '与优化',
    field: '统计学 × 大模型安全',
    focus: '算法与大模型',
    featuredPaper: '代表论文',
    featuredProjects: '代表项目',
    viewPaper: '查看论文',
    browseProjects: '浏览项目',
    milestones: '学术历程',
    academic: '学术现状',
    researchAreas: '研究领域',
    readPapers: '阅读论文',
    contactMe: '联系我',
    available: '无限进步...',
    studyStatus: '学术型硕士在读',
    activeProjects: '进行中的项目',
    systemModules: '技术栈 TOOLKIT',
    kernelLog: '内核日志 Kernel_Log',
    degreeTypeLabel: '学位类型',
    degreeType: '学术型硕士',
    majorLabel: '专业',
    major: '统计学',
    researchInterest: '我对理论与实践的交叉领域特别感兴趣。我的工作通常涉及设计具有可证明保证的算法，这些算法在实际大模型部署中也具有实用性。',
    studentStatus: '统计学学术型硕士研究生',
    institution: '北京师范大学',
    researchSummary: '我的研究聚焦大模型溯源安全，重点关注大模型水印嵌入与识别机制的稳健性。',
    approximationAlgorithms: '大模型安全 LLM Security',
    graphTheory: '迁移学习 Transfer Learning',
    distributedConsensus: '大样本理论 Large-sample Theory',
    project1: '基于柯西组合的稳健大模型水印识别',
    introduction: '欢迎来到我的主页！我探索大模型安全与统计学的交叉领域。我的目标是为大模型中的难题找到高效解决方案。',
    viewDetails: '查阅档案',
    logStatus: { SUCCESS: '完成', PASSED: '通过', HONORS: '荣誉' },
  },
};
