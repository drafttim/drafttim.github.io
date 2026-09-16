import type { Localized } from '../types';

export interface ContactContent {
  title: string;
  subtitle: string;
  freq: string;
  digitalKey: string;
  type: string;
  openQR: string;
  scanInstruction: string;
  qrAlt: string;
  wechatId: string;
  copyEmail: string;
  copying: string;
  copied: string;
  copySuccess: string;
  copyFailure: string;
  manualEmail: string;
  public: string;
  signal: string;
  mailbox: string;
  repository: string;
  name: string;
  role: string;
  roleValue: string;
  unit: string;
  unitValue: string;
}

export const contactContent: Localized<ContactContent> = {
  en: {
    title: 'Comms Uplink',
    subtitle: '/// Contact Me',
    freq: 'Available Frequencies',
    digitalKey: 'WeChat / Digital Key',
    type: 'TYPE',
    openQR: 'Open WeChat QR code',
    scanInstruction: 'Scan with WeChat to add me as a contact.',
    qrAlt: 'Xiaochi Liu’s WeChat contact QR code',
    wechatId: 'WeChat ID',
    copyEmail: 'Copy email',
    copying: 'Copying…',
    copied: 'Copied',
    copySuccess: 'Email address copied.',
    copyFailure: 'Couldn’t copy automatically. Select the address below and copy it manually.',
    manualEmail: 'Email address / select to copy',
    public: 'Public',
    signal: 'Signal',
    mailbox: 'Mailbox',
    repository: 'Code Repository',
    name: 'XiaochiLiu',
    role: 'ROLE',
    roleValue: 'Master’s Student in Statistics',
    unit: 'UNIT',
    unitValue: 'BEIJING_NORMAL_UNIVERSITY',
  },
  zh: {
    title: '联络方式',
    subtitle: '/// 联系我 Contact Me',
    freq: '可用频率',
    digitalKey: '微信 / 数字联络卡',
    type: '类型',
    openQR: '打开微信二维码',
    scanInstruction: '使用微信扫一扫，添加我的微信。',
    qrAlt: '刘骁驰的微信联系二维码',
    wechatId: '微信号',
    copyEmail: '复制邮箱',
    copying: '正在复制…',
    copied: '已复制',
    copySuccess: '邮箱地址已复制。',
    copyFailure: '自动复制失败，请选中下方邮箱地址后手动复制。',
    manualEmail: '邮箱地址 / 选中后复制',
    public: '公开',
    signal: '信号',
    mailbox: '电子邮箱',
    repository: '代码仓库',
    name: '刘骁驰',
    role: '角色',
    roleValue: '统计学学术型硕士研究生',
    unit: '单位',
    unitValue: '北京师范大学 BNU',
  },
};
