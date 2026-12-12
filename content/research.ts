import type { Localized, Paper } from '../types';

interface ResearchContent {
  title: string;
  subtitle: string;
  archive: string;
  abstract: string;
  keywords: string;
  download: string;
  viewArxiv: string;
  viewDetails: string;
  status: string;
  authors: string;
  equalContribution: string;
  example: string;
  spans: string;
  hide: string;
  show: string;
  cite: string;
  copyCitation: string;
  copied: string;
  copyManually: string;
  statusLabels: Record<Paper['status'], string>;
}

export const researchContent: Localized<ResearchContent> = {
  en: {
    title: 'Research Log',
    subtitle: '/// PUBLICATIONS',
    archive: 'ARCHIVE_COPY',
    abstract: 'Abstract',
    keywords: 'Keywords',
    download: 'Download PDF',
    viewArxiv: 'View on arXiv',
    viewDetails: 'Read paper details',
    status: 'STATUS',
    authors: 'AUTHORS',
    equalContribution: 'Equal contribution',
    example: 'Appendix E · Watermarked spans',
    spans: 'The first 500 tokens are split into five equal spans. Tokens 101–200 and 301–400 were watermarked in the experiment.',
    hide: 'Hide marks',
    show: 'Show marks',
    cite: 'Cite this paper',
    copyCitation: 'Copy BibTeX',
    copied: 'Citation copied.',
    copyManually: 'Select the citation above and copy it manually.',
    statusLabels: {
      Published: 'Published',
      'Pre-print': 'Pre-print',
      Submitted: 'Submitted',
    },
  },
  zh: {
    title: '研究日志',
    subtitle: '/// 发表论文 PUBLICATIONS',
    archive: 'ARCHIVE_COPY',
    abstract: '摘要',
    keywords: '关键词',
    download: '下载 PDF',
    viewArxiv: '查看 arXiv',
    viewDetails: '查看论文详情',
    status: '状态',
    authors: '作者',
    equalContribution: '同等贡献',
    example: '附录 E · 预设水印示意',
    spans: '实验将前 500 个词元等分为五段，给第 101–200 和 301–400 个词元预先嵌入水印。',
    hide: '隐藏标记',
    show: '显示标记',
    cite: '引用论文',
    copyCitation: '复制 BibTeX',
    copied: '已复制引用。',
    copyManually: '请选中上方引用内容，手动复制。',
    statusLabels: {
      Published: '已发表',
      'Pre-print': '预印本',
      Submitted: '已提交',
    },
  },
};
