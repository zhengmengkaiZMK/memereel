const values: Record<string, string> = {
  active: '启用',
  disabled: '停用',
  deleted: '已删除',
  published: '已发布',
  pending: '待审核',
  draft: '草稿',
  archived: '已归档',
  paid: '已支付',
  created: '已创建',
  failed: '失败',
  completed: '已完成',
  expired: '已过期',
  pending_cancel: '待取消',
  canceled: '已取消',
  trialing: '试用中',
  paused: '已暂停',
  processing: '处理中',
  grant: '授予',
  consume: '消费',
  payment: '支付',
  subscription: '订阅',
  renewal: '续费',
  gift: '赠送',
  reward: '奖励',
  'one-time': '一次性',
  renew: '续订',
  day: '按天',
  week: '按周',
  month: '月付',
  year: '年付',
  true: '是',
  false: '否',
  all: '全部',
  success: '成功',
  admin: '后台',
  'Grant credit': '授予积分',
  'Subscription Renewal': '订阅续费',
  access: '访问',
  read: '查看',
  write: '编辑',
  delete: '删除',
  users: '用户',
  roles: '角色',
  permissions: '权限',
  posts: '文章',
  categories: '分类',
  credits: '积分',
  payments: '支付',
  subscriptions: '订阅',
  settings: '设置',
  apikeys: 'API 密钥',
  'ai-tasks': '生成任务',
  'Super Admin': '超级管理员',
  Admin: '管理员',
  Editor: '编辑',
  Viewer: '查看者',
  'Admin Access': '进入后台',
  'Full system access with all permissions': '拥有全部权限',
  'Administrator with most permissions': '拥有大部分权限的管理员',
  'Content editor with limited permissions': '权限有限的内容编辑',
  'All permissions (super admin only)': '全部权限，仅超级管理员',
  'no auth': '未登录',
  'post is not editable': '这篇文章不能编辑',
  'slug and title are required': '请填写别名和标题',
  'update post failed': '更新文章失败',
  'post updated': '文章已更新',
  'add post failed': '添加文章失败',
  'post added': '文章已添加',
  'access denied': '没有访问权限',
  'update category failed': '更新分类失败',
  'category updated': '分类已更新',
  'add category failed': '添加分类失败',
  'category added': '分类已添加',
  'update role failed': '更新角色失败',
  'role updated': '角色已更新',
  'invalid permissions': '权限数据无效',
  'permissions updated': '权限已更新',
  'update user failed': '更新用户失败',
  'user updated': '用户已更新',
  'credits amount must be 0 or greater': '积分数量必须大于或等于 0',
  'credits amount must be greater than 0': '积分数量必须大于 0',
  'invalid roles': '角色数据无效',
  'roles updated': '角色已更新',
  'credits granted successfully': '积分已授予',
  'credits balance unchanged': '积分余额没有变化',
  'User not found': '用户不存在',
  'Post not found': '文章不存在',
  'Category not found': '分类不存在',
  'Role not found': '角色不存在',
  'unique slug for the post': '文章别名，用于网址，不能和其他文章重复',
  'unique slug for the category': '分类别名，用于网址，不能和其他分类重复',
};

const resources: Record<string, string> = {
  'AI Tasks': '生成任务',
  'API Keys': 'API 密钥',
  Categories: '分类',
  Credits: '积分',
  Payments: '支付',
  Permissions: '权限',
  Posts: '文章',
  Roles: '角色',
  Settings: '设置',
  Subscriptions: '订阅',
  Users: '用户',
};

const actions: Record<string, string> = {
  Read: '查看',
  Write: '编辑',
  Delete: '删除',
};

const roleNames: Record<string, string> = {
  super_admin: '超级管理员',
  admin: '管理员',
  editor: '编辑',
  viewer: '查看者',
};

export function localizeRoleName(value: unknown, locale: string) {
  const text = value == null ? '' : String(value);
  if (locale !== 'zh') return text;
  return roleNames[text] ?? text;
}

export function adminText(locale: string, en: string, zh: string) {
  return locale === 'zh' ? zh : en;
}

export function localizeAdminValue(value: unknown, locale: string) {
  const text = value == null ? '' : String(value);
  if (locale !== 'zh' || !text) return text;
  const direct = values[text] ?? values[text.toLowerCase()];
  if (direct) return direct;
  const generated = text.match(/^generate ([a-z0-9_-]+)$/i);
  if (generated) {
    const media: Record<string, string> = {
      image: '图片',
      video: '视频',
      audio: '音频',
      music: '音乐',
      text: '文本',
    };
    return `生成${media[generated[1].toLowerCase()] ?? generated[1]}`;
  }
  const topup = text.match(/^(\d+) credits top-up$/i);
  if (topup) return `加购 ${topup[1]} 积分`;
  const balance = text.match(/^credits balance updated to (\d+)$/i);
  if (balance) return `积分余额已更新为 ${balance[1]}`;
  const permission = text.match(/^(Read|Write|Delete) (.+)$/);
  if (permission) {
    const action = actions[permission[1]];
    const resource = resources[permission[2]];
    if (action && resource) return `${action}${resource}`;
  }
  return text;
}
