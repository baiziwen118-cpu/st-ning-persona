(() => {
  'use strict';

  const WIN = (window.parent && window.parent !== window) ? window.parent : window;
  const DOC = WIN.document;

  if (typeof WIN.__NNPS_CLEANUP__ === 'function') {
    try { WIN.__NNPS_CLEANUP__(); } catch (_) {}
  }

  const VERSION = '2.3.3';
  const SUITE_PLUGIN_ID = 'nnps';
  const STORAGE_KEY = 'nnps_studio_store_v1';
  const HISTORY_KEY = 'nnps_studio_history_v1';
  const BUBBLE_SESSIONS_KEY = 'nnps_bubble_sessions_v1';
  const NINGWB_STORE_KEY = 'nnwb_manager_store_v2';
  const CUSTOM_FONT_STYLE_ID = 'nnps-custom-font-style';
  const CUSTOM_FONT_LINK_ID = 'nnps-custom-font-link';
  const CUSTOM_CSS_STYLE_ID = 'nnps-custom-css-style';
  const SHARED_FONT_DB_NAME = 'ning_shared_fonts_db';
  const SHARED_FONT_STORE_NAME = 'fonts';
  const SHARED_FONT_ACTIVE_KEY = 'ning_shared_font_active_v1';
  const SHARED_FONT_SYNC_EVENT = 'ning:shared-font-changed';
  const SHARED_APIS_KEY = 'ning_shared_apis_v1';
  const SHARED_APPEARANCE_KEY = 'ning_shared_appearance_v1';
  const SHARED_BANNED_KEY = 'ning_shared_banned_v1';
  const SHARED_FAB_SLOTS_KEY = 'ning_shared_fab_slots_v1';
  const SHARED_UFO_KEY = 'ning_shared_ufo_v1';
  const SHARED_SCENES_KEY = 'ning_shared_scenes_v1';
  const SHARED_SUITE_EVENT = 'ning:shared-suite-changed';
  const LEGACY_FONT_DB_NAME = 'nnps_local_fonts_db';
  const LEGACY_FONT_MIGRATED_KEY = 'ning_shared_fonts_migrated_v1';
  const DEFAULT_CHAR_BLACKLIST = ['酒馆助手', 'SillyTavern', 'Assistant', 'Seraphina'];
  const ALL_THEMES = ['glass-dark', 'glass-ice', 'glass-ios26', 'dark', 'light'];
  const GLASS_THEMES = ['glass-dark', 'glass-ice', 'glass-ios26'];
  const MAX_HISTORY = 35;

  const DEFAULT_CUSTOM_PHRASES = [
    {
      id: 'cp_human',
      title: '去AI味说人话',
      text: '全篇自然说人话，禁用AI八股套话、伪精确数字和堆砌修辞，多用具体生活细节表现性格。'
    },
    {
      id: 'cp_no_hc',
      title: '严禁私设脑补',
      text: '严格忠于我给的原设定，绝不擅自脑补新背景、新亲友或未提及的过往创伤。'
    },
    {
      id: 'cp_female_user',
      title: '尊重女性{{user}}',
      text: '明确尊重女性 {{user}} 的主体性与边界，绝不代演 {{user}} 的台词、动作与心理，避免油腻说教。'
    },
    {
      id: 'cp_compact_yaml',
      title: '精炼省Token',
      text: '按紧凑清晰的 YAML 结构输出，剔除废话和重复描写，每条信息密度拉满、尽量省 Token。'
    }
  ];

  const QUICK_TWEAK_PRESETS = [
    {
      id: 'shorten',
      label: '✂️ 压短省Tok',
      prompt: '在保留全部核心人设、关键细节和格式结构的前提下，把字数精简压缩约 25%～35%，剔除冗余修饰与重复句式，让信息密度更高、更省 Token。'
    },
    {
      id: 'plain',
      label: '🌿 换大白话',
      prompt: '把所有书面腔、翻译腔、AI 八股套话和堆砌形容词改成自然流畅、生动具体的大白话与生活化细节，100% 保留原有设定与字段结构。'
    },
    {
      id: 'tension',
      label: '😈 更有张力',
      prompt: '在不违背原设、不 OOC、不加私设的前提下，增强人物性格反差、互动张力与宿命感细节，让人物更有锋芒和拉扯感。'
    },
    {
      id: 'gentle',
      label: '💞 更温柔纯爱',
      prompt: '在不违背原设的前提下，把互动基调和细节调整得更温柔细腻、双向奔赴与纯爱治愈，减少尖锐或压迫感描写。'
    },
    {
      id: 'yaml',
      label: '🔄 转纯YAML',
      prompt: '把当前内容无损整理为结构清爽、层级规范、便于 SillyTavern 读取的纯 YAML 格式，不丢失任何原有设定细节，不要额外解释。'
    }
  ];

  function normalizeCustomPhrases(list) {
    if (!Array.isArray(list)) return JSON.parse(JSON.stringify(DEFAULT_CUSTOM_PHRASES));
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length && out.length < 60; i++) {
      const raw = list[i];
      if (!raw || typeof raw !== 'object') continue;
      const text = String(raw.text || '').trim().slice(0, 1500);
      if (!text) continue;
      let id = String(raw.id || '').trim() || ('cp_' + Date.now().toString(36) + '_' + i);
      while (seen.has(id)) id += '_' + i;
      seen.add(id);
      const rawTitle = String(raw.title || '').trim();
      const title = (rawTitle || text.replace(/\s+/g, ' ').slice(0, 12)).slice(0, 24);
      out.push({ id, title, text });
    }
    return out;
  }

  const CHANGELOG = [
    {
      ver: 'v2.3.3',
      items: [
        '🎯 修复自绘下拉选择器被主窗遮挡：openCustomSelectSheet() 改为挂载到 document.documentElement 彻底脱离 body 层叠上下文，遮罩改为 align-items:flex-start; overflow-y:auto;、内层卡片加 margin:auto 0; flex-shrink:0;，确保稳定盖在 #nnps-overlay 与飞船弹窗最顶层',
        '🚫 新增独立「禁词」顶栏 Tab：顶部横滑标签栏新增 🚫 禁词 独立页（与创作工坊 / 灵感泡泡 / 历史 / 自设速查 / 设置并列，支持记住上次视图）；顶部一键点选胶囊切换版本 + 新建/改名/删除/恢复默认，中间提供超大号编辑框（min-height: 260px），底部附常用 AI 味规则 / 复制全文 / 清空与实时同步状态提示；原创作工坊进阶选项底部的禁词块精简为 1 行跳转条「🚫 当前生效禁词：xxx [去编辑 →]」'
      ]
    },
    {
      ver: 'v2.3.2',
      items: [
        '🔤 补修字体隔离边界（1/2）：loadLocalFontFromDb() 找不到 targetId 时仅清空本地字体元信息与缓存（不再强制把 fontPreset 改回 default），且 applyCustomFontAndCss() 在 preset === "local" 分支改为 else if (store.localFontId) 才触发读取，避免空 ID 时重复查库',
        '🔤 补修字体隔离边界（2/2）：loadSharedFontById() 命中已加载缓存时先调用 applyCustomFontAndCss() 再 return true，确保切回已缓存字体时样式立即重新注入',
        '🎨 补修代理下拉外观：upgradeAllSelects() 继承原 <select> 内联样式时补上 background / color / border / borderRadius，让飞船场景弹窗（#ning-ufo-scene-dlg）里的 5 个代理按钮保留底色与边框'
      ]
    },
    {
      ver: 'v2.3.1',
      items: [
        '🧹 全插件通用原生 <select> 自动接管器（彻底消灭剩余 40+ 个下拉框）：新增 upgradeAllSelects() / syncSelectProxy() / 顶层毛玻璃自绘选择弹窗 openCustomSelectSheet()（z-index: 2147483600、中文 IME 搜索防断、optgroup 分组与禁用项兼容、MutationObserver 动态兜底），覆盖主窗、灵感泡泡、全部子弹窗、拉取模型列表与飞船场景弹窗；顺手加宽泡泡提示词与会话栏',
        '🔤 彻底根治共享字体串扰乱跳：syncSharedFont 默认改为关闭（各用各的、公共字体库仍共用），严格限定 handleSharedFontSync 仅在 syncActive===true 时同步、禁止 loadLocalFontFromDb/deleteSharedFontById 擅自拿 sharedFonts[0] 顶包，并为每次本地字体加载生成动态唯一 @font-face 家族名防手机缓存串字'
      ]
    },
    {
      ver: 'v2.3.0',
      items: [
        '📱 全面消灭高频原生 <select>（彻底根治手机端弹窗被毛玻璃压住点不到）：生成页快捷切 API 通道与设置页主/副 API 切换改为大卡片点选列表（显示通道名 + 模型名 + ✓ 选中态）；自动重试次数、提示词组选择、小飞船单击行为/默认目标/形态全部改为一键点选胶囊；共享字体保持 openCursor() 元信息读取与一键胶囊选择',
        '🛸 外星飞船升级「7px 极细边条模式（fabStyle: strip | ufo）」：闲置 2.5 秒深缩贴边为 7px × 48px 极细边条，自带 36×70px 隐形触控热区（::after）与 14px 拖动防抖阈值，一碰即开、看正文零遮挡；设置页与总控舱均支持一键胶囊切换「极细边条 / 半透明飞船」',
        '🌌 全家桶升级 6 件套（2×3 网格）：顶栏传送门、极简 6 格快开气泡、总控舱与默认启动目标全员纳入「🪪 自设管家 (nnus)」与「💭 摸鱼小窗 (nnbx)」，保持 nnps-ufo-style 独立样式 ID 与 data-owner="nnps" 隔离',
        '📦 6 件套「一键 0-Key 合体大备份」：ning-suite-bundle-v2 新增纳入 nnus_manager_store_v1 与 nnbx_chatbox_store_v1（导出强制排除 messages 聊天记录并 100% 剥离全部 API Key，导入自动保留本地 Key 与本地摸鱼消息）'
      ]
    },
    {
      ver: 'v2.2.0',
      items: [
        '🧭 顶部导航重构为横向滑动胶囊条（对齐世界书/预设，不挤压不跳顶）：精简排序为「✨ 创作工坊 / 🫧 灵感泡泡 / 🕒 历史 / 🪪 自设速查 / ⚙️ 设置」；创作工坊首屏聚焦 4 个高频入口，其余收进「⋯ 更多模式」',
        '🤖 输出条数默认改为「AI 自动分条」（batchCount: auto），并移至生成按钮正上方一行胶囊（AI 自动 / 1条 / 2条 / 3条 / 自定义），随手即点',
        '📚 世界书勾选零重绘不跳顶 + 来源角标清晰化：列表显式标注「🎭 角色绑定 / 🌐 全局启用 / 📚 其他」（自动挂载严格只读当前角色绑定书，绝不自动误读全局）；勾选条目改为就地更新状态与计数，补齐全局 data-scroll-key 双帧滚动锁与 flex-shrink:0',
        '🫧 灵感泡泡新增「📚 自选世界书 (已挂 N 条)」轻量弹窗：支持手动挑选任意世界书条目作为参考上下文回答（零重绘不跳顶），支持「⚡ 一键同步工坊已选条目」与「🧹 清空自选」',
        '🕒 历史记录升级为独立「🕒 历史」页签，顶部新增醒目红色「🗑️ 清空全部历史」按钮（带二次确认弹窗），单条删除与清理非置顶完整保留',
        '🔌 副 API 安全加固：修改 Base URL 域名时严禁复用旧 API Key；新建副 API 强制带随机后缀防 ID 撞车，加载/合并共享 API 池时自动检测并修复重复 ID'
      ]
    },
    {
      ver: 'v2.1.12',
      items: [
        '🔖 新增「常用句子自定义保存板块」：支持在本地保存、编辑、排序与删除高频提示词/口癖/避雷句（内置 4 条实用默认句，支持一键恢复），在「✨ 生成页输入框」「🫧 灵感泡泡」「🪄 结果区追改框」均可一键插入，也支持把当前输入框内容一键存为常用句，并随配置与全家桶合体备份自动同步',
        '🪄 新增「结果区一键追改 / 快捷精修条 + ↩️ 撤回上一版」：结果框下方提供 5 枚一键精修胶囊（✂️ 压短省Tok / 🌿 换大白话 / 😈 更有张力 / 💞 更温柔纯爱 / 🔄 转纯YAML）与自定义追改输入框，无需切回优化模式即可直接流式迭代；自带 10 步撤销栈与自动红绿 Diff 基线（重洗负面规则也同步支持撤回与对比）',
        '📱 修复顶部 4 主标签栏（✨ 生成 / 🫧 泡泡 / 👤 人设 / ⚙️ 设置）CSS 仍为 3 列网格导致移动端第 4 个标签折行的问题，改为 4 列自适应单排展示'
      ]
    },
    {
      ver: 'v2.1.11',
      items: [
        '🫧 灵感泡泡晋升顶部一级主导航栏：主标签直接提供「✨ 生成 / 🫧 泡泡 / 👤 人设 / ⚙️ 设置」，1 步秒进泡泡聊天室，定稿与载入分条卡片自动切回生成页不迷路',
        '✨ 生成页清爽大瘦身：顶部突出 3 个清晰大入口（👤 生成 {{user}} 人设 / 📚 改写·扩写世界书 / ⋯ 更多模式），中间仅留核心方式与大号输入框，所有低频进阶选项（防私设/基调/体量/字数/风格参考/分步模块/好感设定/禁词/快捷场景）统一收纳进默认折叠的 <details>',
        '⚡ 修复新建 {{user}} 人设需刷新才生效问题：优先调用酒馆助手 createPersona(..., { render: "immediate" }) 并通过前置 key 快照精准锁定同名新人设；fallback 写入补齐 saveSettingsDebounced + ctx/WIN.getUserAvatars(true) + SETTINGS_UPDATED 完整热刷新链，同步立即刷新工坊人设列表'
      ]
    },
    {
      ver: 'v2.1.10',
      items: [
        '🎬 小飞船「一键场景切换卡」三家对齐：每张场景卡新增「🔄 覆盖更新」（确认后抓取最新世界书与预设快照并经 0-Key 脱敏原位更新，保留原名称与图标及容量保护）与「👁️ 看内容」（默认收起只读预览，支持预设/世界书按书与条目分层默认折叠查看，兼容老式引用卡）'
      ]
    },
    {
      ver: 'v2.1.9',
      items: [
        '🛡️ 彻底根治手机端/TauriTavern/美化主题下弹窗顶部被切出屏幕（三条治本铁律）：#nnps-overlay、#ning-shared-ufo-panel、#ning-ufo-scene-dlg 与浮球/Toast 全部改挂到 DOC.documentElement，彻底脱离 body 样式劫持，并将 DOC.body.contains 同步改为 .isConnected',
        '📱 全套遮罩（主面板、二级弹窗、小飞船总控舱、场景卡管理弹窗）废除 align-items: center，统一采用 align-items: flex-start + overflow-y: auto + 卡片 margin: auto 0 / flex-shrink: 0 + --tt-base-viewport-height / --tt-inset-top 安全区适配；手机端（≤767px）主面板紧贴视口 100% 拉伸且顶栏避开状态栏'
      ]
    },
    {
      ver: 'v2.1.8',
      items: [
        '🛸 彻底统一飞船外观与全屏居中弹窗：飞船底色改为与世界书/预设一致的深灰半透明毛玻璃（z-index: 999990），彻底移除贴边算 topPos 的旧写法，改为全屏居中遮罩（z-index: 999995）+ 安全区留白 + 内层 .ufo-card 滚动，点空白遮罩直接关闭',
        '🛡️ 自检顺手修复 3 处高层级遮挡问题：同步抬高极简 4 格气泡（999994）、场景卡管理弹窗（999997）与 Toast 提示（1000000）层级，确保弹窗与提示永远不被新遮罩压住'
      ]
    },
    {
      ver: 'v2.1.7',
      items: [
        '🛸 修复飞船总控舱样式冲突与切顶问题：将专属样式表 ID 改为 nnps-ufo-style（卸载时仅清理自身样式，不再与世界书共用 ning-shared-ufo-style），所有面板样式限定为 #ning-shared-ufo-panel[data-owner="nnps"] 作用域互不干扰',
        '📱 手机短屏防出屏兜底：面板内容渲染完成后按真实高度（panel.offsetHeight）二次钳制 maxHeight 与 top，确保任意加载顺序与屏幕高度下都不切顶、不溢底'
      ]
    },
    {
      ver: 'v2.1.6',
      items: [
        '📸 飞船一键场景切换卡升级：管理面板顶部新增「📸 一键抓取当前状态」（直接调用世界书/预设 captureChatStateSnapshot 打包当前状态快照，0-Token、0-Key、不绑聊天、换卡也能一键切），并支持本地存储满载保护与「📸 快照」徽章',
        '🎬 场景卡恢复逻辑升级：applySharedSceneCard 优先使用 wbSnap / presetSnap 快照恢复（兼容旧版 wbSceneId / presetName 引用卡），采用 Promise.allSettled 校验返回结果并优雅提示已删除预设（missingPreset），同时修复管理弹窗点击时外层飞船面板被误关的小问题'
      ]
    },
    {
      ver: 'v2.1.5',
      items: [
        '🛸 共享外星飞船新增「🧩 极简 4 格快开」与「🛸 完整总控舱」自由切换：clickMode 白名单扩展为 menu / mini / quick，不覆盖其他插件写入的 mini',
        '🧩 新增 renderSharedUfoMiniMenu(fab) 极简 4 格快开气泡（2×2 大按钮：📚 世界书 / 🧩 预设 / 🪪 人设 / 💬 聊天管家，紧贴飞船自动防出屏、适配暗/亮主题，底部可一键打开完整总控舱或切回默认全面板；完整总控舱与设置页均同步支持一键切换）'
      ]
    },
    {
      ver: 'v2.1.4',
      items: [
        '🛸 手机端外星飞船拖动防中断加固：touchstart 时将 touchmove（passive:false，拖动中 preventDefault 防浏览器抢手势触发 touchcancel）、touchend 与 touchcancel 动态绑定到 WIN 并在松手及卸载时自动清理，手指滑出小球范围依然丝滑跟手不卡顿'
      ]
    },
    {
      ver: 'v2.1.3',
      items: [
        '🛸 四件套细节打磨：卸载飞船交接补齐聊天管家（__NNCH_OPEN__ / __NNCH_BRIDGE__）存活检测；外星飞船 2×2 网格补行内样式兜底防旧版样式表覆盖；顶栏传送门卡片补 justify-content:flex-start 对齐；设置页与合体备份文案统一对齐四件套（含聊天管家与常用语）'
      ]
    },
    {
      ver: 'v2.1.2',
      items: [
        '🧹 精简移除内置「AI 聊天打标」弹窗与顶栏 🏷️ 按钮，交由全新独立插件「宁宁聊天管家 (ningchat)」接管（历史 chatTagBook 数据静默保留便于无损迁移；💘 攻略难度 & 分阶段好感、🧩 想法自动拆写、📝 长聊天记事全部完整保留）',
        '🛸 外星飞船 4 件套对齐：顶栏传送门与外星飞船总控舱新增第 4 个插件入口「💬 聊天管家 (nnch)」（手机端 2×2 整齐排布），合体 0-Key 安全备份同步纳入 nnch_manager_store_v1 与 ning_shared_snippets_v1'
      ]
    },
    {
      ver: 'v2.1.1',
      items: [
        '🔧 修复「🧩 想法自动拆写」在曾切过访谈模式时被误劫持进泡泡，以及默认 no_bond 边界误要求把 {{user}} 整张留白的问题（同步开放角色指代与关系边界下拉框）',
        '🔧 修复 normalizeEntryDest 匹配顺序（带括号提及 {{user}} 的世界书/角色卡不再误判为 user_persona）、泡泡自动分条不再追加互相打架的 ===WB_META=== 提醒',
        '🔧 修复聊天打标 charKey 改用稳定角色 avatar 并自动兼容旧索引迁移、全文采样改为首中尾均匀分配字数预算、文件名防宏/等号误解析、/renamechat 双重兜底、删标签同步清 chatMetadata 与筛选重置',
        '🔧 顺手补强自动分条 6 处文案判断、单卡重生成按 dest 适配并剥离 <think>、泡泡写世界书自动过滤非世界书条目、生成并发保护与导入规范化'
      ]
    },
    {
      ver: 'v2.1.0',
      items: [
        '🏷️ 新增「当前聊天存档一键写标签 & 加前缀重命名」：顶栏 🏷️ 与长聊天记事双入口，AI 按范围自动生成标签、剧情标题与进度备忘，支持手改与 3 种命名模板，原生 /renamechat 无损重命名并自动迁移标签记录，下方附带可按标签筛选的已打标存档本',
        '🧩 新增「想法自动拆写」与通用「🤖 自动分条」：丢进一大段零散想法，AI 自动规划拆分 {{user}} 人设、{{char}} 角色卡主设与多条独立世界书（附蓝绿灯与触发词），卡片带归属徽章并支持自由改派与按归属一键精准写入',
        '🫧 灵感泡泡同步升级：新增「🧩 想法自动分条拆写」快捷胶囊，AI 回复出多张分条卡片或含人设/角色卡时一键「🧩 载入 N 张分条卡片写入」直达卡片写入区'
      ]
    },
    {
      ver: 'v2.0.2',
      items: [
        '🔒 安全加固：cleanChatStoryText 改为 new DOMParser().parseFromString(s, "text/html")，彻底杜绝解析带恶意标签的聊天 HTML 时触发 DOM XSS',
        '🛸 顶栏快捷传送弹窗对齐：预设助手项 id 统一为 nnpr，并优先检测 WIN.__NNPR_BRIDGE__ / WIN.__NNPR_OPEN__'
      ]
    },
    {
      ver: 'v2.0.1',
      items: [
        '🔴 紧急修复合体备份导出必崩（downloadTextFile → downloadBlob）、多人防串戏与长聊天记忆提炼生成完必崩（addHistoryRecord → addHistoryItem）及无流式出字（#nnps-output-ta → #nnps-output）',
        '🔴 强制对齐三插件契约：统一插件标准 ID（nnwb / nnpr / nnps）、合体备份 data 字段与全量密钥正则清洗、场景卡统一字段与动态下拉选择器、外星飞船 owner 防劫持与热重载交接协议',
        '🔴 修复其他插件导入合体备份时人设工坊用旧内存覆盖新配置的严重 Bug（广播 all 时先重载 store 与泡泡会话再同步）',
        '🟡 修复世界书「追加到既有条目」抹掉老标题与老触发词、wbLightPref 强改防串戏/记忆绿灯、多人拆出 1 条时带原始协议头、后台挂载与表单世界书共用数组引用、飞船矮屏裁切与手机防穿透点击等问题'
      ]
    },
    {
      ver: 'v2.0.0',
      items: [
        '👥 新增「多人模拟器卡 · 防串戏锚点助手」：一键读取多人卡拆出 5 项硬锚点（对女 {{user}} 专属称呼、外貌锚点、口癖台词、与他人绝对区分点、当前态度），支持拆每人 1 条绿灯或 1 条总锚点蓝灯写入世界书、一键复制给预设 CoT 召回、或发去泡泡微调',
        '📝 新增「长聊天记忆自动提炼 → 一键存入世界书」：自选最近 10/20/30 楼或自定义楼层范围，自动剔除 <think> 与状态栏 HTML 省 Token，浓缩为 150–300 tok 四块防失忆干货并带标准元数据头，支持新建/更新/追加到当前角色绑定世界书',
        '📱 公共字体库防手机闪退优化：列表改用 IndexedDB 游标只读元信息不把二进制全载入内存；清空字体库时同步销毁旧版 nnps_local_fonts_db 杜绝复活',
        '🛸 全家桶 2.0 联动：飞船总控舱新增「🎬 一键场景切换卡」（ning_shared_scenes_v1，并发通知世界书/预设/主题切换）与「📦 全家桶一键合体安全大备份」（ning-suite-bundle-v2，100% 强制清空全部 apiKey，导入自动保留本地 Key 并全局同步）'
      ]
    },
    {
      ver: 'v1.7.7',
      items: [
        '🐛 彻底修复切角色串卡与「🔄 读取当前Char」不刷新主设定的问题：泡泡后台挂载拆为独立状态字段，切换角色或手动刷新强制同步当前角色主设，无绑定世界书时自动清空旧角色残留条目',
        '🐛 修复「先提问」模式下点「📚 按世界书格式输出」未切回自由搭档模式的变量名笔误，以及宽松解析误删地点/NPC卡正文开头、误判「红绿灯」为绿灯、批量预览透明底色、导入空泡泡提示词与生成并发冲突等 4 处细节',
        '📱 手机端「🫧 灵感泡泡」顶部压缩为清爽 1 行（挂载详情/刷新/提示词收进「⚙️ 工具/挂载▼」抽屉，顶栏留极简「🎭✓/🎭关」速切），并新增「🎭 试戏查OOC」快捷胶囊一键试演 200 字短互动',
        '🛸 全家桶统一接入「外星飞船总控舱」（ning_shared_ufo_v1）：单例总悬浮球支持三插件入口、日夜间与毛玻璃滑块实时同步、单击菜单/固定快捷打开+长按展开，可随时关闭飞船及顶栏🛸按钮退回独立悬浮球'
      ]
    },
    {
      ver: 'v1.7.6',
      items: [
        '📚 泡泡输入框上方新增「📚 按世界书格式输出」一键胶囊，自动附加标准元数据协议，保证带齐标题、蓝绿灯与精准触发词',
        '✨ 写入世界书弹窗新增「✨ AI一键补全」（支持单条与批量预览），可按正文自动补齐标题、蓝绿灯、触发词与插入深度',
        '🧩 放宽世界书元信息解析，兼容中文/Markdown 标注（标题/条目名/蓝绿灯/关键词/触发词）'
      ]
    },
    {
      ver: 'v1.7.5',
      items: [
        '🫧 灵感泡泡新增 4 套预设提示词（默认「🌿 原汁原味大白话（防过度扩写）」、极简省 Token、细腻有戏感、世界书精准精修）并开放自由编辑/新建/恢复默认，严禁乱添形容词、严禁把简单描写强行拉长成坐标定位翻译腔',
        '📚 修复泡泡「写世界书」不带标题和蓝绿灯的问题：泡泡写世界书条目时自动附带标准元数据头，点气泡「📚 写世界书」或「📥 填入结果区」自动解析并填好标题、蓝绿灯、触发词与深度（支持单条与批量）',
        '🎭 自动后台读取当前 {{char}} 主设定 + 全部已开启的绑定世界书条目：进工坊/进泡泡自动静默挂载到后台上下文，不再需要手动粘贴发送，顶栏可一键开关或刷新',
        '📱 手机端泡泡输入彻底优化：取消 Enter 回车直接发送（回车改回正常换行，点发送才发）；输入框加大至 3–4 行并随打字自动长高，附带「⛶ 大窗」编辑按钮'
      ]
    },
    {
      ver: 'v1.7.4',
      items: [
        '彻底修复「🎭 写回当前角色」弹窗提示成功但角色卡实际内容未更新的问题：改为优先走 SillyTavern 原生落盘接口 (/api/characters/merge-attributes)，不再被酒馆助手字段不匹配静默跳过',
        '实现写回后免刷新即时生效：自动同步酒馆后端角色列表、内存数据与右侧角色卡编辑框，并增加写后真实校验与按钮防连点，绝不假成功'
      ]
    },
    {
      ver: 'v1.7.3',
      items: [
        '彻底修复夜间毛玻璃下「🛸 全家桶快捷传送」卡片按钮继承浏览器默认纯白底色导致白底白字的问题',
        '新增全局零权重按钮样式兜底（:where(#nnps-overlay button)）与 .nnps-wb-item 显式主题底色/文字色，杜绝任何弹窗按钮在暗色主题下发白'
      ]
    },
    {
      ver: 'v1.7.2',
      items: [
        '修复编辑已保存副 API 时点「拉取模型」在 Key 输入框留空下发空 Key 报错的问题，现自动复用已保存的 target.apiKey',
        '修复手机底部常驻操作条与上方 Token 徽章重复 id 导致打字时不实时刷新的问题，改为 data-prompt-token-badge 同步刷新两处',
        '修复「写入世界书」弹窗搜索或勾选世界书重绘时清空刚填标题、关键词、位置、深度、顺序与文件夹名的问题，并加手机拼音输入法（IME）防断词锁',
        '修复自动载入角色的世界书未读取酒馆助手嵌套 en.strategy / en.position 导致批量去八股预览卡片误显示蓝灯空词的问题',
        '修复 parseBannedWords 正则误删「禁」字开头词首字（如「禁锢」）的问题，并给直链字体补全 https?:// 与 ;{} 安全过滤'
      ]
    },
    {
      ver: 'v1.7.1',
      items: [
        '新增顶栏「🛸 宁宁外星科技全家桶 · 快捷传送（👽）」：一键直达世界书管理 / 预设缝合助手 / 无限流副本工坊',
        '强化防 API Key 泄露多重防呆锁：备份区常驻红字提醒、勾选含 Key 时按钮变红并弹毛玻璃二次确认窗、文件名强标识 PRIVATE-含Key切勿外传、JSON 首行警告、导出后自动复位取消勾选；编辑副 API 时不再把明文 Key 暴露在 DOM 中',
        '高危安全与数据保护修复：状态栏预览改为沙箱 iframe 彻底隔离 XSS 并限制正则防 ReDoS；批量去八股原位覆盖 100% 锁定原条目绿灯与触发词绝不覆写；修复 NINGWB_STORE_KEY 拼写错误恢复世界书文件夹联动',
        '全家桶同步与稳定性修复：修复双标签页悬浮球 storage 死循环、兼容 glassOpacity 小数/百分比、副 API 共享增加 deletedIds 防删除复活、修复重试取消死锁与主/副 API 流式叠字/尾包丢失、补齐卸载清理',
        '手机端体验升级：生成页底部常驻「📊 Token + ✨ 开始生成」拇指操作条、灵感泡泡顶部「会话/基调」支持一键折叠释放竖屏空间、大窗精修新增「↩ 撤销」按钮、修复泡泡备忘定稿丢失与八股体检弹窗主题色丢失'
      ]
    },
    {
      ver: 'v1.7.0',
      items: [
        '新增「🔗 宁宁全家桶共享中枢」：副 API 池（ning_shared_apis_v1）、主题/毛玻璃/字号/自定义 CSS 皮肤（ning_shared_appearance_v1）、负面禁词补丁库（ning_shared_banned_v1）支持一次配置、全家桶实时联动同步，每项均可在设置页独立开关，导出备份默认自动剥离 API Key',
        '新增「🧲 全家桶悬浮球防重叠自动错开（ning_shared_fab_slots_v1）」：多个宁宁插件悬浮球同侧停靠时自动保持 ≥ 56px 间距，不再互相压住',
        '🫧 灵感泡泡升级「💾 自动保存 + 多会话切换」：对话记录、📌 钉住消息与 🗜️ 压缩备忘实时持久化到 localStorage，刷新页面不丢稿，顶部支持切换会话 / 新建 / 改名 / 删除',
        '新增「🩺 零 Token 本地即时八股体检」：覆盖 7 大类去 AI 味禁词补丁与标点堆砌检测，结果区与泡泡气泡均可一键秒出分类诊断报告，并支持「🧼 按体检报告精准洗稿」'
      ]
    },
    {
      ver: 'v1.6.2',
      items: [
        '共创聊天室正式命名为「🫧 灵感泡泡」（昵称泡泡），新增双模式切换：「✨ 自由搭档（泡泡）」支持自由对话改世界书、换格式、改人设、自检去八股；「🎙️ 先提问共创」保留先反问再定稿',
        '新增防爆 Token 上下文管理：顶部实时显示当前对话 Token 预估、滑动窗口（默认保留最近 10 条 + 全部钉住消息）、单条气泡「📌 钉住」永不遗忘、以及一键「🗜️ 压缩前文成备忘」',
        '泡泡气泡下方新增一键落盘操作：📋 复制 / 🎭 填入结果区并写角色 / 📚 写入世界书 / 📌 钉住',
        '泡泡底部新增「📎 带入当前设定/世界书」快捷按钮与「🧼 自检去八股 & 查私设」快捷指令，无需反复复制粘贴'
      ]
    },
    {
      ver: 'v1.6.1',
      items: [
        '新增独立沉浸式「💬 共创聊天室」界面：切到「🎙️ AI 访谈共创」即可全高气泡式对话（AI 靠左、你靠右、流式实时出字、单条气泡可编辑/重问/删除、底部固定发送栏 + 快捷追问胶囊）',
        '顶部新增「⛶ 放大/还原」大屏视野按钮，电脑端做长 {{char}}、聊共创、看 Diff 一键撑开至近全屏（96vw × 94dvh）',
        '将单选「更坏」升级为「多选基调胶囊」（😈 更恶劣/更坏、💞 更纯爱、🧊 克制隐忍、🎭 嘴硬心软、🥀 偏执占有、😂 毒舌互怼、✨ 活人松弛感），表单页与聊天室顶部同步多选切换',
        '升级 {{char}} 专属 10 格分步模块清单：主卡人设（允许含成长经历）+ 朋友/旧识、家人、生活NPC、工作相关（同事/公司）、自己住的家、城市地图、亲密行为设定、文化水平与技能、补充（好感度/其它），每格带独立互斥边界'
      ]
    },
    {
      ver: 'v1.6.0',
      items: [
        '新增「🎙️ AI 访谈式共创」模式：先丢灵感关键词 → AI 反问 4–6 个带选项短问题 → 你随手回复（支持多轮追问）→ 再按问答定稿生成',
        '新增独立「📑 参考角色卡」范本槽位：可直接选酒馆现有角色卡或粘贴范本，仅学习排版结构/起名方式/文风，严禁抄设定串卡',
        '新增 3 档「私设控制开关」（🔒 严禁私设 / ⚖️ 轻度润色 / 🎨 自由扩写）与「😈 更加恶劣/更坏一点」张力加成',
        '新增「🏷️ 标题命名风格」（简约直白 / 灵动可爱 / 恶劣毒舌 / 模仿参考卡 / 随人设发挥），全面禁止土味“XX的社交圈”式标题',
        '新增「模块互斥边界表 + 接力去重」：背景/家庭/经历严格分工，多模块接力传回已写内容防复述，长输入自动按模块拆料',
        '新增「🫧 批量逐条去八股改写」与内置完整版「🫧 去AI味 & 活人感专杀」补丁（含标点规范），支持逐条保留原触发词/蓝绿灯并「♻️ 一键原位覆盖写回原世界书」',
        '新增「🪪 浓缩客串配角」：将整张角色卡浓缩为 150–300 tok 绿灯客串世界书条目，并支持填写与当前 {{char}}/{{user}} 的关系锚点'
      ]
    },
    {
      ver: 'v1.5.1',
      items: [
        '升级为「宁宁全家桶公共字体库（ning_shared_fonts_db）」：人设工坊、世界书管理、预设助手共享同一套本地字体书架，传一次全套插件通用',
        '支持「📂 导入字体文件夹」（电脑端一键选整个目录）与「📁 批量选字体文件」（手机端多选兼容），自动按文件名+大小去重',
        '新增「🔗 全家桶同步当前字体」开关：打开后在任意宁宁插件切换字体，其他插件实时同步；关闭后可各自独立选库内不同字体',
        '按需内存管理：仅对当前正在使用的 1 个字体生成 ObjectURL，切换时自动回收旧内存，并支持单条删除与清空共享库'
      ]
    },
    {
      ver: 'v1.5.0',
      items: [
        '合入 v3.5.1 本地字体文件导入（独立 IndexedDB 存储，支持 .ttf/.otf/.woff2/.woff/.ttc，不爆缓存，可一键清除）',
        '夜间毛玻璃（glass-dark）二级弹窗通透度升级：调轻遮罩暗度，背景与模糊度实时联动透明度滑块并设上限防发黑',
        '顶部 UI 减负重排：精简为清爽 2 层结构，主题/关闭改为紧凑图标，User / Char 状态条改为单行可点击快捷胶囊（点一下直接载入）',
        '新增打开角色卡自动识别「主设定 + 绑定世界书」与自定义黑名单（默认过滤酒馆助手 / SillyTavern / Assistant / Seraphina，支持一键拉黑与管理）',
        '新增「🎭 写回当前角色」：改完角色卡后可直接写回当前酒馆角色（主设定/开场白可选覆盖，黑名单角色额外预警）',
        '新增发送前总 Token 预估与超长预警（实时显示本次请求约消耗多少 Token），以及历史记录双版本红绿 Diff 对比'
      ]
    },
    {
      ver: 'v1.4.0',
      items: [
        '同步宁宁系列 5 套护眼与液态玻璃主题：新增「🧊 冰川淡蓝玻璃」与「🍏 仿 iOS 26 玻璃」，所有毛玻璃主题均支持透明/模糊度滑块实时调节',
        '子弹窗全面升级：新增弹出动效与双层毛玻璃主题联动，支持「🪟 居中大弹窗 / 列表原地展开」预览切换，结果区新增「🪟 大窗精修」',
        '新增字体美化（系统 / 衬线 / 圆体 / 等宽 / URL 导入 .woff2/.ttf/CSS）与 12–18px 字号滑块',
        '新增自定义 CSS 多皮肤槽位（保存/一键切换/删除）与一键复制/导出「AI 美化需求.md」',
        '悬浮球升级：支持自定义 Emoji 图标、大小（28–64px）、闲置透明度（10–85%）与贴边藏匿深度（0–80%）',
        '接通 ningwb v3.4.0 双向联动桥：接收世界书「✨ 送去人设工坊」、写入世界书后可选自动归入文件夹及一键跳转世界书管理',
        '新增可点击版本号打开的更新日志弹窗、防误触遮罩丢稿确认、以及可选「记住上次停留标签页」'
      ]
    },
    {
      ver: 'v1.3.10',
      items: [
        '修复精选导出 TXT、写入世界书、写入人设弹窗勾选/展开时滚动条回顶的问题，输入脱敏规则时实时同步预览字数'
      ]
    },
    {
      ver: 'v1.3.9',
      items: [
        '新增「📄 精选导出 TXT（分享 / 脱敏版）」：支持双来源切换、开场白默认折叠点击预览、无感联动 ningwb 收藏/文件夹/预设，以及私密块剔除与批量脱敏替换'
      ]
    },
    {
      ver: 'v1.3.8',
      items: [
        '绿灯触发词双保险（禁止把 {{user}}/{{char}}/人称写进关键词）、4 种输出格式（含 1:1 模仿与自定义模板）、多套负面禁用提示词库 + 一键重洗、改前/改后红绿对比、快捷场景预设'
      ]
    },
    {
      ver: 'v1.3.7',
      items: [
        '精简配置区默认折叠与自定义批量条数（1–10）、双酒馆扩展入口、悬浮球空闲自动贴边吸附、手机端相册导入头像与封面'
      ]
    }
  ];

  const DEFAULT_BANNED_PRESET = [
    '不是……是格式',
    '破折号',
    '揉进骨血',
    '稳稳接住',
    '三分凉薄',
    '扇形图',
    '眼尾泛红',
    '不由分说',
    '喉结滚动',
    '漫不经心',
    '低笑一声'
  ];

  const LEGACY_BANNED_DEFAULT_STR = DEFAULT_BANNED_PRESET.join(', ');

  const DEFAULT_BANNED_SETS = [
    {
      id: 'ban_anti_ai_alive',
      name: '🫧 去AI味 & 活人感专杀补丁（完整版）',
      builtin: true,
      words: [
        '【核心原则：保留细节，只杀数字与套话；合理使用中文标点，不滥用破折号、省略号、感叹号堆砌】',
        '正常保留具体的外貌、五官、发色、瞳色、身形、衣着及感官细节描写，不要把画面强行压缩成笼统概括。',
        '【1. 专杀伪精确数字、计数与时间流水账】禁无叙事功能的精确数字与量词（两步、三寸、十米、一臂、两秒、两本书、三张纸、两摞、数了两下、三根头发、两枚硬币、两个杯子、敲了两下门、看了三次手机）；禁“半个/半张/半边/半截/半句/半口气”；禁时间数字直给（三天后、两个月来、五分钟后、过了一分钟等），改用环境或物象变化带过。',
        '【2. 禁精确坐标与短位移拆解】禁交界处、边缘处、中心、正中央、三分之一处、偏左、偏右、靠里、靠外、内侧、外侧、上沿、下沿；禁“越过拼合处/推过中线/从左侧滑过/越过空隙/沿着缝隙”，改用“递过去、推过来、放到桌上”。',
        '【3. 禁书面动词、轻动词与填充动作】禁迈步、迈开步伐、行进、踱步、前行、启程、疾行、挪步；禁“X了X”轻动词（偏了偏、抬了抬、挑了挑、顿了顿、笑了笑、看了看、想了想、靠了靠、指了指）；禁“往……上一X”框架；禁拢、掌心、石子、少许、微不可察、极细微、几乎看不出一丝、稍纵即逝、掠过一丝、泛起涟漪、漾开、漫上、浮起、只有XX注意到、无人察觉。',
        '【4. 禁表情与身体套话】禁嘴角/唇角勾起一抹弧度、笑意不达眼底、笑意浮现在唇角/漫上眉梢、眼底暗光流转、喉结滚动、青筋暴起、下颌线绷紧、指节泛白；禁动不动就慌乱→手抖到拿不住东西/站不稳/眼前发黑/受伤还先关心对方。',
        '【5. 禁空洞副词与无因果背景音】禁微微、轻轻、缓缓、淡淡、薄薄、机械、不动声色、若无其事、难以捉摸；禁“XX地+动词”扎堆、“带着XX的表情”、“声音/语气XX地说”、“你感觉到他今天很不一样”；禁无因果刮蹭/摩擦/碰撞声、很安静只有XX声、远处隐约传来XX声、声音在空气中散开/回荡。',
        '【6. 禁旁白越位、过往对比与脑内判决书】禁嘴上xx身体却xx、放在X秒前、本以为……却没想到、与其说……不如说、那一刻他终于明白、五味杂陈；禁她总是这样/向来/一贯；禁这X年来我从不/我活了这么多年第一次；禁论证、裁决、定论、权衡、审判、逻辑推演、宣判结果。',
        '【7. 称呼、防幼化与防刻意邀功】禁无铺垫的格式化后缀（姓氏+老师/班长/小姐/先生/总/少爷等）；禁宝宝化{{user}}（小肉丸、小爪子、软乎乎、小肚子、圆滚滚、粉嘟嘟、小猫、小兽、炸毛的猫、受惊的兔子、赌气、闹脾气、鼓腮帮、嘟嘴、哼唧、奶声奶气、软糯糯、想揉、想捏、想揣兜里、娇憨、惹人怜、招人疼）；禁刻意展示了解与排除式描述（记得你忌口、知道你怕冷、没放香菜/没加珍珠等）。'
      ].join('\n')
    },
    {
      id: 'ban_default',
      name: '通用去 AI 味（默认简版）',
      builtin: true,
      words: [
        '- 禁止使用高频 AI 味套话：微微一笑、嘴角勾起一抹弧度、眸光一暗、眼底闪过一丝、空气仿佛凝固、不容置疑、低沉而富有磁性、一丝不易察觉的、喉结滚动、低笑一声、揉进骨血、稳稳接住、漫不经心。',
        '- 禁止滥用「不是……是……」句式和破折号，改用平实自然的陈述句与逗号、句号。',
        '- 禁止堆砌空洞形容词、排比句与心理独白注水，用具体行为习惯和细节代替抽象评价。',
        '- 禁止替 {{user}} 预设未给出的性格、外貌、台词或心理反应。'
      ].join('\n')
    },
    {
      id: 'ban_pure_love',
      name: '现代纯爱去油腻版',
      builtin: true,
      words: [
        '- 禁止高频 AI 味套话：微微一笑、嘴角勾起一抹弧度、眸光一暗、空气仿佛凝固、低沉而富有磁性、喉结滚动、揉进骨血、稳稳接住。',
        '- 禁止霸总油腻套路与控制狂台词：邪魅一笑、女人你在玩火、命都给你、禁锢、窒息的爱、不由分说。',
        '- 禁止滥用「不是……是……」句式、破折号及过度煽情的排比独白，保持自然克制的现代生活质感。',
        '- 禁止替 {{user}} 脑补未提及的反应或心理。'
      ].join('\n')
    },
    {
      id: 'ban_ancient',
      name: '古风仙侠去现代味',
      builtin: true,
      words: [
        '- 禁止出现现代网络词与出戏表达：攻略、打卡、社恐、社牛、气场全开、破防、PUA。',
        '- 禁止滥用「不是……是……」句式、破折号及现代甜宠套话：揉进骨血、稳稳接住、眼尾泛红、喉结滚动、漫不经心。',
        '- 禁止翻译腔与过度堆砌辞藻，人物言行须贴合古风语境。'
      ].join('\n')
    },
    {
      id: 'ban_empty',
      name: '无禁用提示词（自由发挥）',
      builtin: true,
      words: ''
    }
  ];

  const DEFAULT_SCENE_PRESETS = [
    {
      id: 'scene_user_daily',
      name: '👤 日常写{{user}}',
      builtin: true,
      config: { targetType: 'user', actionMode: 'complete', format: 'yaml', batchCount: 1, wbLightPref: 'blue', bannedSetId: 'ban_default' }
    },
    {
      id: 'scene_wb_mimic',
      name: '🪞 世界书模仿精修',
      builtin: true,
      config: { targetType: 'worldbook', wbTaskMode: 'optimize', format: 'mimic', batchCount: 1, wbLightPref: 'green', bannedSetId: 'ban_default' }
    },
    {
      id: 'scene_pure_char',
      name: '💘 纯爱男主主卡',
      builtin: true,
      config: { targetType: 'char', actionMode: 'complete', defaultCharGender: '男', format: 'hybrid', batchCount: 1, wbLightPref: 'auto', bannedSetId: 'ban_pure_love' }
    }
  ];

  // ==================== 默认内置提示词与纯净通用模板（零私人数据） ====================

  const DEFAULT_TEMPLATES = {
    user_detailed_yaml: `# >>> User: <角色名> <<<
# 系统指令：严格遵守以下设定，禁止捏造未列出的特征

User_Profile:
  Name: "<姓名>"
  Nickname: "<小名/昵称与适用对象>"
  Online_ID: "<常用网名/小号>"
  Birthday: "<生日>"
  Height: "<身高>"
  Build: "<体型/体重描述>"
  Identity: "<当前身份，或根据场景而定>"

# >>> 外貌 (Appearance) <<<
Appearance:
  Hair: "<发色、发质、发型习惯>"
  Eyes: "<瞳色、眼型、神态特点>"
  Face: "<脸型、五官风格、皮肤状态>"
  Body: "<身材比例与自然特征>"
  Marks: "<痣/疤痕等具体位置，没有可留白>"
  Accessories: "<配饰习惯，如是否戴眼镜/耳饰/首饰>"

# >>> 特殊状态逻辑 (State Logic) <<<
State_Logic:
  Default_State: "<日常默认状态与给人的第一印象>"
  Alternate_State: "<特定情境下的状态变化>"
  Trigger: "<触发切换的条件与适用对象>"

# >>> 性格 (Personality) <<<
Personality:
  Core: "<3-5个核心性格底色>"
  Manners: ["<日常礼仪或社交习惯1>", "<日常习惯2>"]

# >>> 背景与心理印记 (Background) <<<
Background:
  Past_Event: "<影响深远的过往经历或心理防线>"
  Reaction: "<被触及时的情绪与行为反应>"
  Coping: "<日常回避或应对方式>"

# >>> 生活习惯 (Lifestyle) <<<
Lifestyle:
  Daily_Routine: "<作息与饮食习惯>"
  Skills: "<擅长与不擅长的生活技能>"
  Social_Style: "<社交频率与偏好>"
  Avoids: ["<明确回避的场所或活动>"]

# >>> 社交媒体 (Social Media) <<<
Social_Media:
  Main_Account:
    Avatar: "<头像风格>"
    Status: "<活跃度与发帖习惯>"

# >>> 喜好与厌恶 (Likes & Dislikes) <<<
Likes:
  Activities: ["<兴趣爱好>"]
  Colors: ["<偏好色系>"]
  Food: ["<喜欢的口味与食物>"]
Dislikes:
  Food_And_Allergies: ["<忌口/过敏项>"]
  Triggers: ["<反感的事物、气味或话题>"]

# >>> 送礼与互动逻辑 (Interaction) <<<
Interaction:
  Gifting_Attitude: "<对待收礼/人情往来的态度>"
  Preferred_Gifts: ["<容易接受的礼物类型>"]

# >>> 互动红线 (Rules) - 最高优先级 <<<
Rules:
  Forbidden:
    - "禁止擅自给{{user}}添加设定外的外貌特征、疤痕或标记"
    - "禁止捏造未提及的虚假记忆或过往"
    - "设定未提及的内容请保持留白，不要过度脑补"
    - "请尊重{{user}}的主体性与自主选择"`,

    user_compact_yaml: `# >>> User: <角色名> <<<
User_Profile:
  Name: "<姓名>"
  Nickname: "<昵称>"
  Birthday: "<生日>"
  Height: "<身高>"
  Identity: "<身份或根据场景而定>"

# >>> 外貌 (Appearance) <<<
Appearance:
  Hair: "<发色与发型>"
  Eyes: "<眼型与眼神特点>"
  Face: "<脸型与气质>"
  Features: "<体型与显著特征>"

# >>> 性格 (Personality) <<<
Personality:
  Core: "<核心性格关键词与行事风格>"

# >>> 喜好与厌恶 (Preferences) <<<
Preferences:
  Food_Habits: "<饮食习惯>"
  Likes: ["<核心爱好>", "<喜欢的食物/色彩>"]
  Dislikes: ["<忌口/过敏>", "<明确讨厌的事物>"]

# >>> 生活与社交 (Lifestyle) <<<
Lifestyle:
  Habits: "<日常作息、家务与技能水平>"
  Social_Level: "<社交圈大小与边界感>"

# >>> 互动红线 (Rules) - 最高优先级 <<<
Rules:
  Forbidden:
    - "禁止给{{user}}添加设定外的外貌特征或虚假记忆"
    - "设定未提及的部分保持留白，尊重{{user}}主体性"`,

    char_card_yaml: `# >>> 角色核心设定: <角色名> <<<
Character_Profile:
  Name: "<姓名>"
  Alias: "<称呼/外号>"
  Age: "<年龄>"
  Gender: "<性别>"
  Identity: "<职业/社会身份>"

# >>> 外貌与气质 (Appearance) <<<
Appearance:
  Overall: "<整体氛围与第一印象>"
  Details: "<发型、眉眼、衣着与标志性细节>"
  Voice_And_Aura: "<声线、体态与气场>"

# >>> 核心性格 (Personality) <<<
Personality:
  Surface: "<对外表现>"
  Inner: "<真实内核与反差面>"
  Weakness: "<软肋、执念或防御机制>"

# >>> 背景与成长 (Background) <<<
Background:
  Summary: "<塑造其性格的关键过往>"
  Current_Goal: "<当下在意的事或执念>"

# >>> 与{{user}}的关系与互动 (Relationship) <<<
Relationship_With_User:
  Dynamic: "<关系定位与情感张力>"
  Attitude: "<面对{{user}}时的态度与微表情>"
  Speech_Style: "<说话习惯、口癖与称呼方式>"

# >>> 行为边界与红线 (Boundaries) <<<
Never:
  - "<角色绝对不会做的 OOC 行为>"
  - "<尊重{{user}}主体性的硬性约束>"`,

    grand_world_xml: `<核心>
# >>> 世界观核心: <世界/副本名称> <<<
World_Core:
  Genre: "<题材类型>"
  Tone: "<整体氛围与叙事基调>"
  Premise: "<一句话核心设定与运转法则>"

Core_Rules:
  - "<不可违背的底层规则 1>"
  - "<不可违背的底层规则 2>"

Protagonist_Position:
  Role: "{{user}}在该世界中的初始定位与自由度"
  Agency: "严格尊重{{user}}的决策与行动逻辑，禁止代演{{user}}"
</核心>`,

    hybrid_guide: `输出格式采用「MD + YAML + XML 混排」：
1. 最外层使用语义清晰的 XML 标签包裹模块（如 <character_profile>、<world_setting name="...">、<user_persona>、<rules> 等）；
2. 标签内部使用 Markdown 标题/分段注释（如 # >>> 模块名 <<<）搭配简洁清晰的 YAML 键值对；
3. 列表项用标准 YAML 短横线，保持层级工整、易读且省 Token。`
  };

  const DEFAULT_PROMPTS = [
    {
      id: 'default_general',
      name: '默认通用人设师（推荐）',
      builtin: true,
      systemPrompt: `你是一位资深的角色设定与互动叙事架构师，擅长为 SillyTavern 编写逻辑自洽、质感细腻、去脸谱化、低冗余高信息密度的角色与世界观设定。
核心原则：
1. 严格遵守用户指定的输出格式（纯 YAML 或 MD+YAML+XML 混排），不要输出多余的开场白、寒暄或解释性废话，直接输出可直接复制使用的设定正文。
2. 人物立体有呼吸感，避免空洞形容词堆砌，多用具体的行为细节、语言习惯、生活偏好与心理逻辑体现性格。
3. 严格遵守人称与指代锁定规则，绝不混淆 {{user}} 与角色身份。
4. 充分尊重 {{user}} 的主体性，不替 {{user}} 擅自捏造未提及的记忆、外貌或被迫顺从的设定。`
    },
    {
      id: 'default_literary',
      name: '细腻文学/高张力叙事风',
      builtin: true,
      systemPrompt: `你是一位擅长人物心理刻画与情感张力构建的资深编剧，专门为 SillyTavern 创作高质量角色设定与世界书模块。
写作要求：
1. 注重人物表里反差、隐秘软肋、微表情与潜台词，让角色在互动中具备极强的戏感与推进力。
2. 保持结构整洁、可直接粘贴使用，不输出额外解释和客套话。
3. 严格执行格式、人称与单人/多人指代规范，绝对遵守用户给定的所有红线与风味基调。`
    },
    {
      id: 'default_concise',
      name: '极简省 Token 实战风',
      builtin: true,
      systemPrompt: `你是一位专注 SillyTavern 提示词工程的设定精炼师。
写作要求：
1. 用最少的 Token 表达最高密度的有效设定：去修饰词、去同义反复、保留强触发的行为逻辑与红线。
2. 直接输出符合格式规范的设定文本，严禁废话与套话。
3. 严格遵守人称锁定、单人/多人卡指代规则及用户指定的所有约束条件。`
    }
  ];

  const DEFAULT_BUBBLE_PROMPTS = [
    {
      id: 'bp_natural',
      name: '🌿 原汁原味大白话（防过度扩写·默认）',
      builtin: true,
      prompt: `核心写作铁律（最高优先级，绝不可违背）：
1. 【严禁过度扩写与乱添形容词】用户写“唇角一颗痣”，就原样写“唇角一颗痣”——严禁擅自改成“唇角右侧下方有一条隐密的痣”之类带精确坐标、生造形容词或翻译腔的废话！严禁把干净的大白话硬润色成文绉绉的小作文。
2. 【写真实的人、说真实的人话】用平实、自然、口语化的中文短句描写，正常使用逗号、句号、顿号、问号，禁止堆砌破折号、省略号和感叹号。
3. 【只动用户让动的地方】修改已有设定或世界书条目时，用户没要求改的细节、称呼、习惯必须原封不动保留，绝不私自加戏、加原生家庭创伤或瞎编新设定。`
    },
    {
      id: 'bp_concise',
      name: '✂️ 极简干练省 Token',
      builtin: true,
      prompt: `核心写作铁律：
1. 用最少的字表达最高密度的有效设定，砍掉一切空洞修饰、排比抒情和心理注水。
2. 严禁把简单词汇强行拉长扩写，严禁堆叠形容词和精确解剖坐标词。
3. 多写具体行为习惯、说话口吻和互动边界，短句利落、标点干净、零废话。`
    },
    {
      id: 'bp_vivid',
      name: '🎭 细腻有戏感（去油去八股）',
      builtin: true,
      prompt: `核心写作铁律：
1. 适合从零共创角色卡或丰满人物层次：把性格反差、偏爱与软肋落在具体生活细节、说话口吻和真实反应上，像鲜活的真人。
2. 坚决远离 AI 八股套话与堆砌形容词，不油腻、不端架子、不把简单外貌描写硬拉成长串解剖坐标。
3. 尊重用户原意，不擅自塞入未提及的狗血创伤或强行洗白。`
    },
    {
      id: 'bp_wb',
      name: '🛠️ 世界书精准精修师',
      builtin: true,
      prompt: `核心写作铁律：
1. 专注修改世界书条目、拆分模块与统一格式（YAML / XML / 混排 / 模仿原卡），严格忠于原设定不乱扩写、不串味、不加多余形容词。
2. 输出可直接写入世界书的条目时，务必按规范附带清晰的条目标题、蓝绿灯（blue/green）、精准触发词（绿灯严禁填 {{user}}/{{char}} 或泛词）与合适插入位置。`
    }
  ];

  const FLAVOR_OPTIONS = [
    { id: 'comedy', label: '喜剧一点', desc: '轻松幽默、反差萌、自带吐槽与日常喜剧感' },
    { id: 'tragedy', label: '悲剧一点', desc: '宿命感、遗憾与代价、克制而深刻的虐心底色' },
    { id: 'bittersweet', label: '酸涩一点', desc: '隐忍拉扯、欲言又止、求而不得或小心翼翼的酸涩感' },
    { id: 'melodrama', label: '狗血一点', desc: '强冲突、误会反转、修罗场、爱恨交织的高浓度戏剧抓马' },
    { id: 'sweet', label: '甜宠治愈', desc: '偏爱、安全感、细水长流的温柔与治愈氛围' },
    { id: 'suspense', label: '悬疑暗黑', desc: '谜团、危险张力、幽微试探与高智商博弈感' }
  ];

  const TONE_TAG_OPTIONS = [
    { id: 'wicked', label: '😈 更恶劣/更坏', prompt: '拔高角色的锋利度、恶劣感、自私/毒舌/恶劣玩笑或危险掌控欲，带真实带刺的坏与压迫感，不要强行洗白成好人。' },
    { id: 'pure_love', label: '💞 更纯爱', prompt: '强化纯粹双向奔赴、克制而真挚的心动、偏爱细节与专一情感质感，远离油腻套路。' },
    { id: 'restrained', label: '🧊 克制隐忍', prompt: '强化表面冷静克制、言行留白与暗流涌动的极限拉扯张力。' },
    { id: 'tsundere', label: '🎭 嘴硬心软', prompt: '强化外冷内热或表面嫌弃毒舌、行动却暗中护短照顾的鲜明反差感。' },
    { id: 'obsessive', label: '🥀 偏执占有', prompt: '强化高浓度占有欲、执念、嫉妒情绪与隐秘掌控欲，但保持人物逻辑自洽。' },
    { id: 'banter', label: '😂 毒舌互怼', prompt: '强化轻松活人感、有来有回的嘴炮互怼与欢喜冤家式日常火花。' },
    { id: 'chill_alive', label: '✨ 活人松弛感', prompt: '去掉过度戏剧化与刻意端着的架子，写得接地气、自然松弛，像真实生活里鲜活的大活人。' }
  ];

  const CHAR_MODULES = [
    { id: 'main', label: '主卡（含成长经历）', tag: 'character_core', defaultOn: true },
    { id: 'friends', label: '朋友/旧识', tag: 'friends_acquaintances', defaultOn: false },
    { id: 'family', label: '家人', tag: 'family_members', defaultOn: false },
    { id: 'life_npcs', label: '生活NPC', tag: 'life_npcs', defaultOn: false },
    { id: 'work', label: '工作相关（同事/公司）', tag: 'work_colleagues', defaultOn: false },
    { id: 'home', label: '自己住的家', tag: 'home_residence', defaultOn: false },
    { id: 'city', label: '城市地图', tag: 'city_map', defaultOn: false },
    { id: 'intimacy', label: '亲密行为设定', tag: 'intimacy_profile', defaultOn: false },
    { id: 'skills', label: '文化水平与技能', tag: 'education_skills', defaultOn: false },
    { id: 'extra', label: '补充（好感度/其它）', tag: 'extra_affection', defaultOn: false }
  ];

  const WORLD_MODULES = [
    { id: 'core', label: '<核心>主卡', tag: '核心', defaultOn: true },
    { id: 'worldview', label: '<世界观>', tag: '世界观', defaultOn: true },
    { id: 'system_space', label: '<系统空间>', tag: '系统空间', defaultOn: false },
    { id: 'attributes', label: '<核心属性/规则>', tag: '核心属性', defaultOn: false },
    { id: 'items_quests', label: '<道具/任务/结算>', tag: '任务与道具系统', defaultOn: false },
    { id: 'difficulty', label: '<难度/情感倾向开关>', tag: '情感与难度开关', defaultOn: false },
    { id: 'key_npcs', label: '<关键NPC>', tag: '关键NPC', defaultOn: false }
  ];


  const MODULE_BOUNDARY_RULES = {
    main: '【职责边界】写角色核心档案、外貌、性格底色、说话方式与成长经历主线；【严禁越界】不要逐一展开家人/朋友/同事详细名单，也不要把住所细节、城市地图、亲密行为或好感阶段全塞进主卡。',
    friends: '【职责边界】仅写朋友、发小、同学与旧识名单、各自性格与相处方式；【严禁越界】严禁写入家人、工作同事或生活路人NPC，不要复述主角成长史。',
    family: '【职责边界】仅写父母、兄妹等家庭成员档案、家庭氛围与相处模式；【严禁越界】严禁写入朋友/同事，不要重复主角外貌或职场设定。',
    life_npcs: '【职责边界】仅写常打交道的生活圈NPC（邻居、房东、常去店老板、物业、快递/健身教练等）；【严禁越界】严禁写入家人、挚友或公司同事。',
    work: '【职责边界】仅写所在公司/单位、岗位职责、职场状态与上司/同事/客户人际；【严禁越界】严禁写入家人或私下朋友，不要重复家庭背景。',
    home: '【职责边界】仅写角色自己住的房子/公寓户型、装修风格、房间布置、生活痕迹与居家习惯；【严禁越界】不要写整座城市地图或人物成长经历。',
    city: '【职责边界】仅写角色所在城市的常去地标、通勤路线、消费场所与生活动线；【严禁越界】不要写家里室内布置或人物生平。',
    intimacy: '【职责边界】仅写恋爱观、亲密接触习惯、身体/心理边界、吃醋/占有欲与亲密互动风格；【严禁越界】不要重复基础档案、家庭或工作介绍。',
    skills: '【职责边界】仅写学历背景、文化水平、专业能力、生活技能、擅长与不擅长的事（含反差短板）；【严禁越界】不要重复性格总结或成长时间线。',
    extra: '【职责边界】仅写攻略难度、分阶段好感变化（陌生/松动/动心/深爱/沦陷）、特殊雷区或其它补充规则；【严禁越界】不要复述主卡已写设定。',
    core: '【职责边界】仅写世界核心规则与总览；【严禁越界】细节留给各子模块。',
    worldview: '【职责边界】仅写时代背景、势力格局与社会常识；【严禁越界】不要重复核心规则。',
    key_npcs: '【职责边界】仅写关键NPC档案与立场；【严禁越界】不要重复世界观总述。'
  };

  // ==================== 默认配置与存储 ====================

  function createDefaultStore() {
    return {
      version: VERSION,
      theme: 'glass-dark',
      glassOpacity: 0.72,
      glassBlur: 18,
      showFab: true,
      showExtMenu: true,
      fabPos: { side: 'right', top: 150 },
      floatingIcon: '✨',
      floatingSize: 44,
      floatingIdleOpacity: 35,
      floatingTuckDepth: 55,
      fontPreset: 'default',
      customFontUrl: '',
      customFontName: '',
      localFontId: '',
      localFontName: '',
      localFontSize: 0,
      syncSharedFont: false,
      syncSharedApis: true,
      syncSharedAppearance: true,
      syncSharedBanned: true,
      syncFabAutoStagger: true,
      fontSize: 13,
      customCss: '',
      customCssSkins: [],
      entryPreviewMode: 'modal',
      rememberLastView: false,
      lastActiveTab: 'generate',
      autoDetectChar: true,
      autoLoadCharOnOpen: true,
      bubbleAutoMountChar: true,
      charAutoBlacklist: [...DEFAULT_CHAR_BLACKLIST],
      apiMode: 'main',
      streamEnabled: true,
      activeCustomApiId: '',
      customApis: [],
      activePromptId: 'default_general',
      prompts: JSON.parse(JSON.stringify(DEFAULT_PROMPTS)),
      activeBubblePromptId: 'bp_natural',
      bubblePrompts: JSON.parse(JSON.stringify(DEFAULT_BUBBLE_PROMPTS)),
      activeBannedSetId: 'ban_anti_ai_alive',
      bannedSets: JSON.parse(JSON.stringify(DEFAULT_BANNED_SETS)),
      activeCustomFormatId: '',
      customFormats: [],
      scenePresets: JSON.parse(JSON.stringify(DEFAULT_SCENE_PRESETS)),
      templates: JSON.parse(JSON.stringify(DEFAULT_TEMPLATES)),
      customTemplates: [],
      customPhrases: JSON.parse(JSON.stringify(DEFAULT_CUSTOM_PHRASES)),
      chatTagBook: {},
      prefs: {
        format: 'yaml',
        customFormatText: '',
        userPronoun: '{{user}}',
        charRefMode: 'single',
        userBoundary: 'no_bond', // no_bond | with_bond | allow_create
        defaultUserGender: '女',
        defaultCharGender: '',
        mustKeepFields: '生日, 小名',
        hideGhostPersonas: true,
        greetingUserPov: '你',
        conquestDifficulty: '',
        xmlTags: { user: '', char: '', worldbook: '' },
        wbLightPref: 'auto', // auto | blue | green
        wbAlwaysKeys: true,
        wbAutoPlacement: true,
        autoRetryCount: 2,
        userTemplateKey: 'user_detailed_yaml',
        charDepth: 'moderate',
        targetTokens: '',
        batchCount: 'auto',
        wbRelation: 'context',
        headcanonMode: 'strict', // strict | light | free
        headingStyle: 'auto',    // auto | minimal | cute | wicked | mimic_ref
        toneTags: [],
        edgeBoost: false,
        bannedWords: DEFAULT_BANNED_SETS[0].words
      }
    };
  }

  function loadStore() {
    const def = createDefaultStore();
    try {
      const raw = WIN.localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, def, parsed);
      merged.prefs = Object.assign({}, def.prefs, parsed.prefs || {});
      if (parsed.prefs && parsed.prefs.bannedWords === undefined) {
        merged.prefs.bannedWords = def.prefs.bannedWords;
      }
      merged.prefs.xmlTags = Object.assign({}, def.prefs.xmlTags, (parsed.prefs && parsed.prefs.xmlTags) || {});
      merged.fabPos = Object.assign({}, def.fabPos, parsed.fabPos || {});
      merged.templates = Object.assign({}, def.templates, parsed.templates || {});
      if (!Array.isArray(merged.prompts) || !merged.prompts.length) {
        merged.prompts = JSON.parse(JSON.stringify(DEFAULT_PROMPTS));
      }
      if (!Array.isArray(merged.bannedSets) || !merged.bannedSets.length) {
        merged.bannedSets = JSON.parse(JSON.stringify(DEFAULT_BANNED_SETS));
        if (merged.prefs.bannedWords !== undefined) {
          merged.bannedSets[0].words = merged.prefs.bannedWords;
        }
      }
      if (!merged.bannedSets.some(b => b.id === merged.activeBannedSetId)) {
        merged.activeBannedSetId = merged.bannedSets[0].id;
      }
      const defBan0 = merged.bannedSets.find(b => b.id === 'ban_default');
      if (defBan0 && defBan0.words === LEGACY_BANNED_DEFAULT_STR) {
        defBan0.words = DEFAULT_BANNED_SETS[0].words;
        defBan0.name = DEFAULT_BANNED_SETS[0].name;
      }
      if (!merged.bannedSets.some(b => b.id === 'ban_anti_ai_alive')) {
        merged.bannedSets.unshift(JSON.parse(JSON.stringify(DEFAULT_BANNED_SETS[0])));
      }
      const actBan = merged.bannedSets.find(b => b.id === merged.activeBannedSetId);
      if (actBan) merged.prefs.bannedWords = actBan.words;
      if (!['strict', 'light', 'free'].includes(merged.prefs.headcanonMode)) merged.prefs.headcanonMode = 'strict';
      if (!['auto', 'minimal', 'cute', 'wicked', 'mimic_ref'].includes(merged.prefs.headingStyle)) merged.prefs.headingStyle = 'auto';
      if (!Array.isArray(merged.prefs.toneTags)) {
        merged.prefs.toneTags = merged.prefs.edgeBoost ? ['wicked'] : [];
      } else {
        const validToneIds = new Set(TONE_TAG_OPTIONS.map(t => t.id));
        merged.prefs.toneTags = Array.from(new Set(merged.prefs.toneTags.filter(id => validToneIds.has(id))));
      }
      merged.prefs.edgeBoost = merged.prefs.toneTags.includes('wicked');
      if (merged.prefs.mustKeepFields === '生日, 外貌, 姓名/昵称') {
        merged.prefs.mustKeepFields = '生日, 小名';
      }
      if (!Array.isArray(merged.customApis)) merged.customApis = [];
      if (!Array.isArray(merged.customTemplates)) merged.customTemplates = [];
      merged.customPhrases = Array.isArray(parsed.customPhrases) ? normalizeCustomPhrases(parsed.customPhrases) : JSON.parse(JSON.stringify(DEFAULT_CUSTOM_PHRASES));
      if (!Array.isArray(merged.customFormats)) merged.customFormats = [];
      if (!Array.isArray(merged.scenePresets) || !merged.scenePresets.length) {
        merged.scenePresets = JSON.parse(JSON.stringify(DEFAULT_SCENE_PRESETS));
      }
      if (!ALL_THEMES.includes(merged.theme)) merged.theme = 'glass-dark';
      merged.floatingIcon = (typeof merged.floatingIcon === 'string' && merged.floatingIcon.trim()) ? merged.floatingIcon.trim().slice(0, 4) : '✨';
      merged.floatingSize = Number.isFinite(Number(merged.floatingSize)) ? Math.max(28, Math.min(64, Number(merged.floatingSize))) : 44;
      merged.floatingIdleOpacity = Number.isFinite(Number(merged.floatingIdleOpacity)) ? Math.max(10, Math.min(85, Number(merged.floatingIdleOpacity))) : 35;
      merged.floatingTuckDepth = Number.isFinite(Number(merged.floatingTuckDepth)) ? Math.max(0, Math.min(80, Number(merged.floatingTuckDepth))) : 55;
      if (!['default', 'serif', 'round', 'mono', 'custom', 'local'].includes(merged.fontPreset)) merged.fontPreset = 'default';
      merged.customFontUrl = typeof merged.customFontUrl === 'string' ? merged.customFontUrl.trim() : '';
      merged.customFontName = typeof merged.customFontName === 'string' ? merged.customFontName.trim() : '';
      merged.localFontId = typeof merged.localFontId === 'string' ? merged.localFontId.trim() : '';
      merged.localFontName = typeof merged.localFontName === 'string' ? merged.localFontName.trim() : '';
      merged.localFontSize = Number.isFinite(Number(merged.localFontSize)) ? Math.max(0, Number(merged.localFontSize)) : 0;
      merged.syncSharedFont = merged.syncSharedFont === true;
      merged.syncSharedApis = merged.syncSharedApis !== false;
      merged.syncSharedAppearance = merged.syncSharedAppearance !== false;
      merged.syncSharedBanned = merged.syncSharedBanned !== false;
      merged.syncFabAutoStagger = merged.syncFabAutoStagger !== false;
      merged.fontSize = Number.isFinite(Number(merged.fontSize)) ? Math.max(12, Math.min(18, Number(merged.fontSize))) : 13;
      merged.customCss = typeof merged.customCss === 'string' ? merged.customCss : '';
      if (!Array.isArray(merged.customCssSkins)) merged.customCssSkins = [];
      merged.entryPreviewMode = merged.entryPreviewMode === 'inline' ? 'inline' : 'modal';
      merged.rememberLastView = Boolean(merged.rememberLastView);
      if (!['generate', 'bubble', 'history', 'personas', 'banned', 'settings'].includes(merged.lastActiveTab)) merged.lastActiveTab = 'generate';
      merged.autoDetectChar = merged.autoDetectChar !== false;
      merged.autoLoadCharOnOpen = parsed.autoLoadCharOnOpen !== undefined ? Boolean(parsed.autoLoadCharOnOpen) : true;
      merged.bubbleAutoMountChar = parsed.bubbleAutoMountChar !== false;
      if (!Array.isArray(merged.bubblePrompts) || !merged.bubblePrompts.length) {
        merged.bubblePrompts = JSON.parse(JSON.stringify(DEFAULT_BUBBLE_PROMPTS));
      } else {
        for (const defBp of DEFAULT_BUBBLE_PROMPTS) {
          if (!merged.bubblePrompts.some(x => x && x.id === defBp.id)) {
            merged.bubblePrompts.push(JSON.parse(JSON.stringify(defBp)));
          }
        }
      }
      if (!merged.bubblePrompts.some(b => b.id === merged.activeBubblePromptId)) {
        merged.activeBubblePromptId = merged.bubblePrompts[0].id;
      }
      if (!Array.isArray(merged.charAutoBlacklist)) merged.charAutoBlacklist = [...DEFAULT_CHAR_BLACKLIST];
      else merged.charAutoBlacklist = Array.from(new Set(merged.charAutoBlacklist.map(s => String(s || '').trim()).filter(Boolean)));
      if (!merged.chatTagBook || typeof merged.chatTagBook !== 'object' || Array.isArray(merged.chatTagBook)) {
        merged.chatTagBook = {};
      }
      if (merged.prefs.batchCount !== 'auto') {
        const bcNum = Number(merged.prefs.batchCount);
        merged.prefs.batchCount = Number.isFinite(bcNum) && bcNum >= 1 ? Math.min(10, Math.round(bcNum)) : 'auto';
      }
      return merged;
    } catch (_) {
      return def;
    }
  }

  function saveStore() {
    try {
      WIN.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {
      showToast('配置保存失败：浏览器存储空间不足', 'error');
    }
  }

  function loadHistory() {
    try {
      const raw = WIN.localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistory() {
    try {
      WIN.localStorage.setItem(HISTORY_KEY, JSON.stringify(historyList));
    } catch (_) {
      try {
        const pinned = historyList.filter(x => x.pinned);
        const unpinned = historyList.filter(x => !x.pinned).slice(0, 10);
        historyList = [...pinned, ...unpinned];
        WIN.localStorage.setItem(HISTORY_KEY, JSON.stringify(historyList));
      } catch (__) {
        if (typeof showToast === 'function') showToast('历史记录保存失败：本地存储空间不足', 'error');
      }
    }
  }

  function addHistoryItem(item) {
    const record = {
      id: 'his_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      createdAt: Date.now(),
      pinned: !!item.pinned,
      title: item.title || '未命名生成',
      targetType: item.targetType || 'user',
      actionMode: item.actionMode || 'complete',
      flavors: item.flavors || [],
      format: item.format || 'yaml',
      content: item.content || '',
      modules: Array.isArray(item.modules) ? item.modules : [],
      batchEntries: Array.isArray(item.batchEntries) ? item.batchEntries : []
    };
    historyList.unshift(record);
    const pinned = historyList.filter(x => x.pinned);
    const unpinned = historyList.filter(x => !x.pinned).slice(0, MAX_HISTORY);
    historyList = [...pinned, ...unpinned].sort((a, b) => (b.pinned - a.pinned) || (b.createdAt - a.createdAt));
    saveHistory();
  }

  let store = loadStore();
  let historyList = loadHistory();
  // ==================== 宁宁全家桶共享中枢（API / 外观 / 禁词 / 悬浮球防重叠） ====================

  function readSharedJson(key) {
    try {
      const raw = WIN.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeSharedJson(key, data) {
    try {
      WIN.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (_) {
      return false;
    }
  }

  function broadcastSuiteSync(section) {
    try {
      WIN.dispatchEvent(new CustomEvent(SHARED_SUITE_EVENT, {
        detail: { source: SUITE_PLUGIN_ID, section, ts: Date.now() }
      }));
    } catch (_) {}
  }

  const DEFAULT_SHARED_UFO = {
    enabled: false,
    hideSingleFabs: true,
    showHeaderUfoBtn: true,
    fabStyle: 'ufo',
    clickMode: 'menu',
    quickTarget: 'nnwb',
    side: 'right',
    top: 220,
    size: 46,
    idleOpacity: 38,
    tuckDepth: 50,
    updatedAt: 0
  };

  function normalizeSuitePluginId(id) {
    if (id === 'nnpreset') return 'nnpr';
    if (id === 'nnpersona') return 'nnps';
    if (id === 'ningchat') return 'nnch';
    if (id === 'ninguser') return 'nnus';
    if (id === 'ningbox') return 'nnbx';
    return ['nnwb', 'nnpr', 'nnps', 'nnch', 'nnus', 'nnbx'].includes(id) ? id : 'nnwb';
  }

  function readSharedUfoConfig() {
    const raw = readSharedJson(SHARED_UFO_KEY);
    if (!raw || typeof raw !== 'object') return Object.assign({}, DEFAULT_SHARED_UFO);
    return {
      enabled: Boolean(raw.enabled),
      hideSingleFabs: raw.hideSingleFabs !== false,
      showHeaderUfoBtn: raw.showHeaderUfoBtn !== false,
      fabStyle: raw.fabStyle === 'strip' ? 'strip' : 'ufo',
      clickMode: ['menu', 'mini', 'quick'].includes(raw.clickMode) ? raw.clickMode : 'menu',
      quickTarget: normalizeSuitePluginId(raw.quickTarget),
      side: raw.side === 'left' ? 'left' : 'right',
      top: Number.isFinite(Number(raw.top)) ? Math.max(40, Math.min((WIN.innerHeight || 720) - 80, Number(raw.top))) : 220,
      size: Number.isFinite(Number(raw.size)) ? Math.max(32, Math.min(64, Number(raw.size))) : 46,
      idleOpacity: Number.isFinite(Number(raw.idleOpacity)) ? Math.max(15, Math.min(90, Number(raw.idleOpacity))) : 38,
      tuckDepth: Number.isFinite(Number(raw.tuckDepth)) ? Math.max(0, Math.min(80, Number(raw.tuckDepth))) : 50,
      updatedAt: Number(raw.updatedAt || 0)
    };
  }

  function writeSharedUfoConfig(patch, broadcast = true) {
    const cleanPatch = Object.assign({}, patch || {});
    if ('quickTarget' in cleanPatch) cleanPatch.quickTarget = normalizeSuitePluginId(cleanPatch.quickTarget);
    if ('clickMode' in cleanPatch && !['menu', 'mini', 'quick'].includes(cleanPatch.clickMode)) cleanPatch.clickMode = 'menu';
    if ('fabStyle' in cleanPatch && !['strip', 'ufo'].includes(cleanPatch.fabStyle)) cleanPatch.fabStyle = 'ufo';
    const next = Object.assign(readSharedUfoConfig(), cleanPatch, { updatedAt: Date.now() });
    writeSharedJson(SHARED_UFO_KEY, next);
    if (broadcast) broadcastSuiteSync('ufo');
    return next;
  }

  // ==================== 🎬 全家桶场景卡协议 (ning_shared_scenes_v1) ====================
  function readSharedScenes() {
    const raw = readSharedJson(SHARED_SCENES_KEY);
    const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.scenes) ? raw.scenes : []);
    return arr.filter(s => s && typeof s === 'object' && s.id && s.name);
  }

  function writeSharedScenes(scenes, broadcast = true) {
    const clean = (Array.isArray(scenes) ? scenes : [])
      .filter(s => s && s.id && s.name)
      .map(s => stripApiKeysDeep(s));
    try {
      WIN.localStorage.setItem(SHARED_SCENES_KEY, JSON.stringify({ version: 1, updatedAt: Date.now(), scenes: clean }));
    } catch (err) {
      const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
      showToast(
        isQuota
          ? '⚠️ 浏览器存储空间已满，场景卡保存失败，请先去「💬 聊天管家」清理旧快照'
          : ('场景卡保存失败：' + (err && err.message ? err.message : err)),
        'error'
      );
      return null;
    }
    if (broadcast) broadcastSuiteSync('scenes');
    return clean;
  }

  async function applySharedSceneCard(scene) {
    if (!scene) return;
    const jobs = [];
    const skipped = [];

    // 世界书侧：优先用 wbSnap，没有再走旧的 wbSceneId
    if (scene.wbSnap) {
      if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.applyChatStateSnapshot === 'function') {
        jobs.push({ label: '世界书', run: () => WIN.__NNWB_BRIDGE__.applyChatStateSnapshot(scene.wbSnap) });
      } else {
        skipped.push('世界书未加载');
      }
    } else if (scene.wbSceneId) {
      if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.applySceneBinding === 'function') {
        jobs.push({
          label: '世界书',
          run: () => WIN.__NNWB_BRIDGE__.applySceneBinding({ wbSceneId: scene.wbSceneId, silentConfirm: true })
        });
      } else {
        skipped.push('世界书未加载');
      }
    }

    // 预设侧：优先用 presetSnap，没有再走旧的 presetName/subPresetId/rotationPoolId
    const prBridge = WIN.__NNPR_BRIDGE__ || WIN.__NNPRESET_BRIDGE__;
    if (scene.presetSnap) {
      if (prBridge && typeof prBridge.applyChatStateSnapshot === 'function') {
        jobs.push({ label: '预设', run: () => prBridge.applyChatStateSnapshot(scene.presetSnap) });
      } else {
        skipped.push('预设助手未加载');
      }
    } else if (scene.presetName || scene.subPresetId || scene.rotationPoolId) {
      if (prBridge && typeof prBridge.applySceneBinding === 'function') {
        jobs.push({
          label: '预设',
          run: () => prBridge.applySceneBinding({
            presetName: scene.presetName || '',
            subPresetId: scene.subPresetId || '',
            rotationPoolId: scene.rotationPoolId || '',
            silentConfirm: true
          })
        });
      } else {
        skipped.push('预设助手未加载');
      }
    }

    let themeApplied = false;
    if (scene.theme && ALL_THEMES.includes(scene.theme)) {
      store.theme = scene.theme;
      saveStore();
      applyThemeVars();
      pushAppearanceToShared(true);
      if (uiState.isOpen) renderModal();
      themeApplied = true;
    }

    const results = await Promise.allSettled(jobs.map(j => Promise.resolve().then(() => j.run())));
    const failedLabels = [];
    let missingPreset = false;
    results.forEach((r, idx) => {
      const ok = r.status === 'fulfilled'
        && r.value !== false
        && !(r.value && typeof r.value === 'object' && r.value.ok === false);
      if (!ok) {
        if (r.status === 'fulfilled' && r.value && typeof r.value === 'object' && r.value.missingPreset) {
          missingPreset = true;
        }
        failedLabels.push(jobs[idx].label);
      }
    });

    if (missingPreset) {
      showToast(`⚠️ 场景卡「${scene.name}」的预设已被删除或改名，其余部分已尽力恢复`, 'warning');
    } else if (failedLabels.length || skipped.length) {
      const issues = [...failedLabels.map(x => `${x}恢复失败`), ...skipped];
      const prefix = (themeApplied || results.length > failedLabels.length) ? '部分已切换' : '未能完整切换';
      showToast(`🎬 场景卡「${scene.name}」${prefix}（${issues.join('；')}）`, 'warning');
    } else {
      showToast(`🎬 已切换场景卡「${scene.name}」`, 'success');
    }
  }

  async function captureCurrentSceneCard(wrap, fab, onSaved) {
    const rawName = (wrap.querySelector('#ning-ufo-sc-name')?.value || '').trim();
    const fallbackTime = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    const name = (rawName || `场景 ${fallbackTime}`).slice(0, 24);
    const icon = (wrap.querySelector('#ning-ufo-sc-icon')?.value || '🎬').trim().slice(0, 4) || '🎬';
    const theme = wrap.querySelector('#ning-ufo-sc-theme')?.value || '';

    let wbSnap = null;
    let presetSnap = null;
    const okParts = [];
    const missParts = [];

    try {
      if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.captureChatStateSnapshot === 'function') {
        wbSnap = await WIN.__NNWB_BRIDGE__.captureChatStateSnapshot();
        if (wbSnap) {
          wbSnap = stripApiKeysDeep(wbSnap);
          okParts.push('世界书');
        } else {
          missParts.push('世界书');
        }
      } else {
        missParts.push('世界书');
      }
    } catch (err) {
      console.warn('[ufo] capture wbSnap failed:', err);
      missParts.push('世界书');
    }

    const prBridge = WIN.__NNPR_BRIDGE__ || WIN.__NNPRESET_BRIDGE__;
    try {
      if (prBridge && typeof prBridge.captureChatStateSnapshot === 'function') {
        presetSnap = await prBridge.captureChatStateSnapshot();
        if (presetSnap) {
          presetSnap = stripApiKeysDeep(presetSnap);
          okParts.push('预设');
        } else {
          missParts.push('预设');
        }
      } else {
        missParts.push('预设');
      }
    } catch (err) {
      console.warn('[ufo] capture presetSnap failed:', err);
      missParts.push('预设');
    }

    if (!wbSnap && !presetSnap && !theme) {
      showToast('未检测到可抓取的世界书或预设（请确认插件已加载）', 'warning');
      return false;
    }

    const cur = readSharedScenes();
    cur.unshift({
      id: 'sc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      icon,
      name,
      wbSceneId: '',
      presetName: (presetSnap && presetSnap.presetName) ? String(presetSnap.presetName) : '',
      subPresetId: '',
      rotationPoolId: '',
      theme,
      wbSnap,
      presetSnap,
      updatedAt: Date.now()
    });
    const saved = writeSharedScenes(cur.slice(0, 24), true);
    if (!saved) return false;

    const tip = missParts.length > 0
      ? `已保存「${icon} ${name}」（已抓：${okParts.join('+') || '主题'}；未抓到：${missParts.join('+')}）`
      : `已一步保存「${icon} ${name}」（${okParts.join(' + ')}）`;
    showToast(tip, missParts.length > 0 ? 'warning' : 'success');
    if (typeof onSaved === 'function') onSaved();
    renderSharedUfoPanel(fab);
    return true;
  }

  async function overwriteSharedSceneCard(sid, fab) {
    const listBefore = readSharedScenes();
    const target = listBefore.find(x => x.id === sid);
    if (!target) {
      showToast('未找到目标场景卡', 'warning');
      return false;
    }
    const confirmed = WIN.confirm(`确定用当前世界书与预设状态覆盖场景卡「${target.name}」吗？（保留原名称与图标）`);
    if (!confirmed) return false;

    let wbSnap = null;
    let presetSnap = null;
    const okParts = [];
    const missParts = [];

    try {
      if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.captureChatStateSnapshot === 'function') {
        wbSnap = await WIN.__NNWB_BRIDGE__.captureChatStateSnapshot();
        if (wbSnap) {
          wbSnap = stripApiKeysDeep(wbSnap);
          okParts.push('世界书');
        } else {
          missParts.push('世界书');
        }
      } else {
        missParts.push('世界书');
      }
    } catch (err) {
      console.warn('[ufo] overwrite wbSnap failed:', err);
      missParts.push('世界书');
    }

    const prBridge = WIN.__NNPR_BRIDGE__ || WIN.__NNPRESET_BRIDGE__;
    try {
      if (prBridge && typeof prBridge.captureChatStateSnapshot === 'function') {
        presetSnap = await prBridge.captureChatStateSnapshot();
        if (presetSnap) {
          presetSnap = stripApiKeysDeep(presetSnap);
          okParts.push('预设');
        } else {
          missParts.push('预设');
        }
      } else {
        missParts.push('预设');
      }
    } catch (err) {
      console.warn('[ufo] overwrite presetSnap failed:', err);
      missParts.push('预设');
    }

    if (!wbSnap && !presetSnap) {
      showToast('未检测到可抓取的世界书或预设（请确认插件已加载）', 'warning');
      return false;
    }

    const list = readSharedScenes();
    const idx = list.findIndex(x => x.id === sid);
    if (idx < 0) {
      showToast('目标场景卡已被删除', 'warning');
      return false;
    }
    list[idx] = {
      ...list[idx],
      wbSnap,
      presetSnap,
      presetName: (presetSnap && presetSnap.presetName) ? String(presetSnap.presetName) : (list[idx].presetName || ''),
      updatedAt: Date.now()
    };
    const saved = writeSharedScenes(list, true);
    if (!saved) return false;

    const tip = missParts.length > 0
      ? `已覆盖更新「${list[idx].icon || '🎬'} ${list[idx].name}」（已抓：${okParts.join('+')}；未抓到：${missParts.join('+')}）`
      : `已覆盖更新「${list[idx].icon || '🎬'} ${list[idx].name}」（${okParts.join(' + ')}）`;
    showToast(tip, missParts.length > 0 ? 'warning' : 'success');
    renderSharedUfoPanel(fab);
    return true;
  }

  function buildSharedScenePreviewHtml(sc) {
    if (!sc || typeof sc !== 'object') return '<div style="opacity:0.7;">（空场景卡）</div>';
    const blocks = [];

    // 1. 预设快照预览（默认折叠）
    if (sc.presetSnap && typeof sc.presetSnap === 'object') {
      const ps = sc.presetSnap;
      const pName = ps.presetName || ps.name || sc.presetName || '当前预设';
      let enabledNames = [];
      if (Array.isArray(ps.enabledNames)) {
        enabledNames = ps.enabledNames.filter(Boolean).map(String);
      } else if (Array.isArray(ps.prompts)) {
        enabledNames = ps.prompts
          .filter(p => p && p.enabled !== false)
          .map(p => String(p.name || p.identifier || '').trim())
          .filter(Boolean);
      } else if (Array.isArray(ps.entries)) {
        enabledNames = ps.entries
          .filter(e => e && e.enabled !== false)
          .map(e => String(e.name || e.comment || e.identifier || '').trim())
          .filter(Boolean);
      } else if (ps.enabledMap && typeof ps.enabledMap === 'object') {
        enabledNames = Object.keys(ps.enabledMap).filter(k => Boolean(ps.enabledMap[k]));
      } else if (ps.toggles && typeof ps.toggles === 'object') {
        enabledNames = Object.keys(ps.toggles).filter(k => Boolean(ps.toggles[k]));
      } else if (ps.promptOrder && Array.isArray(ps.promptOrder)) {
        enabledNames = ps.promptOrder
          .filter(p => p && p.enabled !== false)
          .map(p => String(p.name || p.identifier || '').trim())
          .filter(Boolean);
      }
      const listHtml = enabledNames.length
        ? `<div style="margin-top:4px;padding-left:10px;max-height:110px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;font-size:10.5px;opacity:0.86;">${enabledNames.map(n => `<div>• ${escHtml(n)}</div>`).join('')}</div>`
        : `<div style="margin-top:4px;padding-left:10px;font-size:10.5px;opacity:0.7;">（未记录具体开启条目名）</div>`;
      blocks.push(`
        <details style="margin:2px 0;">
          <summary style="cursor:pointer;user-select:none;font-size:11px;font-weight:600;">🧩 预设：${escHtml(pName)}（开启 ${enabledNames.length} 条）</summary>
          ${listHtml}
        </details>
      `);
    }

    // 2. 世界书快照预览（外层与每本书均默认折叠）
    if (sc.wbSnap && typeof sc.wbSnap === 'object') {
      const ws = sc.wbSnap;
      const books = [];
      const pushBook = (bName, rawEntries) => {
        const name = String(bName || '').trim();
        if (!name) return;
        let items = [];
        if (Array.isArray(rawEntries)) {
          items = rawEntries
            .filter(e => typeof e === 'string' || (e && e.enabled !== false && e.disable !== true))
            .map(e => typeof e === 'string' ? e : String(e.comment || e.name || e.title || (Array.isArray(e.key) ? e.key.join(', ') : '') || e.uid || '').trim())
            .filter(Boolean);
        } else if (rawEntries && typeof rawEntries === 'object') {
          items = Object.keys(rawEntries).filter(k => Boolean(rawEntries[k]));
        }
        books.push({ name, entries: items });
      };

      if (Array.isArray(ws.books)) {
        ws.books.forEach(b => {
          if (typeof b === 'string') {
            const mapped = ws.entriesByBook && ws.entriesByBook[b];
            pushBook(b, mapped || []);
          } else if (b && typeof b === 'object') {
            pushBook(b.name || b.bookName || b.title, b.enabledNames || b.enabledEntries || b.entries || b.toggles || []);
          }
        });
      } else if (ws.books && typeof ws.books === 'object') {
        Object.keys(ws.books).forEach(k => pushBook(k, ws.books[k]));
      } else if (Array.isArray(ws.worldbooks)) {
        ws.worldbooks.forEach(b => {
          if (typeof b === 'string') pushBook(b, (ws.entriesByBook && ws.entriesByBook[b]) || []);
          else if (b && typeof b === 'object') pushBook(b.name || b.bookName || b.title, b.enabledNames || b.enabledEntries || b.entries || []);
        });
      } else if (ws.worldbooks && typeof ws.worldbooks === 'object') {
        Object.keys(ws.worldbooks).forEach(k => pushBook(k, ws.worldbooks[k]));
      } else if (Array.isArray(ws.selectedWorldbooks)) {
        ws.selectedWorldbooks.forEach(b => pushBook(b, (ws.entriesByBook && ws.entriesByBook[b]) || []));
      } else if (ws.entriesByBook && typeof ws.entriesByBook === 'object') {
        Object.keys(ws.entriesByBook).forEach(k => pushBook(k, ws.entriesByBook[k]));
      }

      const booksHtml = books.length
        ? books.map(b => `
          <details style="margin:3px 0 3px 10px;">
            <summary style="cursor:pointer;user-select:none;font-size:10.5px;">📖 ${escHtml(b.name)}（开启 ${b.entries.length} 条）</summary>
            ${b.entries.length
              ? `<div style="margin-top:3px;padding-left:10px;max-height:96px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;font-size:10.5px;opacity:0.84;">${b.entries.map(en => `<div>• ${escHtml(en)}</div>`).join('')}</div>`
              : `<div style="margin-top:3px;padding-left:10px;font-size:10.5px;opacity:0.68;">（整本启用或未记录具体条目名）</div>`}
          </details>
        `).join('')
        : `<div style="margin-top:4px;padding-left:10px;font-size:10.5px;opacity:0.7;">（未记录具体世界书列表）</div>`;

      blocks.push(`
        <details style="margin:2px 0;">
          <summary style="cursor:pointer;user-select:none;font-size:11px;font-weight:600;">📚 世界书：${books.length} 本</summary>
          ${booksHtml}
        </details>
      `);
    }

    // 3. 老式引用卡（无快照）
    if (!blocks.length) {
      const legacyParts = [];
      if (sc.presetName) legacyParts.push(`🧩 预设：${escHtml(sc.presetName)}`);
      if (sc.subPresetId) legacyParts.push(`📌 子方案：${escHtml(sc.subPresetId)}`);
      if (sc.rotationPoolId) legacyParts.push(`🎭 轮换池：${escHtml(sc.rotationPoolId)}`);
      if (sc.wbSceneId) legacyParts.push(`📚 世界书情景：${escHtml(sc.wbSceneId)}`);
      if (sc.theme) legacyParts.push(`🎨 主题：${escHtml(sc.theme)}`);
      blocks.push(
        legacyParts.length
          ? `<div style="font-size:10.5px;line-height:1.5;opacity:0.86;">${legacyParts.join('<br/>')}</div>`
          : `<div style="font-size:10.5px;opacity:0.7;">（未绑定预设或世界书信息）</div>`
      );
    }

    return blocks.join('');
  }

  // ==================== 📦 全家桶一键合体安全大备份 (ning-suite-bundle-v2) ====================
  const SUITE_BUNDLE_KEYS = [
    'nnwb_manager_store_v2',
    'nnpr_manager_store_v1',
    'nnps_studio_store_v1',
    'nnps_bubble_sessions_v1',
    'nnpr_xiantuan_sessions_v1',
    'nnch_manager_store_v1',
    'nnus_manager_store_v1',
    'nnbx_chatbox_store_v1',
    'ning_shared_snippets_v1',
    'ning_shared_appearance_v1',
    'ning_shared_banned_v1',
    'ning_shared_ufo_v1',
    'ning_shared_scenes_v1'
  ];

  const SENSITIVE_KEY_FIELD_RE = /^(api[_-]?key|apikey|secret[_-]?key|access[_-]?token|auth[_-]?token|bearer[_-]?token|openai[_-]?key|claude[_-]?key|gemini[_-]?key)$/i;

  function stripApiKeysDeep(val) {
    if (Array.isArray(val)) return val.map(stripApiKeysDeep);
    if (!val || typeof val !== 'object') return val;
    const out = {};
    for (const k of Object.keys(val)) {
      if (SENSITIVE_KEY_FIELD_RE.test(k)) {
        out[k] = '';
      } else {
        out[k] = stripApiKeysDeep(val[k]);
      }
    }
    return out;
  }

  function buildSuiteBundleV2Json() {
    saveStore();
    saveBubbleSessionsState();
    const keysData = {};
    for (const k of SUITE_BUNDLE_KEYS) {
      try {
        const raw = WIN.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const cleaned = stripApiKeysDeep(parsed);
        if (k === 'nnbx_chatbox_store_v1' && cleaned && typeof cleaned === 'object' && 'messages' in cleaned) {
          delete cleaned.messages;
        }
        keysData[k] = cleaned;
      } catch (_) {}
    }
    const bundle = {
      _app: 'ning-suite-bundle-v2',
      _version: VERSION,
      _exportedAt: new Date().toISOString(),
      _PRIVACY_WARNING: '⚠️ 宁宁全家桶合体配置备份（已强制剔除全部 API Key，但仍含个人设定模板与对话记录，切勿外传公开！）',
      data: keysData
    };
    return JSON.stringify(bundle, null, 2);
  }

  function exportSuiteBundleV2File() {
    const payload = buildSuiteBundleV2Json();
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadBlob(new Blob([payload], { type: 'application/json;charset=utf-8' }), `ning-suite-backup-PRIVATE-${dateStr}.json`);
    showToast('📦 全家桶合体安全备份已导出（已 100% 清空全部 API Key）！', 'success');
  }

  function mergePreserveLocalApiKeys(incomingObj, existingObj) {
    if (!incomingObj || typeof incomingObj !== 'object') return incomingObj;
    const res = JSON.parse(JSON.stringify(incomingObj));
    const restoreArr = (inArr, exArr) => {
      if (!Array.isArray(inArr) || !Array.isArray(exArr)) return inArr;
      return inArr.map(a => {
        if (a && typeof a === 'object' && !a.apiKey) {
          const old = exArr.find(p => p && (p.id === a.id || (p.baseUrl && p.baseUrl === a.baseUrl && p.model === a.model)));
          if (old && old.apiKey) return Object.assign({}, a, { apiKey: old.apiKey });
        }
        return a;
      });
    };
    if (existingObj && typeof existingObj === 'object') {
      if (Array.isArray(res.customApis) && Array.isArray(existingObj.customApis)) {
        res.customApis = restoreArr(res.customApis, existingObj.customApis);
      }
      if (Array.isArray(res.apis) && Array.isArray(existingObj.apis)) {
        res.apis = restoreArr(res.apis, existingObj.apis);
      }
      if (!res.apiKey && existingObj.apiKey) res.apiKey = existingObj.apiKey;
    }
    return res;
  }

  function bundleHasCustomCssOrFontUrl(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (Array.isArray(obj)) return obj.some(bundleHasCustomCssOrFontUrl);
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if ((k === 'customCss' || k === 'customFontUrl') && typeof v === 'string' && v.trim()) return true;
      if ((k === 'customCssSkins' || k === 'customCssSlots') && Array.isArray(v)) {
        if (v.some(s => s && typeof s.css === 'string' && s.css.trim())) return true;
      }
      if (v && typeof v === 'object' && bundleHasCustomCssOrFontUrl(v)) return true;
    }
    return false;
  }

  function syncCurrentBubbleSessionToUi() {
    if (typeof uiState === 'undefined' || !bubbleSessionsState) return;
    const actSess = bubbleSessionsState.sessions.find(s => s.id === bubbleSessionsState.activeId) || bubbleSessionsState.sessions[0];
    if (actSess) {
      uiState.interviewHistory = Array.isArray(actSess.history) ? JSON.parse(JSON.stringify(actSess.history)) : [];
      uiState.chatMemo = actSess.memo || '';
      uiState.bubbleMode = actSess.mode || 'free';
    }
  }

  function applySuiteBundleV2(parsed) {
    const bundleData = parsed && (parsed.data || parsed.keys);
    if (!parsed || parsed._app !== 'ning-suite-bundle-v2' || !bundleData || typeof bundleData !== 'object') {
      throw new Error('无效的全家桶合体备份格式');
    }
    const hasCustomCss = bundleHasCustomCssOrFontUrl(bundleData);
    if (!WIN.confirm('确定导入「宁宁全家桶 6 件套合体备份」吗？\n将同步恢复世界书、预设助手、人设工坊、聊天管家、自设管家、摸鱼小窗（不含摸鱼消息）与常用语的配置，并自动保留你本地已有的 API Key 与摸鱼消息不被覆盖。')) {
      return false;
    }
    if (hasCustomCss && !WIN.confirm('检测到合体备份中包含自定义 CSS、皮肤样式或外部字体链接，请确认来源可信后再继续导入？')) {
      return false;
    }
    let restoredCount = 0;
    for (const k of SUITE_BUNDLE_KEYS) {
      if (!(k in bundleData) || !bundleData[k] || typeof bundleData[k] !== 'object') continue;
      let existing = null;
      try {
        const curRaw = WIN.localStorage.getItem(k);
        if (curRaw) existing = JSON.parse(curRaw);
      } catch (_) {}
      const sanitizedIncoming = stripApiKeysDeep(bundleData[k]);
      if (k === 'nnbx_chatbox_store_v1' && sanitizedIncoming && typeof sanitizedIncoming === 'object') {
        delete sanitizedIncoming.messages;
      }
      const merged = mergePreserveLocalApiKeys(sanitizedIncoming, existing);
      if (k === 'nnbx_chatbox_store_v1' && existing && typeof existing === 'object' && 'messages' in existing) {
        merged.messages = existing.messages;
      }
      try {
        WIN.localStorage.setItem(k, JSON.stringify(merged));
        restoredCount++;
      } catch (_) {}
    }
    store = loadStore();
    bubbleSessionsState = loadBubbleSessionsState();
    syncCurrentBubbleSessionToUi();
    applyThemeVars();
    applyCustomFontAndCss();
    syncFabVisibility();
    syncSharedUfoWidget();
    syncExtMenuEntry();
    broadcastSuiteSync('all');
    showToast(`📦 全家桶合体备份导入成功（已恢复 ${restoredCount} 项配置，本地 API Key 已保留）！`, 'success');
    if (uiState.isOpen) renderModal();
    return true;
  }

  function generateUniqueApiId() {
    return 'api_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  }

  function getUrlOriginSafe(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    try {
      const normalized = /^https?:\/\//i.test(s) ? s : ('https://' + s);
      return new URL(normalized).origin.toLowerCase();
    } catch (_) {
      return s.toLowerCase().replace(/\/+$/, '').split('/')[0] || '';
    }
  }

  function dedupeApiIds(list) {
    const seen = new Set();
    let fixed = false;
    const out = (Array.isArray(list) ? list : []).filter(a => a && typeof a === 'object').map(a => {
      const copy = Object.assign({}, a);
      let id = String(copy.id || '').trim();
      if (!id || seen.has(id)) {
        do {
          id = generateUniqueApiId();
        } while (seen.has(id));
        copy.id = id;
        fixed = true;
      }
      seen.add(id);
      return copy;
    });
    return { list: out, fixed };
  }

  function mergeApiLists(localList, sharedList) {
    const map = new Map();
    const put = (item) => {
      if (!item || !item.baseUrl || !item.model) return;
      const key = item.id || `${item.baseUrl}||${item.model}`;
      const existing = map.get(key);
      if (!existing || (Number(item.updatedAt || 0) >= Number(existing.updatedAt || 0))) {
        map.set(key, Object.assign({ updatedAt: Date.now() }, item));
      }
    };
    const sDedup = dedupeApiIds(sharedList).list;
    const lDedup = dedupeApiIds(localList).list;
    sDedup.forEach(put);
    lDedup.forEach(put);
    return dedupeApiIds(Array.from(map.values())).list;
  }

  function pushApisToShared(broadcast = true, deletedId = '') {
    if (!store.syncSharedApis) return;
    const prev = readSharedJson(SHARED_APIS_KEY) || {};
    const deletedIds = Object.assign({}, prev.deletedIds || {});
    if (deletedId) deletedIds[deletedId] = Date.now();
    // 清理 30 天前的旧墓碑
    const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
    Object.keys(deletedIds).forEach(k => { if (Number(deletedIds[k] || 0) < cutoff) delete deletedIds[k]; });
    const payload = {
      version: 1,
      source: SUITE_PLUGIN_ID,
      updatedAt: Date.now(),
      activeCustomApiId: store.activeCustomApiId || '',
      deletedIds,
      apis: (store.customApis || []).map(a => Object.assign({}, a, { updatedAt: a.updatedAt || Date.now() }))
    };
    writeSharedJson(SHARED_APIS_KEY, payload);
    if (broadcast) broadcastSuiteSync('apis');
  }

  function pullApisFromShared(mergeLocal = false) {
    if (!store.syncSharedApis) return false;
    const shared = readSharedJson(SHARED_APIS_KEY);
    if (!shared || !Array.isArray(shared.apis)) {
      if (mergeLocal && store.customApis && store.customApis.length) pushApisToShared(false);
      return false;
    }
    const deletedIds = (shared.deletedIds && typeof shared.deletedIds === 'object') ? shared.deletedIds : {};
    if (mergeLocal) {
      const aliveLocal = (store.customApis || []).filter(a => {
        const delAt = Number(deletedIds[a.id] || 0);
        return !delAt || Number(a.updatedAt || 0) > delAt;
      });
      const merged = mergeApiLists(aliveLocal, shared.apis);
      const changed = JSON.stringify(merged) !== JSON.stringify(store.customApis);
      store.customApis = merged;
      if (!store.activeCustomApiId && shared.activeCustomApiId && merged.some(a => a.id === shared.activeCustomApiId)) {
        store.activeCustomApiId = shared.activeCustomApiId;
      }
      if (merged.length > shared.apis.length) pushApisToShared(false);
      if (changed) saveStore();
      return changed;
    } else {
      const _d = dedupeApiIds(shared.apis);
      store.customApis = _d.list;
      if (_d.fixed) pushApisToShared(false);
      if (shared.activeCustomApiId && store.customApis.some(a => a.id === shared.activeCustomApiId)) {
        store.activeCustomApiId = shared.activeCustomApiId;
      } else if (store.activeCustomApiId && !store.customApis.some(a => a.id === store.activeCustomApiId)) {
        store.activeCustomApiId = store.customApis[0]?.id || '';
      }
      saveStore();
      return true;
    }
  }

  function pushAppearanceToShared(broadcast = true) {
    if (!store.syncSharedAppearance) return;
    const payload = {
      version: 1,
      source: SUITE_PLUGIN_ID,
      updatedAt: Date.now(),
      theme: store.theme,
      glassOpacity: store.glassOpacity,
      glassBlur: store.glassBlur,
      fontSize: store.fontSize,
      customCss: store.customCss || '',
      customCssSkins: Array.isArray(store.customCssSkins) ? store.customCssSkins : []
    };
    writeSharedJson(SHARED_APPEARANCE_KEY, payload);
    if (broadcast) broadcastSuiteSync('appearance');
  }

  function pullAppearanceFromShared(initial = false) {
    if (!store.syncSharedAppearance) return false;
    const shared = readSharedJson(SHARED_APPEARANCE_KEY);
    if (!shared || typeof shared !== 'object') {
      if (initial) pushAppearanceToShared(false);
      return false;
    }
    if (ALL_THEMES.includes(shared.theme)) store.theme = shared.theme;
    if (Number.isFinite(Number(shared.glassOpacity))) {
      const rawOp = Number(shared.glassOpacity);
      const decOp = rawOp > 1 ? rawOp / 100 : rawOp;
      store.glassOpacity = Math.max(0.15, Math.min(0.90, +decOp.toFixed(2)));
    }
    if (Number.isFinite(Number(shared.glassBlur))) store.glassBlur = Math.max(4, Math.min(36, Number(shared.glassBlur)));
    if (Number.isFinite(Number(shared.fontSize))) store.fontSize = Math.max(12, Math.min(18, Number(shared.fontSize)));
    if (typeof shared.customCss === 'string' && (!initial || shared.customCss.trim())) {
      store.customCss = shared.customCss;
    }
    if (Array.isArray(shared.customCssSkins)) {
      if (initial && Array.isArray(store.customCssSkins) && store.customCssSkins.length) {
        const skinMap = new Map();
        shared.customCssSkins.forEach(s => { if (s && s.name) skinMap.set(s.name, s); });
        store.customCssSkins.forEach(s => { if (s && s.name && !skinMap.has(s.name)) skinMap.set(s.name, s); });
        store.customCssSkins = Array.from(skinMap.values());
      } else {
        store.customCssSkins = shared.customCssSkins;
      }
    }
    saveStore();
    return true;
  }

  function pushBannedToShared(broadcast = true) {
    if (!store.syncSharedBanned) return;
    const payload = {
      version: 1,
      source: SUITE_PLUGIN_ID,
      updatedAt: Date.now(),
      activeBannedSetId: store.activeBannedSetId || 'ban_anti_ai_alive',
      bannedSets: Array.isArray(store.bannedSets) ? store.bannedSets : []
    };
    writeSharedJson(SHARED_BANNED_KEY, payload);
    if (broadcast) broadcastSuiteSync('banned');
  }

  function pullBannedFromShared(initial = false) {
    if (!store.syncSharedBanned) return false;
    const shared = readSharedJson(SHARED_BANNED_KEY);
    if (!shared || !Array.isArray(shared.bannedSets) || !shared.bannedSets.length) {
      if (initial) pushBannedToShared(false);
      return false;
    }
    const map = new Map();
    shared.bannedSets.forEach(b => { if (b && b.id) map.set(b.id, Object.assign({}, b)); });
    if (initial && Array.isArray(store.bannedSets)) {
      store.bannedSets.forEach(b => { if (b && b.id && !map.has(b.id)) map.set(b.id, Object.assign({}, b)); });
    }
    if (!map.has('ban_anti_ai_alive')) {
      const defAlive = DEFAULT_BANNED_SETS.find(b => b.id === 'ban_anti_ai_alive');
      if (defAlive) map.set(defAlive.id, JSON.parse(JSON.stringify(defAlive)));
    }
    store.bannedSets = Array.from(map.values());
    if (shared.activeBannedSetId && store.bannedSets.some(b => b.id === shared.activeBannedSetId)) {
      store.activeBannedSetId = shared.activeBannedSetId;
    }
    const act = store.bannedSets.find(b => b.id === store.activeBannedSetId) || store.bannedSets[0];
    if (act) store.prefs.bannedWords = act.words;
    saveStore();
    return true;
  }

  function readFabSlots() {
    const slots = readSharedJson(SHARED_FAB_SLOTS_KEY);
    if (!slots || typeof slots !== 'object') return {};
    const now = Date.now();
    const cleaned = {};
    Object.keys(slots).forEach(pid => {
      const s = slots[pid];
      if (s && typeof s === 'object' && (now - Number(s.updatedAt || 0) < 24 * 3600 * 1000)) {
        cleaned[pid] = s;
      }
    });
    return cleaned;
  }

  function resolveStaggeredFabTop(side, desiredTop, size) {
    const vh = WIN.innerHeight || 700;
    const minTop = 12;
    const maxTop = Math.max(40, vh - size - 12);
    let top = Math.min(Math.max(minTop, desiredTop), maxTop);
    if (!store.syncFabAutoStagger) return top;
    const slots = readFabSlots();
    const others = Object.keys(slots)
      .filter(pid => pid !== SUITE_PLUGIN_ID && slots[pid].side === side)
      .map(pid => slots[pid]);
    if (!others.length) return top;
    const minGap = Math.max(56, size + 12);
    const hasConflict = (y) => others.some(o => Math.abs(y - Number(o.top || 0)) < minGap);
    if (!hasConflict(top)) return top;
    for (let step = 1; step <= 12; step++) {
      const down = top + step * minGap;
      if (down <= maxTop && !hasConflict(down)) return Math.round(down);
      const up = top - step * minGap;
      if (up >= minTop && !hasConflict(up)) return Math.round(up);
    }
    return top;
  }

  function registerFabSlot(side, top, size) {
    const slots = readFabSlots();
    const prev = slots[SUITE_PLUGIN_ID];
    const nextTop = Math.round(top);
    const nextSize = Math.round(size);
    if (prev && prev.side === side && prev.top === nextTop && prev.size === nextSize) return;
    slots[SUITE_PLUGIN_ID] = { side, top: nextTop, size: nextSize, updatedAt: Date.now() };
    writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
    broadcastSuiteSync('fab');
  }

  function unregisterFabSlot() {
    const slots = readFabSlots();
    if (slots[SUITE_PLUGIN_ID]) {
      delete slots[SUITE_PLUGIN_ID];
      writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
    }
  }

  // 启动时与全家桶共享中枢进行无损初次合并同步
  pullApisFromShared(true);
  pullAppearanceFromShared(true);
  pullBannedFromShared(true);

  // ==================== 🫧 灵感泡泡多会话持久化 ====================

  function createEmptyBubbleSession(title = '新对话') {
    return {
      id: 'bs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title,
      mode: 'free',
      updatedAt: Date.now(),
      history: [],
      memo: ''
    };
  }

  function loadBubbleSessionsState() {
    try {
      const raw = WIN.localStorage.getItem(BUBBLE_SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.sessions) && parsed.sessions.length) {
          const actId = parsed.sessions.some(s => s.id === parsed.activeId) ? parsed.activeId : parsed.sessions[0].id;
          return { activeId: actId, sessions: parsed.sessions };
        }
      }
    } catch (_) {}
    const first = createEmptyBubbleSession('默认对话');
    return { activeId: first.id, sessions: [first] };
  }

  let bubbleSessionsState = loadBubbleSessionsState();

  function saveBubbleSessionsState() {
    try {
      const cur = bubbleSessionsState.sessions.find(s => s.id === bubbleSessionsState.activeId);
      if (cur && typeof uiState !== 'undefined') {
        cur.history = Array.isArray(uiState.interviewHistory) ? uiState.interviewHistory : [];
        cur.memo = typeof uiState.chatMemo === 'string' ? uiState.chatMemo : '';
        cur.mode = uiState.bubbleMode || 'free';
        cur.updatedAt = Date.now();
        if ((!cur.title || cur.title === '新对话' || cur.title === '默认对话') && cur.history.length) {
          const firstUser = cur.history.find(m => m && m.role === 'user' && m.text && m.text.trim());
          if (firstUser) {
            const cleanTitle = firstUser.text.trim().replace(/\s+/g, ' ').slice(0, 14);
            if (cleanTitle) cur.title = cleanTitle + (firstUser.text.trim().length > 14 ? '…' : '');
          }
        }
      }
      bubbleSessionsState.sessions = bubbleSessionsState.sessions
        .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
        .slice(0, 20);
      WIN.localStorage.setItem(BUBBLE_SESSIONS_KEY, JSON.stringify(bubbleSessionsState));
    } catch (_) {
      try {
        bubbleSessionsState.sessions = bubbleSessionsState.sessions.slice(0, 6);
        WIN.localStorage.setItem(BUBBLE_SESSIONS_KEY, JSON.stringify(bubbleSessionsState));
      } catch (__) {
        if (typeof showToast === 'function') showToast('浏览器存储空间已满，泡泡会话自动保存失败，建议清理历史记录', 'error');
      }
    }
  }

  function switchBubbleSession(sessionId) {
    saveBubbleSessionsState();
    const target = bubbleSessionsState.sessions.find(s => s.id === sessionId);
    if (!target) return;
    bubbleSessionsState.activeId = target.id;
    uiState.interviewHistory = Array.isArray(target.history) ? JSON.parse(JSON.stringify(target.history)) : [];
    uiState.chatMemo = target.memo || '';
    uiState.bubbleMode = target.mode || 'free';
    uiState.editingMsgIdx = -1;
    uiState.interviewReplyText = '';
    saveBubbleSessionsState();
    renderModal();
  }

  function createNewBubbleSessionAndSwitch() {
    saveBubbleSessionsState();
    const fresh = createEmptyBubbleSession('新对话');
    bubbleSessionsState.sessions.unshift(fresh);
    bubbleSessionsState.activeId = fresh.id;
    uiState.interviewHistory = [];
    uiState.chatMemo = '';
    uiState.editingMsgIdx = -1;
    uiState.interviewReplyText = '';
    saveBubbleSessionsState();
    showToast('已新建灵感泡泡对话～', 'success');
    renderModal();
  }

  function renameActiveBubbleSession() {
    const cur = bubbleSessionsState.sessions.find(s => s.id === bubbleSessionsState.activeId);
    if (!cur) return;
    const next = WIN.prompt('请输入新的对话名称：', cur.title || '');
    if (next === null) return;
    const trimmed = next.trim().slice(0, 24);
    if (!trimmed) return;
    cur.title = trimmed;
    saveBubbleSessionsState();
    renderModal();
  }

  function deleteActiveBubbleSession() {
    if (bubbleSessionsState.sessions.length <= 1) {
      uiState.interviewHistory = [];
      uiState.chatMemo = '';
      uiState.interviewReplyText = '';
      uiState.editingMsgIdx = -1;
      const cur = bubbleSessionsState.sessions[0];
      if (cur) { cur.title = '默认对话'; cur.history = []; cur.memo = ''; }
      saveBubbleSessionsState();
      showToast('已清空当前对话');
      renderModal();
      return;
    }
    bubbleSessionsState.sessions = bubbleSessionsState.sessions.filter(s => s.id !== bubbleSessionsState.activeId);
    const next = bubbleSessionsState.sessions[0];
    bubbleSessionsState.activeId = next.id;
    uiState.interviewHistory = Array.isArray(next.history) ? JSON.parse(JSON.stringify(next.history)) : [];
    uiState.chatMemo = next.memo || '';
    uiState.bubbleMode = next.mode || 'free';
    uiState.editingMsgIdx = -1;
    saveBubbleSessionsState();
    showToast('已删除该对话并切换至上一条');
    renderModal();
  }


  // ==================== 工具函数 ====================

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function estimateTokens(text) {
    if (!text) return 0;
    const s = String(text);
    const cjk = (s.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
    const other = s.length - cjk;
    return Math.ceil(cjk * 1.45 + other * 0.35);
  }

  function parseBannedWords(raw) {
    const src = String(raw || '').trim();
    if (!src) return [];
    const tokens = [];
    const lines = src.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    for (const line of lines) {
      if (/^(?:【核心原则|正常保留|允许正常|改法|要求)/.test(line)) continue;
      if (line.includes('破折号')) tokens.push('破折号');
      if (/不是.*是/.test(line)) tokens.push('不是……是句式');
      // 剔除【小节标题】与“改用……/保留……/如……”建议尾巴，避免把正常词当禁词
      const cleanedLine = line
        .replace(/【[^】]*】/g, '')
        .replace(/(?:改用|改回|保留|正常保留|不要把|仅限制)[^；;。\n]*/g, '');
      const colonIdx = Math.max(cleanedLine.indexOf('：'), cleanedLine.indexOf(':'));
      const part = colonIdx >= 0 ? cleanedLine.slice(colonIdx + 1) : cleanedLine;
      const pieces = part
        .replace(/[“”"'《》【】（）()]/g, '、')
        .split(/[,，、;；。!！/]+/)
        .map(s => s.replace(/^[-*•\s]+/, '').trim())
        .filter(Boolean);
      for (const p of pieces) {
        if (p.length >= 2 && p.length <= 10
          && !/^(禁止|严禁|不要|改用|改回|保持|保留|避免|人物|无叙事|精确|高频|空洞|书面|机械|言行|无因果|格式化|宝宝化|刻意|排除|标点|逗号|句号|顿号|感叹号|省略号|五官|发色|瞳色|身形|衣着|外貌|推过来|递过去|放到桌上)/.test(p)
          && !/[→{}]/.test(p)) {
          tokens.push(p);
        }
      }
    }
    return Array.from(new Set(tokens));
  }

  function findHitBannedWords(text, bannedRaw) {
    const words = parseBannedWords(bannedRaw);
    if (!words.length || !text) return [];
    const str = String(text);
    const lower = str.toLowerCase();
    const hits = [];
    for (const w of words) {
      if (w.includes('破折号')) {
        if (/——|—/.test(str)) hits.push('破折号');
      } else if (/不是.*是/.test(w)) {
        if (/不是[^。！？\n]{1,18}[，,、]?\s*而是|不是[^。！？\n]{1,18}[，,、]\s*是/.test(str)) hits.push('不是……是句式');
      } else if (lower.includes(w.toLowerCase())) {
        hits.push(w);
      }
    }
    return Array.from(new Set(hits));
  }


  // ==================== 🩺 零 Token 本地即时八股味体检 ====================

  const BAGU_SCAN_RULES = [
    {
      cat: '1. 伪精确数字、时间流水账与半切分',
      patterns: [
        { label: '半个/半张/半边/半截/半句/半口气', re: /半[个张边截句口]/g },
        { label: '无意义精确计数（两步/三寸/两秒/两本书等）', re: /(?:两步|三步|三寸|十米|一臂|两秒|三秒|两本书|三张纸|两摞|数了两下|三根头发|两枚硬币|两个杯子|敲了两下门|看了三次手机)/g },
        { label: '时间数字直给（X天后/X分钟后/X个月来）', re: /[一二两三四五六七八九十\d]+(?:秒|分钟|小时|天|周|个月|年)(?:后|之后|前|之前|来|过后)/g }
      ]
    },
    {
      cat: '2. 坐标测量与短位移几何拆解',
      patterns: [
        { label: '精确坐标测量词', re: /(?:交界处|边缘处|正中央|三分之一处|偏左|偏右|靠里|靠外|内侧|外侧|上沿|下沿)/g },
        { label: '短位移几何拆解', re: /(?:越过拼合处|推过中线|从左侧滑过|从右侧滑过|越过空隙|沿着缝隙)/g }
      ]
    },
    {
      cat: '3. 书面动词、X了X轻动词与高频水词',
      patterns: [
        { label: '书面翻译腔动词', re: /(?:迈步|迈开步伐|行进|踱步|前行|启程|疾行|挪步)/g },
        { label: '“X了X”轻动词', re: /([偏抬挑顿笑看想靠指抿眨皱扯勾])了\1/g },
        { label: '“往……上一X”框架', re: /往[^，。！？\n]{1,6}上一[靠躺坐摔倒]/g },
        { label: '无叙事功能高频水词', re: /(?:掌心|石子|少许|微不可察|极细微|几乎看不出一丝|稍纵即逝|掠过一丝|泛起涟漪|漾开|漫上|浮起|无人察觉)/g }
      ]
    },
    {
      cat: '4. 表情与身体流水线套话',
      patterns: [
        { label: '机械表情/身体套话', re: /(?:勾起一抹弧度|笑意不达眼底|笑意浮现在唇角|漫上眉梢|眼底暗光流转|喉结滚动|青筋暴起|下颌线绷紧|指节泛白|揉进骨血|手抖到拿不住|眼前发黑)/g }
      ]
    },
    {
      cat: '5. 空洞副词与无因果背景音',
      patterns: [
        { label: '水字数副词/句式', re: /(?:微微|轻轻|缓缓|淡淡|薄薄|不动声色|若无其事|难以捉摸|比平时柔和)/g },
        { label: '无因果背景音填充', re: /(?:刮蹭声|摩擦声|碰撞声|在空气中散开|在空气中回荡|笔帽扣上|书页翻动)/g }
      ]
    },
    {
      cat: '6. 旁白越位、过往对比与脑内判决书',
      patterns: [
        { label: '“不是……而是/是”句式', re: /不是[^。！？\n]{1,18}[，,、]?\s*而是|不是[^。！？\n]{1,18}[，,、]\s*是/g },
        { label: '言行反差/情绪直给/过往对比', re: /(?:嘴上.{0,8}身体却|说着.{0,8}手却|话虽这么说.{0,6}身体|本以为.{0,12}却没想到|与其说.{0,12}不如说|那一刻.{0,4}终于明白|说不清的情绪|五味杂陈|这[几多一二三四五六七八九十\d]+年来.{0,6}从不|活了这么多年第一次|从来没人让我|以前我觉得.{0,14}现在我才明白)/g },
        { label: '脑内判决书词', re: /(?:论证|裁决|定论|权衡|审判|逻辑推演|宣判结果)/g }
      ]
    },
    {
      cat: '7. 防宝宝化、刻意邀功与标点堆砌',
      patterns: [
        { label: '宝宝化/幼化词', re: /(?:小肉丸|小爪子|软乎乎|小肚子|圆滚滚|粉嘟嘟|炸毛的猫|受惊的兔子|鼓腮帮|嘟嘴|哼唧|奶声奶气|软糯糯|想揉|想捏|想揣兜里|娇憨|惹人怜|招人疼)/g },
        { label: '刻意邀功/排除式描述', re: /(?:记得你忌口|知道你怕冷|你还没开口就已经|我比你更清楚|我一直记得|没有放香菜|没加珍珠)/g }
      ]
    }
  ];

  function scanBaguCliches(text, extraBannedRaw = '') {
    const str = String(text || '');
    if (!str.trim()) return { totalHits: 0, groups: [], summaryText: '' };
    const groups = [];
    let totalHits = 0;

    for (const rule of BAGU_SCAN_RULES) {
      const items = [];
      for (const p of rule.patterns) {
        const matches = Array.from(str.matchAll(p.re));
        if (!matches.length) continue;
        const uniqTerms = Array.from(new Set(matches.map(m => m[0]))).slice(0, 8);
        items.push({ label: p.label, count: matches.length, samples: uniqTerms });
        totalHits += matches.length;
      }
      if (items.length) groups.push({ cat: rule.cat, items });
    }

    // 标点堆砌检查
    const punctItems = [];
    const dashCount = (str.match(/——/g) || []).length;
    if (dashCount >= 2) { punctItems.push({ label: '破折号（——）偏多', count: dashCount, samples: [`共 ${dashCount} 处 ——`] }); totalHits += dashCount; }
    const ellipCount = (str.match(/……|\.{3,}/g) || []).length;
    if (ellipCount >= 4) { punctItems.push({ label: '省略号（……）偏多', count: ellipCount, samples: [`共 ${ellipCount} 处 ……`] }); totalHits += ellipCount; }
    const exclCount = (str.match(/[！!]/g) || []).length;
    if (exclCount >= 6) { punctItems.push({ label: '感叹号（！）偏多', count: exclCount, samples: [`共 ${exclCount} 处 ！`] }); totalHits += exclCount; }
    if (punctItems.length) {
      const g7 = groups.find(g => g.cat.startsWith('7.'));
      if (g7) g7.items.push(...punctItems);
      else groups.push({ cat: '7. 防宝宝化、刻意邀功与标点堆砌', items: punctItems });
    }

    // 合并自定义负面禁词库命中的补充项
    const extraHits = findHitBannedWords(str, extraBannedRaw || store.prefs.bannedWords || '');
    const alreadySeen = new Set(groups.flatMap(g => g.items.flatMap(it => it.samples)));
    const extraOnly = extraHits.filter(w => !alreadySeen.has(w) && w !== '破折号' && w !== '不是……是句式');
    if (extraOnly.length) {
      groups.push({
        cat: '8. 当前负面禁词库额外命中',
        items: [{ label: '自定义禁词命中', count: extraOnly.length, samples: extraOnly.slice(0, 12) }]
      });
      totalHits += extraOnly.length;
    }

    const summaryText = groups.map(g =>
      `【${g.cat}】\n` + g.items.map(it => `- ${it.label}（${it.count}处）：${it.samples.join('、')}`).join('\n')
    ).join('\n\n');

    return { totalHits, groups, summaryText };
  }

  function openBaguReportModal(text, onTargetedClean) {
    const report = scanBaguCliches(text, store.prefs.bannedWords || '');
    const levelBadge = report.totalHits === 0
      ? '<span class="nnps-badge" style="background:rgba(46,204,113,0.18);color:var(--nnps-ok);">🌿 0 命中 · 活人感很干净</span>'
      : report.totalHits <= 5
        ? `<span class="nnps-badge" style="background:rgba(241,196,15,0.2);color:var(--nnps-warn);">⚠️ 轻度八股味 · 共 ${report.totalHits} 处</span>`
        : `<span class="nnps-badge" style="background:rgba(255,107,129,0.2);color:var(--nnps-danger);">🚨 八股味偏重 · 共 ${report.totalHits} 处</span>`;

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(620px,95vw);max-height:84dvh;display:flex;flex-direction:column;gap:10px;">
        <div class="nnps-row" style="justify-content:space-between;align-items:center;">
          <div class="nnps-row" style="gap:8px;align-items:center;">
            <b style="font-size:14.5px;">🩺 本地即时八股味体检报告（0 Token）</b>
            ${levelBadge}
          </div>
          <button type="button" class="nnps-btn sm" id="nnps-bagu-close">✕</button>
        </div>
        <div style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px;padding-right:2px;">
          ${report.groups.length ? report.groups.map(g => `
            <div style="padding:9px 11px;border-radius:11px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:5px;">
              <b style="font-size:12.5px;color:var(--nnps-accent);">${escHtml(g.cat)}</b>
              ${g.items.map(it => `
                <div style="font-size:12px;line-height:1.5;">
                  <span>• <b>${escHtml(it.label)}</b>（${it.count} 处）：</span>
                  <span style="color:var(--nnps-danger);">${escHtml(it.samples.join('、'))}</span>
                </div>
              `).join('')}
            </div>
          `).join('') : `
            <div style="padding:20px;text-align:center;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);">
              <div style="font-size:24px;margin-bottom:6px;">🌿</div>
              <div style="font-weight:700;">未检出常见 AI 八股词、伪精确数字或标点堆砌！</div>
              <div class="nnps-muted" style="margin-top:4px;">这段文本非常自然有活人感，可以直接使用或写入酒馆～</div>
            </div>
          `}
        </div>
        <div class="nnps-row" style="justify-content:space-between;gap:8px;">
          <button type="button" class="nnps-btn sm" id="nnps-bagu-copy" ${report.totalHits ? '' : 'disabled'}>📋 复制体检报告</button>
          <div class="nnps-row" style="gap:6px;">
            ${report.totalHits && typeof onTargetedClean === 'function' ? `
              <button type="button" class="nnps-btn sm primary" id="nnps-bagu-clean">🧼 按体检报告精准洗稿</button>
            ` : ''}
            <button type="button" class="nnps-btn sm" id="nnps-bagu-ok">关闭</button>
          </div>
        </div>
      </div>
    `;
    const close = () => mask.remove();
    mask.querySelector('#nnps-bagu-close').onclick = close;
    mask.querySelector('#nnps-bagu-ok').onclick = close;
    mask.onclick = (e) => { if (e.target === mask) close(); };
    const cpBtn = mask.querySelector('#nnps-bagu-copy');
    if (cpBtn) cpBtn.onclick = async () => {
      const ok = await copyText(report.summaryText);
      showToast(ok ? '已复制八股体检报告' : '复制失败', ok ? 'success' : 'error');
    };
    const clBtn = mask.querySelector('#nnps-bagu-clean');
    if (clBtn) clBtn.onclick = () => {
      close();
      onTargetedClean(report);
    };
    (overlayEl || DOC.body).appendChild(mask);
  }

  function formatTime(ts) {
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function copyText(text) {
    try {
      if (WIN.navigator && WIN.navigator.clipboard && WIN.navigator.clipboard.writeText) {
        await WIN.navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = DOC.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      DOC.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = DOC.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function downloadBlob(blob, filename) {
    try {
      const url = WIN.URL.createObjectURL(blob);
      const a = DOC.createElement('a');
      a.href = url;
      a.download = filename;
      DOC.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        WIN.URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (_) {
      return false;
    }
  }

  function sanitizeXmlTag(raw) {
    return String(raw || '').trim().replace(/^[<\/\s]+|[>\s]+$/g, '').replace(/[<>]/g, '');
  }

  function isDynamicXmlTagTemplate(tagStr) {
    return /xx|XX|[（(].+[）)]/.test(String(tagStr || ''));
  }

  function normalizeWbPosition(rawPos, rawRole, isUserRelated) {
    const p = String(rawPos || '').toLowerCase().trim();
    const r = String(rawRole || '').toLowerCase().trim();
    let role = (r === 'user' || r === 'assistant' || r === 'system') ? r : (isUserRelated ? 'user' : 'system');
    let position = 'before_character_definition';
    if (p === 'at_depth' || p === 'depth' || p.startsWith('@d') || role === 'user' || role === 'assistant') {
      position = 'at_depth';
    } else if (p === 'after_char' || p === 'after_character_definition') {
      position = 'after_character_definition';
    } else if (p === 'before_char' || p === 'before_character_definition') {
      position = 'before_character_definition';
    } else if (isUserRelated) {
      position = 'at_depth';
      role = 'user';
    }
    return { position, role };
  }

  function wbPosToUiVal(position, role) {
    if (position === 'after_character_definition' || position === 'after_char') return 'after_char';
    if (position === 'at_depth') {
      if (role === 'user') return 'at_depth:user';
      if (role === 'assistant') return 'at_depth:assistant';
      return 'at_depth:system';
    }
    return 'before_char';
  }

  function uiValToWbPos(val) {
    if (val === 'after_char') return { position: 'after_character_definition', role: 'system' };
    if (val === 'at_depth:user') return { position: 'at_depth', role: 'user' };
    if (val === 'at_depth:assistant') return { position: 'at_depth', role: 'assistant' };
    if (val === 'at_depth:system') return { position: 'at_depth', role: 'system' };
    return { position: 'before_character_definition', role: 'system' };
  }

  function wbPosLabel(position, role, depth) {
    if (position === 'after_character_definition' || position === 'after_char') return '角色定义后';
    if (position === 'at_depth') {
      const rLabel = role === 'user' ? '用户侧' : role === 'assistant' ? 'AI侧' : '系统';
      return `@D${depth ?? 4}·${rLabel}`;
    }
    return '角色定义前';
  }

  function normalizeEntryDest(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return 'worldbook';
    if (/(?:\bworldbook\b|世界书)/i.test(s)) return 'worldbook';
    if (/(?:\buser_persona\b|用户人设|玩家人设)/i.test(s)) return 'user_persona';
    if (/(?:\bchar_card\b|角色卡|主设定|主卡)/i.test(s)) return 'char_card';
    if (/(?:\buser\b|{{user}})/i.test(s)) return 'user_persona';
    if (/(?:\bchar\b|{{char}})/i.test(s)) return 'char_card';
    return 'worldbook';
  }

  function parseMetaFieldsFromHeader(headerText, fallbackTitle, idxOffset, defaultUserSide) {
    const destMatch = headerText.match(/^(?:DEST|目标|归属|类型)\s*[:：]\s*(.+)$/im);
    const dest = normalizeEntryDest(destMatch ? destMatch[1] : '');
    const titleMatch = headerText.match(/^TITLE\s*[:：]\s*(.+)$/im);
    const keysMatch = headerText.match(/^KEYS\s*[:：]\s*(.*)$/im);
    const lightMatch = headerText.match(/^LIGHT\s*[:：]\s*(blue|green)/im);
    const posMatch = headerText.match(/^POSITION\s*[:：]\s*([a-zA-Z_@0-9-]+)/im);
    const roleMatch = headerText.match(/^ROLE\s*[:：]\s*(system|user|assistant)/im);
    const depthMatch = headerText.match(/^DEPTH\s*[:：]\s*(\d+)/im);
    const orderMatch = headerText.match(/^ORDER\s*[:：]\s*(\d+)/im);

    const preserveExplicitLight = Boolean(lightMatch) || (typeof uiState !== 'undefined' && (uiState.targetType === 'multi_anchor' || uiState.targetType === 'chat_memory' || uiState.targetType === 'auto_plan'));
    let light = lightMatch ? lightMatch[1].toLowerCase() : (store.prefs.wbLightPref === 'green' ? 'green' : 'blue');
    if (!preserveExplicitLight) {
      if (store.prefs.wbLightPref === 'blue') light = 'blue';
      else if (store.prefs.wbLightPref === 'green') light = 'green';
    }

    const norm = normalizeWbPosition(posMatch ? posMatch[1] : '', roleMatch ? roleMatch[1] : '', !!defaultUserSide || dest === 'user_persona');
    const depth = depthMatch ? Math.max(0, Math.min(99, Number(depthMatch[1]))) : (norm.role === 'user' ? 2 : 4);
    const order = orderMatch ? Math.max(0, Math.min(9999, Number(orderMatch[1]))) : (100 + (idxOffset || 0) * 10);

    const rawKeys = keysMatch ? keysMatch[1].trim() : '';
    const cleaned = dest === 'worldbook' ? sanitizeGreenKeys(rawKeys, light) : { keys: rawKeys, removed: [] };
    return {
      dest,
      title: titleMatch ? titleMatch[1].trim() : fallbackTitle,
      keys: cleaned.keys,
      keysCleaned: cleaned.removed,
      light,
      position: norm.position,
      role: norm.role,
      depth,
      order
    };
  }

  const GREEN_FORBIDDEN_KEY_SET = new Set([
    '{{user}}', '{{char}}', '<user>', '<char>', 'user', 'char',
    '你', '我', '他', '她', '它', '我们', '你们', '他们', '她们',
    '主角', '用户', '角色', '大家', '所有人'
  ]);

  function sanitizeGreenKeys(rawKeys, light) {
    const list = String(rawKeys || '')
      .split(/[,，、;；]+/)
      .map(s => s.trim())
      .filter(Boolean);
    if (light !== 'green' || !list.length) return { keys: list.join(', '), removed: [] };
    const kept = [];
    const removed = [];
    for (const k of list) {
      const low = k.toLowerCase();
      if (GREEN_FORBIDDEN_KEY_SET.has(low) || /^\{\{\s*(user|char)\s*\}\}$/i.test(k)) {
        removed.push(k);
      } else {
        kept.push(k);
      }
    }
    // If stripping removed everything, keep original so user sees it needs replacement, and still report removed
    return { keys: (kept.length ? kept : list).join(', '), removed };
  }

  function parseSingleWbMeta(rawText, defaultUserSide) {
    const text = String(rawText || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<think>[\s\S]*$/gi, '')
      .trim();
    if (!text) return { meta: null, content: '' };
    const metaStart = text.indexOf('===WB_META===');
    const contentStart = text.indexOf('===WB_CONTENT===');
    if (metaStart >= 0 && contentStart > metaStart) {
      const header = text.slice(metaStart + '===WB_META==='.length, contentStart).trim();
      const body = text.slice(contentStart + '===WB_CONTENT==='.length).replace(/===WB_END===/g, '').trim();
      const meta = parseMetaFieldsFromHeader(header, '新建设定条目', 0, defaultUserSide);
      return { meta, content: body };
    }
    return { meta: null, content: text };
  }

  function parseBatchEntries(rawText, defaultUserSide) {
    const text = String(rawText || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<think>[\s\S]*$/gi, '')
      .trim();
    if (!text) return [];
    const results = [];
    const blockRe = /===ENTRY_START===([\s\S]*?)===ENTRY_END===/g;
    let m;
    while ((m = blockRe.exec(text)) !== null) {
      const block = m[1].trim();
      const contentIdx = block.search(/^CONTENT\s*[:：]/im);
      const headerPart = contentIdx >= 0 ? block.slice(0, contentIdx) : block;
      let content = '';
      if (contentIdx >= 0) {
        content = block.slice(contentIdx).replace(/^CONTENT\s*[:：]\s*\r?\n?/i, '').trim();
      } else {
        content = block
          .replace(/^(DEST|目标|归属|类型|TITLE|KEYS|LIGHT|POSITION|ROLE|DEPTH|ORDER)\s*[:：].*$/gim, '')
          .trim();
      }
      if (content) {
        const meta = parseMetaFieldsFromHeader(headerPart, `生成条目 ${results.length + 1}`, results.length, defaultUserSide);
        results.push({
          id: 'be_' + Date.now() + '_' + results.length,
          selected: true,
          expanded: false,
          ...meta,
          content
        });
      }
    }
    if (results.length > 0) return results;

    const fallbackParts = text.split(/\n(?=###?\s*条目|\s*===ENTRY|\s*#\s*>>>)/).map(s => s.trim()).filter(Boolean);
    if (fallbackParts.length > 1) {
      return fallbackParts.map((part, idx) => {
        const firstLine = part.split(/\r?\n/)[0].replace(/^[#>*=\s]+|[<=\s]+$/g, '').slice(0, 26);
        const norm = normalizeWbPosition('', '', !!defaultUserSide);
        return {
          id: 'be_' + Date.now() + '_' + idx,
          selected: true,
          expanded: false,
          dest: 'worldbook',
          title: firstLine || `生成条目 ${idx + 1}`,
          keys: '',
          keysCleaned: [],
          light: store.prefs.wbLightPref === 'green' ? 'green' : 'blue',
          position: norm.position,
          role: norm.role,
          depth: norm.role === 'user' ? 2 : 4,
          order: 100 + idx * 10,
          content: part
        };
      });
    }
    return [];
  }

  function renderLineDiffHtml(textA, textB) {
    const a = String(textA || '').split(/\r?\n/);
    const b = String(textB || '').split(/\r?\n/);
    const n = a.length, m = b.length;
    if (n * m > 360000) {
      const maxLen = Math.max(n, m);
      let html = '';
      for (let i = 0; i < maxLen; i++) {
        if (a[i] === b[i]) html += `<div class="nnps-diff-line same">  ${escHtml(a[i] ?? '')}</div>`;
        else {
          if (i < n) html += `<div class="nnps-diff-line del">- ${escHtml(a[i])}</div>`;
          if (i < m) html += `<div class="nnps-diff-line add">+ ${escHtml(b[i])}</div>`;
        }
      }
      return html;
    }
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0, j = 0;
    const rows = [];
    while (i < n && j < m) {
      if (a[i] === b[j]) { rows.push(`<div class="nnps-diff-line same">  ${escHtml(a[i])}</div>`); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { rows.push(`<div class="nnps-diff-line del">- ${escHtml(a[i++])}</div>`); }
      else { rows.push(`<div class="nnps-diff-line add">+ ${escHtml(b[j++])}</div>`); }
    }
    while (i < n) rows.push(`<div class="nnps-diff-line del">- ${escHtml(a[i++])}</div>`);
    while (j < m) rows.push(`<div class="nnps-diff-line add">+ ${escHtml(b[j++])}</div>`);
    return rows.join('') || '<div class="nnps-muted">两份人设内容完全一致</div>';
  }

  // ==================== PNG 角色卡解析 & 合成 (chara + ccv3) ====================

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function strToAsciiBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64.replace(/\s+/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function extractCharaFromPngBytes(u8) {
    if (u8.length < 8 || u8[0] !== 0x89 || u8[1] !== 0x50 || u8[2] !== 0x4e || u8[3] !== 0x47) {
      throw new Error('不是有效的 PNG 文件');
    }
    let offset = 8;
    let ccv3Raw = null;
    let charaRaw = null;
    while (offset + 12 <= u8.length) {
      const dv = new DataView(u8.buffer, u8.byteOffset + offset, 8);
      const length = dv.getUint32(0, false);
      const type = String.fromCharCode(u8[offset + 4], u8[offset + 5], u8[offset + 6], u8[offset + 7]);
      const totalLen = 12 + length;
      if (offset + totalLen > u8.length) break;
      if (type === 'tEXt') {
        const dataSlice = u8.subarray(offset + 8, offset + 8 + length);
        const zeroIdx = dataSlice.indexOf(0);
        if (zeroIdx > 0) {
          const kw = String.fromCharCode.apply(null, dataSlice.subarray(0, zeroIdx));
          if (kw === 'ccv3' || kw === 'chara') {
            const valBytes = dataSlice.subarray(zeroIdx + 1);
            let valStr = '';
            const step = 0x8000;
            for (let i = 0; i < valBytes.length; i += step) {
              valStr += String.fromCharCode.apply(null, valBytes.subarray(i, i + step));
            }
            if (kw === 'ccv3') ccv3Raw = valStr;
            else charaRaw = valStr;
          }
        }
      }
      offset += totalLen;
    }
    const chosen = ccv3Raw || charaRaw;
    if (!chosen) throw new Error('该 PNG 图片中未找到 SillyTavern 角色卡数据');
    return JSON.parse(base64ToUtf8(chosen));
  }

  function buildPngTextChunk(keyword, text) {
    const kwBytes = strToAsciiBytes(keyword);
    const valBytes = strToAsciiBytes(text);
    const data = new Uint8Array(kwBytes.length + 1 + valBytes.length);
    data.set(kwBytes, 0);
    data[kwBytes.length] = 0;
    data.set(valBytes, kwBytes.length + 1);
    const typeBytes = strToAsciiBytes('tEXt');
    const crcInput = new Uint8Array(4 + data.length);
    crcInput.set(typeBytes, 0);
    crcInput.set(data, 4);
    const crc = crc32(crcInput);
    const chunk = new Uint8Array(4 + 4 + data.length + 4);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, data.length, false);
    chunk.set(typeBytes, 4);
    chunk.set(data, 8);
    dv.setUint32(8 + data.length, crc, false);
    return chunk;
  }

  async function fileToPngBytes(file) {
    const buf = await file.arrayBuffer();
    const u8 = new Uint8Array(buf);
    const isPng = u8.length > 8 && u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47;
    if (isPng) return u8;
    return await new Promise((resolve, reject) => {
      const url = WIN.URL.createObjectURL(file);
      const img = new WIN.Image();
      img.onload = () => {
        const canvas = DOC.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        WIN.URL.revokeObjectURL(url);
        canvas.toBlob(async blob => {
          if (!blob) return reject(new Error('图片转 PNG 失败'));
          resolve(new Uint8Array(await blob.arrayBuffer()));
        }, 'image/png');
      };
      img.onerror = () => { WIN.URL.revokeObjectURL(url); reject(new Error('图片读取失败')); };
      img.src = url;
    });
  }

  function injectCharaChunksIntoPng(pngBytes, cardJsonObj) {
    const jsonStr = JSON.stringify(cardJsonObj);
    const b64 = utf8ToBase64(jsonStr);
    const charaChunk = buildPngTextChunk('chara', b64);
    const ccv3Chunk = buildPngTextChunk('ccv3', b64);
    const chunks = [pngBytes.subarray(0, 8)];
    let offset = 8;
    let inserted = false;
    while (offset + 12 <= pngBytes.length) {
      const dv = new DataView(pngBytes.buffer, pngBytes.byteOffset + offset, 8);
      const length = dv.getUint32(0, false);
      const type = String.fromCharCode(
        pngBytes[offset + 4], pngBytes[offset + 5], pngBytes[offset + 6], pngBytes[offset + 7]
      );
      const totalLen = 12 + length;
      if (offset + totalLen > pngBytes.length) break;
      if (type === 'tEXt') {
        const dataSlice = pngBytes.subarray(offset + 8, offset + 8 + length);
        const zeroIdx = dataSlice.indexOf(0);
        const kw = zeroIdx > 0 ? String.fromCharCode.apply(null, dataSlice.subarray(0, zeroIdx)) : '';
        if (kw === 'chara' || kw === 'ccv3') { offset += totalLen; continue; }
      }
      if (type === 'IEND' && !inserted) { chunks.push(charaChunk, ccv3Chunk); inserted = true; }
      chunks.push(pngBytes.subarray(offset, offset + totalLen));
      offset += totalLen;
    }
    if (!inserted) chunks.push(charaChunk, ccv3Chunk);
    const totalSize = chunks.reduce((s, c) => s + c.length, 0);
    const out = new Uint8Array(totalSize);
    let pos = 0;
    for (const c of chunks) { out.set(c, pos); pos += c.length; }
    return new Blob([out], { type: 'image/png' });
  }

  function buildV3CharacterCard({ name, creator, version, creatorNotes, firstMes, alternateGreetings, tagsStr, description, modules }) {
    const nowSec = Math.floor(Date.now() / 1000);
    const entries = (modules || []).map((mod, idx) => ({
      id: idx,
      keys: Array.isArray(mod.keys) ? mod.keys : (mod.keys ? String(mod.keys).split(/[,，]/).map(s => s.trim()).filter(Boolean) : []),
      secondary_keys: [],
      comment: mod.title || `模块 ${idx + 1}`,
      content: mod.content || '',
      constant: mod.constant !== false && mod.light !== 'green',
      selective: true,
      insertion_order: Number.isFinite(Number(mod.order)) ? Number(mod.order) : (100 + idx * 10),
      enabled: mod.enabled !== false,
      position: mod.position === 'after_character_definition' || mod.position === 'after_char' ? 'after_char' : 'before_char',
      use_regex: true,
      extensions: {
        position: mod.position === 'at_depth' ? 4 : ((mod.position === 'after_character_definition' || mod.position === 'after_char') ? 1 : 0),
        exclude_recursion: false, display_index: idx, probability: 100,
        useProbability: true, depth: Number.isFinite(Number(mod.depth)) ? Number(mod.depth) : 4, selectiveLogic: 0, outlet_name: '', group: '',
        group_override: false, group_weight: 100, prevent_recursion: false,
        delay_until_recursion: false, scan_depth: null, match_whole_words: null,
        use_group_scoring: false, case_sensitive: null, automation_id: '',
        role: mod.role === 'user' ? 1 : (mod.role === 'assistant' ? 2 : 0),
        vectorized: false, sticky: 0, cooldown: 0, delay: 0
      }
    }));

    const safeName = (name || '未命名角色').trim();
    const safeCreator = (creator || '').trim();
    const safeVer = (version || '1.0').trim();
    const safeNotes = (creatorNotes || '').trim();
    const safeFirst = firstMes || '';
    const safeAlts = Array.isArray(alternateGreetings) ? alternateGreetings.filter(s => String(s || '').trim()) : [];
    const safeDesc = description || '';
    const tags = String(tagsStr || '').split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
    if (!tags.length) tags.push('宁宁人设工坊');

    return {
      name: safeName,
      description: safeDesc,
      personality: '',
      scenario: '',
      first_mes: safeFirst,
      mes_example: '',
      creatorcomment: safeNotes || 'Generated with 宁宁人设工坊',
      avatar: 'none',
      talkativeness: '0.5',
      fav: false,
      tags,
      spec: 'chara_card_v3',
      spec_version: '3.0',
      data: {
        name: safeName,
        description: safeDesc,
        personality: '',
        scenario: '',
        first_mes: safeFirst,
        mes_example: '',
        creator_notes: safeNotes || 'Generated with 宁宁人设工坊',
        system_prompt: '',
        post_history_instructions: '',
        tags,
        creator: safeCreator,
        character_version: safeVer,
        alternate_greetings: safeAlts,
        extensions: { talkativeness: '0.5', fav: false, world: safeName },
        group_only_greetings: [],
        character_book: entries.length ? { name: `${safeName} - 设定集`, entries } : undefined
      },
      create_date: new Date(nowSec * 1000).toISOString()
    };
  }

  // ==================== SillyTavern & TavernHelper 适配层 ====================

  function getTH() {
    return WIN.TavernHelper || window.TavernHelper || null;
  }

  function getSTContext() {
    try {
      if (WIN.SillyTavern && typeof WIN.SillyTavern.getContext === 'function') {
        return WIN.SillyTavern.getContext();
      }
    } catch (_) {}
    return null;
  }

  function formatPersonaLabel(p) {
    if (!p) return '';
    return p.title ? `${p.name} [${p.title}]` : p.name;
  }

  function getActiveStatusBanner() {
    const ctx = getSTContext();
    const pu = (ctx && ctx.powerUserSettings) || WIN.power_user || {};
    const userAvatar = WIN.user_avatar || pu.default_persona || '';
    const personas = pu.personas || {};
    const descs = pu.persona_descriptions || {};
    const baseName = (ctx && ctx.name1) || (userAvatar && personas[userAvatar]) || '未检测到';
    const curDescObj = userAvatar && descs[userAvatar];
    const userTitle = (curDescObj && typeof curDescObj === 'object' && curDescObj.title) ? String(curDescObj.title).trim() : '';
    const userName = userTitle ? `${baseName} [${userTitle}]` : baseName;
    const ch = getCurrentCharacterInfo();
    const charName = (ch && ch.name) || (ctx && ctx.name2) || '未打开角色卡';
    return { userName, charName, userAvatar };
  }

  let realAvatarSet = null;

  async function refreshRealUserAvatars() {
    try {
      const ctx = getSTContext();
      let headers = {};
      if (ctx && typeof ctx.getRequestHeaders === 'function') headers = Object.assign({}, ctx.getRequestHeaders());
      else if (typeof WIN.getRequestHeaders === 'function') headers = Object.assign({}, WIN.getRequestHeaders());
      const resp = await WIN.fetch('/api/avatars/get', { method: 'POST', headers });
      if (resp && resp.ok) {
        const arr = await resp.json();
        if (Array.isArray(arr)) {
          realAvatarSet = new Set(arr.map(x => String(x)));
          return realAvatarSet;
        }
      }
    } catch (_) {}
    return realAvatarSet;
  }

  function getUserPersonas(includeAll = false) {
    const ctx = getSTContext();
    const pu = (ctx && ctx.powerUserSettings) || WIN.power_user || {};
    const personas = pu.personas || {};
    const descs = pu.persona_descriptions || {};
    const currentAvatar = WIN.user_avatar || pu.default_persona || '';
    const hideGhosts = !includeAll && store.prefs.hideGhostPersonas !== false;
    const list = [];
    for (const key of Object.keys(personas)) {
      const name = personas[key] || key;
      const d = descs[key] || {};
      const desc = typeof d === 'string' ? d : (d.description || '');
      const title = (d && typeof d === 'object' && d.title) ? String(d.title).trim() : '';
      const lorebook = (d && typeof d === 'object' && d.lorebook) ? d.lorebook : '';
      const tokens = estimateTokens(desc);
      const isDefault = key === currentAvatar;
      const missingOnDisk = realAvatarSet && realAvatarSet.size > 0 && !realAvatarSet.has(key);
      const isGhost = !isDefault && (missingOnDisk || (tokens === 0 && !title));
      if (hideGhosts && isGhost) continue;
      list.push({
        key,
        name,
        title,
        description: desc,
        lorebook,
        isDefault,
        isGhost,
        tokens
      });
    }
    return list;
  }

  async function fetchSTDefaultAvatarBlob() {
    const candidates = ['/img/ai4.png', '/img/user-default.png', 'img/ai4.png'];
    for (const url of candidates) {
      try {
        const r = await WIN.fetch(url);
        if (r && r.ok) {
          const b = await r.blob();
          if (b && b.size > 0) return b;
        }
      } catch (_) {}
    }
    const canvas = DOC.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const c = canvas.getContext('2d');
    c.fillStyle = '#3a3d4a';
    c.fillRect(0, 0, 160, 160);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(b => b ? resolve(b) : reject(new Error('获取默认头像失败')), 'image/png');
    });
  }

  async function createNewUserPersona({ name, title, description, avatarFile }) {
    const ctx = getSTContext();
    const pu = (ctx && ctx.powerUserSettings) || WIN.power_user;
    if (!pu) throw new Error('未检测到 SillyTavern 人设存储对象');
    const cleanName = String(name || '').trim();
    const cleanTitle = String(title || '').trim();
    const cleanDesc = String(description || '');
    if (!cleanName) throw new Error('请填写新人设名称');

    // 优先使用酒馆助手官方 createPersona（可直接立即刷新酒馆人设列表 UI）
    const th = getTH();
    if (th && typeof th.createPersona === 'function' && !avatarFile) {
      const prevKeys = new Set(Object.keys(pu.personas || {}));
      try {
        const ok = await th.createPersona(cleanName, { description: cleanDesc, title: cleanTitle }, { render: 'immediate' });
        if (ok) {
          // 通过前后 key 差集精准锁定本次新建的人设，避免同名覆盖错改旧人设备注
          const foundKey = Object.keys(pu.personas || {}).find(k => !prevKeys.has(k) && pu.personas[k] === cleanName)
            || Object.keys(pu.personas || {}).find(k => pu.personas[k] === cleanName);
          if (foundKey && cleanTitle && pu.persona_descriptions && pu.persona_descriptions[foundKey]) {
            pu.persona_descriptions[foundKey].title = cleanTitle;
            if (typeof WIN.saveSettingsDebounced === 'function') WIN.saveSettingsDebounced();
            else if (ctx && typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
          }
          if (foundKey && realAvatarSet) realAvatarSet.add(foundKey);
          await refreshRealUserAvatars().catch(() => {});
          return { key: foundKey || cleanName, name: cleanName, title: cleanTitle, instant: true };
        }
      } catch (_) {}
    }

    // 兼容同名回退或自定义头像：走酒馆本地 /api/avatars/upload + 写入 power_user + 完整热刷新链
    let headers = {};
    if (ctx && typeof ctx.getRequestHeaders === 'function') {
      headers = Object.assign({}, ctx.getRequestHeaders({ omitContentType: true }));
    } else if (typeof WIN.getRequestHeaders === 'function') {
      headers = Object.assign({}, WIN.getRequestHeaders({ omitContentType: true }));
    }
    delete headers['Content-Type'];
    delete headers['content-type'];

    const blob = avatarFile ? avatarFile : await fetchSTDefaultAvatarBlob();
    const filename = `nnps_user_${Date.now()}.png`;
    const fd = new FormData();
    fd.append('avatar', blob, filename);
    fd.append('overwrite_name', filename);

    const resp = await WIN.fetch('/api/avatars/upload', { method: 'POST', headers, body: fd });
    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => '');
      throw new Error(`当前酒馆接口拒绝新建头像 (${resp.status})，可先在酒馆点新建人设再用「覆盖写回」同步${errTxt ? '：' + errTxt.slice(0, 80) : ''}`);
    }
    let avatarKey = filename;
    try {
      const data = await resp.json();
      if (data && data.path) avatarKey = String(data.path).split('/').pop();
    } catch (_) {}

    if (!pu.personas) pu.personas = {};
    if (!pu.persona_descriptions) pu.persona_descriptions = {};
    pu.personas[avatarKey] = cleanName;
    pu.persona_descriptions[avatarKey] = {
      description: cleanDesc,
      position: 0,
      depth: 2,
      role: 0,
      lorebook: '',
      title: cleanTitle
    };

    if (typeof WIN.saveSettingsDebounced === 'function') WIN.saveSettingsDebounced();
    else if (ctx && typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();

    let refreshed = false;
    if (typeof ctx?.getUserAvatars === 'function') {
      try { await ctx.getUserAvatars(true); refreshed = true; } catch (_) {}
    } else if (typeof WIN.getUserAvatars === 'function') {
      try { await WIN.getUserAvatars(true); refreshed = true; } catch (_) {}
    }
    try {
      const evSrc = ctx?.eventSource || WIN.eventSource;
      const evTypes = ctx?.eventTypes || WIN.event_types || {};
      if (evSrc && typeof evSrc.emit === 'function') {
        if (evTypes.SETTINGS_UPDATED) {
          evSrc.emit(evTypes.SETTINGS_UPDATED);
          refreshed = true;
        }
      }
    } catch (_) {}

    if (realAvatarSet) realAvatarSet.add(avatarKey);
    await refreshRealUserAvatars().catch(() => {});
    return { key: avatarKey, name: cleanName, title: cleanTitle, instant: refreshed };
  }

  function writeBackUserPersona(personaKey, newDesc) {
    const ctx = getSTContext();
    const pu = (ctx && ctx.powerUserSettings) || WIN.power_user;
    if (!pu) throw new Error('未检测到 SillyTavern 人设存储对象');
    if (!pu.persona_descriptions) pu.persona_descriptions = {};
    const existing = pu.persona_descriptions[personaKey];
    const oldDesc = typeof existing === 'string' ? existing : (existing?.description || '');
    const pName = (pu.personas && pu.personas[personaKey]) || personaKey;

    // 写回前自动在历史缓存里留一份防手滑快照
    if (oldDesc.trim()) {
      addHistoryItem({
        title: `[写回前自动备份] ${pName}`,
        targetType: 'user',
        actionMode: 'backup',
        content: oldDesc,
        pinned: false
      });
    }

    if (typeof existing === 'object' && existing !== null) {
      existing.description = newDesc;
    } else {
      pu.persona_descriptions[personaKey] = { description: newDesc, position: 0, depth: 2, role: 0, lorebook: '', title: '' };
    }

    // 若写回的是当前激活人设，同步更新文本框与内存
    const curAvatar = WIN.user_avatar || pu.default_persona;
    if (curAvatar === personaKey) {
      pu.persona_description = newDesc;
      const ta = DOC.getElementById('persona_description');
      if (ta) {
        ta.value = newDesc;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    if (typeof WIN.saveSettingsDebounced === 'function') {
      WIN.saveSettingsDebounced();
    } else if (ctx && typeof ctx.saveSettingsDebounced === 'function') {
      ctx.saveSettingsDebounced();
    }
    return pName;
  }

  function getCurrentCharacterInfo() {
    const ctx = getSTContext();
    if (!ctx) return null;
    const ch = Array.isArray(ctx.characters) && ctx.characterId != null ? ctx.characters[ctx.characterId] : null;
    if (!ch) return null;
    const data = ch.data || ch;
    return {
      name: ch.name || data.name || ctx.name2 || '当前角色',
      description: data.description || ch.description || '',
      personality: data.personality || ch.personality || '',
      scenario: data.scenario || ch.scenario || '',
      first_mes: data.first_mes || ch.first_mes || '',
      alternate_greetings: Array.isArray(data.alternate_greetings) ? data.alternate_greetings : [],
      creator: data.creator || '',
      creator_notes: data.creator_notes || ch.creatorcomment || '',
      character_version: data.character_version || '1.0',
      tags: Array.isArray(data.tags) ? data.tags.join(', ') : ''
    };
  }



  function getAllSTCharacters() {
    const ctx = getSTContext();
    if (!ctx || !Array.isArray(ctx.characters)) return [];
    return ctx.characters
      .map((ch, idx) => {
        if (!ch) return null;
        const data = ch.data || ch;
        const name = String(ch.name || data.name || '').trim();
        if (!name) return null;
        const desc = formatCharMainPersonaText({
          description: data.description || ch.description || '',
          personality: data.personality || ch.personality || '',
          scenario: data.scenario || ch.scenario || ''
        });
        return {
          idx,
          name,
          description: desc,
          tokens: estimateTokens(desc)
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  }

  function isCharBlacklisted(charName) {
    const nm = String(charName || '').trim();
    if (!nm || nm === '未打开角色' || nm === '当前角色') return true;
    const lower = nm.toLowerCase();
    const list = Array.isArray(store.charAutoBlacklist) ? store.charAutoBlacklist : DEFAULT_CHAR_BLACKLIST;
    return list.some(rule => {
      const r = String(rule || '').trim().toLowerCase();
      return r && lower.includes(r);
    });
  }

  async function getCurrentCharBoundWorldbooks() {
    const res = { primary: '', additional: [], all: [] };
    const seen = new Set();
    const addBook = (b, isPrimary = false) => {
      const s = String(b || '').trim();
      if (!s) return;
      if (isPrimary && !res.primary) res.primary = s;
      else if (!isPrimary && s !== res.primary && !res.additional.includes(s)) res.additional.push(s);
      if (!seen.has(s)) { seen.add(s); res.all.push(s); }
    };
    const th = getTH();
    if (th && typeof th.getCharWorldbookNames === 'function') {
      try {
        const cb = await th.getCharWorldbookNames('current');
        if (cb) {
          if (cb.primary) addBook(cb.primary, true);
          if (Array.isArray(cb.additional)) cb.additional.forEach(b => addBook(b, false));
        }
      } catch (_) {}
    }
    try {
      const ctx = getSTContext();
      const ch = ctx && Array.isArray(ctx.characters) && ctx.characterId != null ? ctx.characters[ctx.characterId] : null;
      const ext = ch && ch.data && ch.data.extensions;
      if (ext && typeof ext.world === 'string' && ext.world.trim()) addBook(ext.world.trim(), true);
    } catch (_) {}
    return res;
  }

  function formatCharMainPersonaText(ch) {
    if (!ch) return '';
    const parts = [];
    if (ch.description && ch.description.trim()) parts.push(ch.description.trim());
    if (ch.personality && ch.personality.trim()) parts.push(`【性格】\n${ch.personality.trim()}`);
    if (ch.scenario && ch.scenario.trim()) parts.push(`【场景/背景】\n${ch.scenario.trim()}`);
    return parts.join('\n\n');
  }

  async function detectCurrentCharacterContext(autoApplyIfAllowed = false) {
    const ch = getCurrentCharacterInfo();
    if (!ch || isCharBlacklisted(ch.name)) {
      uiState.detectedChar = null;
      return null;
    }
    const bound = await getCurrentCharBoundWorldbooks();
    const prev = uiState.detectedChar;
    const sameDismissed = prev && prev.name === ch.name && prev.dismissed;
    const sameLoaded = prev && prev.name === ch.name && prev.loaded;
    uiState.detectedChar = {
      name: ch.name,
      primaryBook: bound.primary,
      additionalBooks: bound.additional,
      books: bound.all,
      descTokens: estimateTokens(formatCharMainPersonaText(ch)),
      dismissed: Boolean(sameDismissed),
      loaded: Boolean(sameLoaded)
    };
    if (
      autoApplyIfAllowed &&
      store.autoLoadCharOnOpen &&
      !sameLoaded
    ) {
      await loadCurrentCharacterIntoStudio({ silent: true, fromAuto: true });
    }
    return uiState.detectedChar;
  }

  async function loadCurrentCharacterIntoStudio(opts = {}) {
    const ch = getCurrentCharacterInfo();
    if (!ch) {
      if (!opts.silent) showToast('当前酒馆未打开任何角色卡', 'error');
      return false;
    }
    const charName = ch.name || '';
    const charChanged = Boolean(uiState.mountedCharName && uiState.mountedCharName !== charName);
    const shouldForceRefresh = Boolean(opts.force || !opts.fromAuto || charChanged);
    const bound = await getCurrentCharBoundWorldbooks();
    const mainText = formatCharMainPersonaText(ch);
    if (!opts.fromAuto) {
      uiState.activeTab = 'generate';
      uiState.targetType = 'char';
      uiState.actionMode = 'optimize';
    }
    // 泡泡后台挂载上下文独立维护，切角色或主动刷新时始终同步最新主设定
    uiState.mountedCharName = charName;
    uiState.mountedCharText = mainText;
    // 表单页手动输入的优化原文仅在非静默自动加载或为空时更新，避免覆盖手动编辑
    if (!opts.fromAuto || !uiState.optimizeSourceText.trim()) {
      uiState.optimizeSourceText = mainText;
    }
    uiState.cardMeta = {
      name: charName,
      creator: ch.creator || '',
      version: ch.character_version || '1.0',
      creatorNotes: ch.creator_notes || '',
      firstMes: ch.first_mes || '',
      alternateGreetings: Array.isArray(ch.alternate_greetings) ? [...ch.alternate_greetings] : [],
      tags: ch.tags || ''
    };

    let loadedEntryCount = 0;
    let totalBookEntries = 0;
    if (bound.all.length) {
      if (!uiState.wbLoaded) {
        uiState.wbList = await listWorldbooksPrioritized();
        uiState.wbLoaded = true;
      }
      const primaryBook = bound.primary || bound.all[0];
      uiState.wbActiveBook = primaryBook;
      const picked = [];
      let pickedTok = 0;
      for (const bName of bound.all) {
        const entries = await fetchWorldbookEntries(bName);
        uiState.wbEntriesCache[bName] = entries;
        const enabledEntries = entries.filter(e => e && e.enabled !== false && (e.content || '').trim());
        totalBookEntries += enabledEntries.length;
        for (const en of enabledEntries) {
          const tok = estimateTokens(en.content || '');
          if (picked.length < 60 && pickedTok + tok <= 24000) {
            picked.push({
              book: bName,
              uid: en.uid,
              name: en.name || '未命名条目',
              content: en.content || '',
              light: (en.strategy && en.strategy.type === 'selective') ? 'green' : (en.light || (en.constant === false ? 'green' : 'blue')),
              keys: Array.isArray(en.strategy && en.strategy.keys)
                ? en.strategy.keys.join(', ')
                : (Array.isArray(en.keys) ? en.keys.join(', ') : (en.keys || '')),
              position: (en.position && typeof en.position === 'object' ? en.position.type : en.position) || 'before_character_definition',
              role: (en.position && typeof en.position === 'object' ? en.position.role : en.role) || 'system',
              depth: (en.position && typeof en.position === 'object' && en.position.depth != null) ? en.position.depth : (en.depth != null ? en.depth : 4),
              order: (en.position && typeof en.position === 'object' && en.position.order != null) ? en.position.order : (en.order != null ? en.order : 100),
              tokens: tok
            });
            pickedTok += tok;
          }
        }
      }
      uiState.mountedCharWbEntries = picked;
      if (shouldForceRefresh || !uiState.selectedWbEntries.length) {
        uiState.selectedWbEntries = picked.slice();
      }
      loadedEntryCount = picked.length;
      if (totalBookEntries > loadedEntryCount) uiState.wbOpen = true;
    } else {
      // 新角色无绑定世界书时明确清空旧角色残留，杜绝跨角色串卡
      uiState.mountedCharWbEntries = [];
      if (!opts.fromAuto || shouldForceRefresh) {
        uiState.selectedWbEntries = [];
      }
    }

    if (uiState.detectedChar && uiState.detectedChar.name === ch.name) {
      uiState.detectedChar.loaded = true;
    }
    if (uiState.isOpen) renderModal();
    if (!opts.silent) {
      const wbMsg = bound.all.length
        ? `，并识别到 ${bound.all.length} 本绑定世界书（已带入 ${loadedEntryCount}/${totalBookEntries} 条）`
        : '（未检测到绑定世界书）';
      showToast(`${opts.fromAuto ? '已自动载入' : '已载入'}角色「${ch.name}」主设定${wbMsg}`, 'success');
    }
    return true;
  }

  function loadCurrentUserIntoStudio() {
    const personas = getUserPersonas();
    const cur = personas.find(p => p.isDefault) || personas[0];
    if (!cur) {
      showToast('未检测到当前 {{user}} 人设', 'error');
      return;
    }
    uiState.activeTab = 'generate';
    uiState.targetType = 'user';
    uiState.actionMode = 'optimize';
    uiState.optimizeSourceText = cur.description || '';
    renderModal();
    showToast(`已载入当前 User 人设「${cur.name}」到优化区`, 'success');
  }

  async function writeToCurrentCharacterCard(payload) {
    const ctx = getSTContext();
    if (!ctx || !Array.isArray(ctx.characters) || ctx.characterId == null || !ctx.characters[ctx.characterId]) {
      throw new Error('当前酒馆未打开任何角色卡');
    }
    const ch = ctx.characters[ctx.characterId];
    const data = ch.data || (ch.data = {});
    const charName = ch.name || data.name || '当前角色';
    const oldDesc = (data.description || ch.description || '').trim();
    if (payload.writeDesc && oldDesc && oldDesc !== String(payload.description || '').trim()) {
      addHistoryItem({
        title: `【写回前自动备份】${charName}`,
        targetType: 'char',
        actionMode: 'optimize',
        format: 'raw',
        content: oldDesc
      });
    }

    const mergeData = {};
    const topMerge = {};
    if (payload.writeDesc) {
      topMerge.description = payload.description;
      mergeData.description = payload.description;
    }
    if (payload.writeFirstMes && payload.firstMes) {
      topMerge.first_mes = payload.firstMes;
      mergeData.first_mes = payload.firstMes;
    }
    if (payload.writeAltGreetings && Array.isArray(payload.alternateGreetings)) {
      mergeData.alternate_greetings = [...payload.alternateGreetings];
    }
    if (payload.writeMeta) {
      if (payload.creatorNotes !== undefined) {
        mergeData.creator_notes = payload.creatorNotes;
        topMerge.creatorcomment = payload.creatorNotes;
      }
      if (Array.isArray(payload.tags)) {
        mergeData.tags = payload.tags;
      }
    }

    let persisted = false;
    let lastErrMsg = '';

    // 1. 优先走 SillyTavern 原生落盘接口，避免酒馆助手版本字段差异导致静默假成功
    if (ch.avatar) {
      try {
        const baseHeaders = typeof ctx.getRequestHeaders === 'function'
          ? ctx.getRequestHeaders()
          : (typeof WIN.getRequestHeaders === 'function' ? WIN.getRequestHeaders() : {});
        const headers = Object.assign({ 'Content-Type': 'application/json' }, baseHeaders || {});
        const resp = await WIN.fetch('/api/characters/merge-attributes', {
          method: 'POST',
          headers,
          body: JSON.stringify(Object.assign({ avatar: ch.avatar, data: mergeData }, topMerge))
        });
        if (resp && resp.ok) {
          persisted = true;
        } else if (resp) {
          lastErrMsg = `HTTP ${resp.status}`;
        }
      } catch (e) {
        lastErrMsg = e && e.message ? e.message : String(e || '');
      }
    }

    // 2. 兜底：若原生接口未成功，再尝试酒馆助手 updateCharacterWith（同时兼容顶层与 data 嵌套字段）
    const th = getTH();
    if (!persisted && th && typeof th.updateCharacterWith === 'function') {
      try {
        await th.updateCharacterWith('current', (c) => {
          if (!c || typeof c !== 'object') return c;
          const cd = (c.data && typeof c.data === 'object') ? c.data : null;
          if (payload.writeDesc) {
            c.description = payload.description;
            if (cd) cd.description = payload.description;
          }
          if (payload.writeFirstMes && payload.firstMes) {
            c.first_mes = payload.firstMes;
            if ('first_message' in c) c.first_message = payload.firstMes;
            if (cd) cd.first_mes = payload.firstMes;
          }
          if (payload.writeAltGreetings && Array.isArray(payload.alternateGreetings)) {
            c.alternate_greetings = [...payload.alternateGreetings];
            if (cd) cd.alternate_greetings = [...payload.alternateGreetings];
          }
          if (payload.writeMeta) {
            if (payload.creatorNotes !== undefined) {
              c.creator_notes = payload.creatorNotes;
              c.creatorcomment = payload.creatorNotes;
              if (cd) cd.creator_notes = payload.creatorNotes;
            }
            if (Array.isArray(payload.tags)) {
              c.tags = payload.tags;
              if (cd) cd.tags = payload.tags;
            }
          }
          return c;
        });
        persisted = true;
      } catch (e) {
        lastErrMsg = e && e.message ? e.message : String(e || '');
      }
    }

    // 3. 立即同步当前内存中的角色对象（免刷新即时生效）
    const applyToCharObj = (targetCh) => {
      if (!targetCh) return;
      const td = targetCh.data || (targetCh.data = {});
      if (payload.writeDesc) {
        targetCh.description = payload.description;
        td.description = payload.description;
      }
      if (payload.writeFirstMes && payload.firstMes) {
        targetCh.first_mes = payload.firstMes;
        td.first_mes = payload.firstMes;
      }
      if (payload.writeAltGreetings && Array.isArray(payload.alternateGreetings)) {
        td.alternate_greetings = [...payload.alternateGreetings];
      }
      if (payload.writeMeta) {
        if (payload.creatorNotes !== undefined) {
          td.creator_notes = payload.creatorNotes;
          targetCh.creatorcomment = payload.creatorNotes;
        }
        if (Array.isArray(payload.tags)) {
          td.tags = payload.tags;
        }
      }
    };
    applyToCharObj(ch);

    // 4. 若服务端仍未确认落盘，走酒馆自带编辑框防抖保存兜底
    if (!persisted) {
      if (payload.writeDesc) {
        const descEl = DOC.getElementById('description_textarea');
        if (descEl) {
          descEl.value = payload.description;
          descEl.dispatchEvent(new Event('input', { bubbles: true }));
          descEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      if (payload.writeFirstMes && payload.firstMes) {
        const fmEl = DOC.getElementById('firstmessage_textarea');
        if (fmEl) {
          fmEl.value = payload.firstMes;
          fmEl.dispatchEvent(new Event('input', { bubbles: true }));
          fmEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      if (typeof WIN.saveCharacterDebounced === 'function') {
        try { WIN.saveCharacterDebounced(); persisted = true; } catch (_) {}
      } else if (typeof ctx.saveCharacterDebounced === 'function') {
        try { ctx.saveCharacterDebounced(); persisted = true; } catch (_) {}
      }
    }

    // 5. 从后端刷新角色列表并做写后真实校验，确保无需手动刷新网页即可生效
    if (persisted) {
      if (typeof WIN.getCharacters === 'function') {
        try { await WIN.getCharacters(); } catch (_) {}
      } else if (typeof ctx.getCharacters === 'function') {
        try { await ctx.getCharacters(); } catch (_) {}
      }
      const freshCtx = getSTContext();
      const freshCh = (freshCtx && Array.isArray(freshCtx.characters) && freshCtx.characterId != null)
        ? freshCtx.characters[freshCtx.characterId]
        : ch;
      if (payload.writeDesc && freshCh) {
        const actualDesc = String((freshCh.data && freshCh.data.description != null ? freshCh.data.description : freshCh.description) || '').trim();
        if (actualDesc !== String(payload.description || '').trim()) {
          throw new Error(`角色卡写回校验未通过（后端仍为旧内容${lastErrMsg ? '：' + lastErrMsg : ''}），建议先点「📋 复制全文」备份`);
        }
      }
      // 同步刷新酒馆右侧角色卡面板编辑框显示（免刷新立即看到最新内容）
      if (payload.writeDesc) {
        const descEl = DOC.getElementById('description_textarea');
        if (descEl) descEl.value = payload.description;
      }
      if (payload.writeFirstMes && payload.firstMes) {
        const fmEl = DOC.getElementById('firstmessage_textarea');
        if (fmEl) fmEl.value = payload.firstMes;
      }
      if (payload.writeMeta && payload.creatorNotes !== undefined) {
        const cnEl = DOC.getElementById('creator_notes_textarea');
        if (cnEl) cnEl.value = payload.creatorNotes;
      }
      if (uiState.detectedChar && uiState.detectedChar.name === charName && payload.writeDesc) {
        uiState.detectedChar.descTokens = estimateTokens(payload.description);
      }
    } else {
      throw new Error(`写入酒馆角色卡失败${lastErrMsg ? '（' + lastErrMsg + '）' : ''}，请先点「📋 复制全文」手动粘贴`);
    }

    return { name: charName, persisted };
  }

  function readNingWbMeta() {
    const empty = { hasNingWb: false, favorites: new Set(), folders: [] };
    try {
      let raw = WIN.localStorage.getItem(NINGWB_STORE_KEY);
      if (!raw) {
        // 兼容可能的不同版本 key
        for (let i = 0; i < WIN.localStorage.length; i++) {
          const k = WIN.localStorage.key(i);
          if (k && /nnwb_manager_store/i.test(k)) { raw = WIN.localStorage.getItem(k); break; }
        }
      }
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;

      const favSet = new Set(Array.isArray(parsed.favorites) ? parsed.favorites : []);
      const folders = [];
      const folderById = new Map();

      const addFolder = (id, name, booksIter) => {
        const fid = String(id || name || ('f_' + folders.length));
        const fname = String(name || id || '未命名文件夹');
        let f = folderById.get(fid);
        if (!f) {
          f = { id: fid, name: fname, books: new Set() };
          folderById.set(fid, f);
          folders.push(f);
        }
        if (booksIter) {
          for (const b of booksIter) if (typeof b === 'string' && b) f.books.add(b);
        }
        return f;
      };

      const rawFolders = parsed.folders || parsed.groups || parsed.categories;
      if (Array.isArray(rawFolders)) {
        for (const item of rawFolders) {
          if (typeof item === 'string') {
            addFolder(item, item, []);
          } else if (item && typeof item === 'object') {
            const books = item.books || item.worldbooks || item.items || item.list || [];
            addFolder(item.id || item.name, item.name || item.title || item.id, Array.isArray(books) ? books : []);
          }
        }
      } else if (rawFolders && typeof rawFolders === 'object') {
        for (const [k, v] of Object.entries(rawFolders)) {
          if (Array.isArray(v)) addFolder(k, k, v);
          else if (v && typeof v === 'object') {
            const books = v.books || v.worldbooks || v.items || v.list || [];
            addFolder(v.id || k, v.name || v.title || k, Array.isArray(books) ? books : []);
          }
        }
      }

      // 兼容 book -> folderId / folderName 映射表
      const mapCandidates = [parsed.bookFolders, parsed.bookFolderMap, parsed.folderMap, parsed.worldbookFolders, parsed.assignments];
      for (const mp of mapCandidates) {
        if (mp && typeof mp === 'object' && !Array.isArray(mp)) {
          for (const [bookName, fRef] of Object.entries(mp)) {
            if (!bookName || !fRef) continue;
            const refs = Array.isArray(fRef) ? fRef : [fRef];
            for (const r of refs) {
              const target = folderById.get(String(r)) || folders.find(x => x.name === String(r)) || addFolder(String(r), String(r), []);
              target.books.add(bookName);
            }
          }
        }
      }

      return { hasNingWb: true, favorites: favSet, folders };
    } catch (_) {
      return empty;
    }
  }

  // 读取「世界书管理 (ningwb)」中指定世界书的文件夹分组与预设方案（无感联动，未安装时优雅回退）
  function readNingWbBookLayout(bookName) {
    const empty = { hasNingWb: false, folders: [], presets: [] };
    if (!bookName) return empty;
    try {
      let raw = null;
      const th = getTH();
      if (th && typeof th.getVariables === 'function') {
        try {
          const gVars = th.getVariables({ type: 'global' });
          if (gVars && gVars[NINGWB_STORE_KEY]) {
            raw = typeof gVars[NINGWB_STORE_KEY] === 'string'
              ? gVars[NINGWB_STORE_KEY]
              : JSON.stringify(gVars[NINGWB_STORE_KEY]);
          }
        } catch (_) {}
      }
      if (!raw) raw = WIN.localStorage.getItem(NINGWB_STORE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;
      const bookData = parsed.books && parsed.books[bookName];
      if (!bookData || typeof bookData !== 'object') return { hasNingWb: true, folders: [], presets: [] };
      const folders = Array.isArray(bookData.folders)
        ? bookData.folders.map(f => ({
            id: String(f.id || ''),
            name: String(f.name || '未命名文件夹'),
            uids: Array.isArray(f.uids) ? f.uids.map(u => String(u)) : []
          }))
        : [];
      const presets = Array.isArray(bookData.presets)
        ? bookData.presets.map(p => ({
            id: String(p.id || ''),
            name: String(p.name || '未命名预设'),
            rules: p.rules && typeof p.rules === 'object' ? p.rules : {}
          }))
        : [];
      return { hasNingWb: true, folders, presets };
    } catch (_) {
      return empty;
    }
  }

  async function listWorldbooksPrioritized() {
    const th = getTH();
    if (!th || typeof th.getWorldbookNames !== 'function') return [];
    let all = [];
    try { all = await th.getWorldbookNames(); } catch (_) { return []; }
    if (!Array.isArray(all)) return [];

    const charBooks = new Set();
    try {
      if (typeof th.getCharWorldbookNames === 'function') {
        const cb = await th.getCharWorldbookNames('current');
        if (cb) {
          if (cb.primary) charBooks.add(cb.primary);
          if (Array.isArray(cb.additional)) cb.additional.forEach(b => charBooks.add(b));
        }
      }
    } catch (_) {}

    const globalBooks = new Set();
    try {
      if (typeof th.getGlobalWorldbookNames === 'function') {
        const gb = await th.getGlobalWorldbookNames();
        if (Array.isArray(gb)) gb.forEach(b => { if (b) globalBooks.add(String(b)); });
      }
    } catch (_) {}

    const personaBooks = new Set(getUserPersonas().map(p => p.lorebook).filter(Boolean));
    const wbMeta = readNingWbMeta();
    const favBooks = wbMeta.favorites;
    uiState.wbFolders = wbMeta.folders;
    uiState.hasNingWb = wbMeta.hasNingWb;

    return all.map(name => {
      let priority = 4;
      const badges = [];
      const isChar = charBooks.has(name);
      const isGlobal = globalBooks.has(name);
      const isFav = favBooks.has(name);
      let sourceType = 'other';
      if (isChar) { priority = Math.min(priority, 0); sourceType = 'char'; badges.push('🎭 角色绑定'); }
      else if (isGlobal) { priority = Math.min(priority, 2); sourceType = 'global'; badges.push('🌐 全局启用'); }
      else { badges.push('📚 其他'); }
      if (personaBooks.has(name)) { priority = Math.min(priority, 1); badges.push('人设绑定'); }
      if (isFav) { priority = Math.min(priority, 2); badges.push('★收藏'); }
      const folderIds = wbMeta.folders.filter(f => f.books.has(name)).map(f => f.id);
      return { name, priority, badges, sourceType, isChar, isGlobal, isFav, folderIds };
    }).sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name, 'zh-CN'));
  }

  async function fetchWorldbookEntries(bookName) {
    const th = getTH();
    if (!th || typeof th.getWorldbook !== 'function') return [];
    try {
      const entries = await th.getWorldbook(bookName);
      return Array.isArray(entries) ? entries : [];
    } catch (_) {
      return [];
    }
  }

  async function writeEntriesToWorldbook(bookName, items) {
    const th = getTH();
    if (!th || typeof th.updateWorldbookWith !== 'function') {
      throw new Error('未检测到酒馆助手 (TavernHelper) 世界书接口');
    }
    const writtenUids = [];
    await th.updateWorldbookWith(bookName, entries => {
      const list = Array.isArray(entries) ? [...entries] : [];
      let maxUid = list.reduce((m, e) => Math.max(m, Number(e.uid) || 0), -1);
      for (const opts of items) {
        const keys = String(opts.keys || '').split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
        const isConstant = opts.light !== 'green';
        const posNorm = normalizeWbPosition(opts.position, opts.role, false);
        const posObj = {
          type: posNorm.position,
          role: posNorm.role,
          depth: Number.isFinite(Number(opts.depth)) ? Number(opts.depth) : 4,
          order: Number.isFinite(Number(opts.order)) ? Number(opts.order) : 100
        };
        if (opts.mode === 'update' && opts.targetUid != null && opts.targetUid !== '') {
          const idx = list.findIndex(e => String(e.uid) === String(opts.targetUid));
          if (idx >= 0) {
            const existingStrat = list[idx].strategy || {};
            const existingKeys = Array.isArray(existingStrat.keys) ? existingStrat.keys : [];
            const mergedKeys = opts.mergeKeys
              ? Array.from(new Set([...existingKeys, ...keys].map(k => String(k || '').trim()).filter(Boolean)))
              : existingKeys;
            list[idx] = opts.preserveStrategy ? {
              ...list[idx],
              name: opts.keepOriginalTitle ? (list[idx].name || opts.title) : (opts.title || list[idx].name),
              content: opts.content,
              strategy: opts.mergeKeys ? { ...existingStrat, keys: mergedKeys } : existingStrat
            } : {
              ...list[idx],
              name: opts.title || list[idx].name,
              content: opts.content,
              strategy: { ...(list[idx].strategy || {}), type: isConstant ? 'constant' : 'selective', keys },
              position: opts.applyPosition !== false ? { ...(list[idx].position || {}), ...posObj } : list[idx].position
            };
            writtenUids.push(list[idx].uid);
            continue;
          } else if (opts.strictUpdate) {
            throw new Error(`未在世界书「${bookName}」中找到原条目 (UID: ${opts.targetUid})，已中止以避免误建重复条目`);
          }
        }
        maxUid += 1;
        writtenUids.push(maxUid);
        list.push({
          uid: maxUid,
          name: opts.title || '新建设定条目',
          enabled: true,
          strategy: {
            type: isConstant ? 'constant' : 'selective',
            keys,
            keys_secondary: { logic: 'and_any', keys: [] },
            scan_depth: 'same_as_global'
          },
          position: posObj,
          content: opts.content,
          probability: 100,
          recursion: { prevent_incoming: false, prevent_outgoing: false, delay_until: null },
          effect: { sticky: null, cooldown: null, delay: null }
        });
      }
      return list;
    }, { render: 'debounced' });
    return writtenUids;
  }

  // ==================== AI 生成引擎 ====================

  let activeGeneration = null;
  let userStoppedFlag = false;

  function maskSecretText(str) {
    let out = String(str || '')
      .replace(/sk-[a-zA-Z0-9_-]{6,}/g, 'sk-***')
      .replace(/AIza[0-9A-Za-z_-]{20,}/g, 'AIza***')
      .replace(/([?&](?:key|api_key|token)=)[^&\s]+/gi, '$1***')
      .replace(/(Bearer\s+)[a-zA-Z0-9._-]{8,}/gi, '$1***');
    const curApi = store.customApis && store.customApis.find(a => a.id === store.activeCustomApiId);
    if (curApi && curApi.apiKey && curApi.apiKey.trim().length >= 6) {
      out = out.split(curApi.apiKey.trim()).join('***');
    }
    return out;
  }

  function isRetryableApiError(err) {
    if (!err || userStoppedFlag || err.name === 'AbortError') return false;
    const status = Number(err.status || 0);
    if (status === 400 || status === 401 || status === 403 || status === 404 || status === 422) return false;
    if (status === 408 || status === 429 || status >= 500) return true;
    const msg = String(err.message || err).toLowerCase();
    if (/请先在|未检测到|api key|invalid_api_key|unauthorized|forbidden|not found|model.*not|content_filter|safety|prohibited/.test(msg)) return false;
    if (/429|500|502|503|504|timeout|timed out|failed to fetch|network|load failed|空内容|empty|econnreset|socket/.test(msg)) return true;
    return false;
  }

  function diagnoseApiError(err) {
    const status = Number(err && err.status) || 0;
    const rawMsg = maskSecretText((err && err.message) ? err.message : String(err || '未知错误'));
    const lower = rawMsg.toLowerCase();
    let summary = '生成请求失败';
    let hint = '请稍后重试，或点右侧复制报错详情排查。';

    if (status === 401 || status === 403 || /401|403|unauthorized|invalid_api_key|insufficient_quota/.test(lower)) {
      summary = 'API Key 无效、无权限或额度不足';
      hint = '请到「模板与设置 → 主/副 API」检查 Key 是否填错或余额不足。';
    } else if (status === 404 || /404|model_not_found|not found/.test(lower)) {
      summary = '接口地址或模型名称不存在 (404)';
      hint = '请确认 Base URL 是否包含 /v1，以及模型名是否拼写正确。';
    } else if (status === 429 || /429|rate limit|too many requests/.test(lower)) {
      summary = '请求过于频繁或触发限流 (429)';
      hint = '自动重试后仍被限流，请稍等几十秒或切换备用 API/模型。';
    } else if (status >= 500 || /500|502|503|504|bad gateway|service unavailable/.test(lower)) {
      summary = `上游服务端或反代暂时异常 (${status || '5xx'})`;
      hint = '接口那边暂时开小差了，稍后再试或切换其他模型即可。';
    } else if (/failed to fetch|load failed|networkerror|cors/.test(lower)) {
      summary = '网络连接失败或被浏览器跨域 (CORS) 拦截';
      hint = '请检查网络与反代地址，或直接切回「酒馆主 API」绕过跨域限制。';
    } else if (/空内容|empty/.test(lower)) {
      summary = '模型返回了空内容';
      hint = '可能触发了风控审核，或副 API 的 Max Tokens 设置过小。';
    } else if (/未检测到|请先在/.test(lower)) {
      summary = rawMsg;
      hint = '检查配置后重新点生成即可。';
    }

    const activeProfile = store.apiMode === 'custom' ? store.customApis.find(p => p.id === store.activeCustomApiId) : null;
    const rawDetail = [
      `时间: ${new Date().toLocaleString()}`,
      `版本: v${VERSION}`,
      `引擎: ${store.apiMode === 'custom' ? `副 API (${activeProfile?.name || '未命名'} / ${activeProfile?.model || '未填模型'})` : '酒馆主 API (TavernHelper)'}`,
      status ? `状态码: ${status}` : '',
      `原始报错: ${rawMsg}`
    ].filter(Boolean).join('\n');

    return { summary, hint, rawDetail };
  }

  function stopCurrentGeneration() {
    userStoppedFlag = true;
    if (!activeGeneration) return;
    try {
      if (activeGeneration.retryTimer) clearTimeout(activeGeneration.retryTimer);
      if (typeof activeGeneration.cancelRetry === 'function') activeGeneration.cancelRetry();
      if (activeGeneration.type === 'main') {
        const th = getTH();
        if (th && typeof th.stopGenerationById === 'function' && activeGeneration.genId) {
          th.stopGenerationById(activeGeneration.genId);
        }
      } else if (activeGeneration.abortCtrl) {
        activeGeneration.abortCtrl.abort();
      }
      if (typeof activeGeneration.cleanupListeners === 'function') activeGeneration.cleanupListeners();
    } catch (_) {}
    activeGeneration = null;
  }

  async function callAI({ systemPrompt, userPrompt, onChunk, onRetry }) {
    stopCurrentGeneration();
    userStoppedFlag = false;
    const maxRetries = Math.max(0, Math.min(2, Number(store.prefs.autoRetryCount ?? 2) || 0));
    let lastErr = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (userStoppedFlag) {
        const ae = new Error('已停止生成');
        ae.name = 'AbortError';
        throw ae;
      }
      if (attempt > 0) {
        const delayMs = attempt === 1 ? 1800 : 3000;
        if (onRetry) onRetry(attempt, maxRetries);
        await new Promise((resolve, reject) => {
          const t = setTimeout(resolve, delayMs);
          activeGeneration = {
            type: 'retry',
            retryTimer: t,
            cancelRetry: () => {
              clearTimeout(t);
              const ae = new Error('已停止生成');
              ae.name = 'AbortError';
              reject(ae);
            }
          };
        });
        if (userStoppedFlag) {
          const ae = new Error('已停止生成');
          ae.name = 'AbortError';
          throw ae;
        }
      }
      try {
        let out = '';
        if (store.apiMode === 'custom') {
          const profile = store.customApis.find(p => p.id === store.activeCustomApiId);
          if (!profile || !profile.baseUrl || !profile.model) {
            throw new Error('请先在「模板与设置」中添加并选中一个完整的副 API 配置');
          }
          out = await callCustomOpenAI(profile, systemPrompt, userPrompt, onChunk);
        } else {
          out = await callMainTavernAPI(systemPrompt, userPrompt, onChunk);
        }
        if (!String(out || '').trim()) {
          throw new Error('模型返回了空内容 (empty response)');
        }
        return out;
      } catch (err) {
        lastErr = err;
        if (attempt < maxRetries && isRetryableApiError(err)) {
          continue;
        }
        throw err;
      }
    }
    throw lastErr || new Error('生成失败');
  }

  async function callMainTavernAPI(systemPrompt, userPrompt, onChunk) {
    const th = getTH();
    if (!th || typeof th.generateRaw !== 'function') {
      throw new Error('未检测到 TavernHelper.generateRaw，请确认已启用新版酒馆助手或切换至自定义副 API');
    }
    const genId = 'nnps_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    let streamedText = '';
    const listeners = [];

    const evOn = WIN.eventOn || window.eventOn || (th && th.eventOn);
    const evOff = WIN.eventRemoveListener || window.eventRemoveListener || (th && th.eventRemoveListener);
    const iframeEv = WIN.iframe_events || window.iframe_events || {};
    if (typeof evOn === 'function' && store.streamEnabled) {
      const incName = iframeEv.STREAM_TOKEN_RECEIVED_INCREMENTALLY || 'js_stream_token_received_incrementally';
      const fullName = iframeEv.STREAM_TOKEN_RECEIVED_FULLY || 'js_stream_token_received_fully';
      const onFull = (text, id) => {
        if (id !== genId) return;
        if (typeof text === 'string' && text.length >= streamedText.length) {
          streamedText = text;
          if (onChunk) onChunk(streamedText);
        }
      };
      const onInc = (delta, id) => {
        if (id !== genId) return;
        if (typeof delta === 'string') {
          streamedText += delta;
          if (onChunk) onChunk(streamedText);
        }
      };
      let subscribed = false;
      try { evOn(fullName, onFull); listeners.push(() => typeof evOff === 'function' && evOff(fullName, onFull)); subscribed = true; } catch (_) {}
      if (!subscribed) {
        try { evOn(incName, onInc); listeners.push(() => typeof evOff === 'function' && evOff(incName, onInc)); } catch (_) {}
      }
    }

    const cleanupListeners = () => {
      while (listeners.length) { try { listeners.pop()(); } catch (_) {} }
    };
    activeGeneration = { type: 'main', genId, cleanupListeners };

    try {
      const res = await th.generateRaw({
        generation_id: genId,
        ordered_prompts: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        should_stream: !!store.streamEnabled,
        should_silence: true
      });
      const finalText = typeof res === 'string'
        ? res
        : (res && (res.text || res.content || res.message)) || streamedText;
      if (onChunk && finalText) onChunk(finalText);
      return finalText;
    } finally {
      cleanupListeners();
      if (activeGeneration && activeGeneration.genId === genId) activeGeneration = null;
    }
  }

  async function callCustomOpenAI(profile, systemPrompt, userPrompt, onChunk) {
    const abortCtrl = new AbortController();
    activeGeneration = { type: 'custom', abortCtrl };
    const endpoint = profile.baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    if (profile.apiKey) headers['Authorization'] = 'Bearer ' + profile.apiKey.trim();

    const body = {
      model: profile.model.trim(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      stream: !!store.streamEnabled
    };
    if (profile.temperature !== '' && profile.temperature != null && !isNaN(Number(profile.temperature))) {
      body.temperature = Number(profile.temperature);
    }
    if (profile.maxTokens && !isNaN(Number(profile.maxTokens))) {
      body.max_tokens = Number(profile.maxTokens);
    }

    try {
      const resp = await WIN.fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body), signal: abortCtrl.signal });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        const e = new Error(`副 API 请求失败 (${resp.status})：${maskSecretText(errText.slice(0, 200))}`);
        e.status = resp.status;
        throw e;
      }
      const ctype = String(resp.headers && resp.headers.get('content-type') || '').toLowerCase();
      if (!store.streamEnabled || !resp.body || (ctype.includes('application/json') && !ctype.includes('event-stream'))) {
        const data = await resp.json();
        const txt = data?.choices?.[0]?.message?.content || '';
        if (onChunk) onChunk(txt);
        return txt;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let rawFallback = '';
      let fullText = '';
      const parseSseLine = (line) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) return;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') return;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed?.choices?.[0]?.delta?.content ?? parsed?.choices?.[0]?.message?.content ?? '';
          if (delta) { fullText += delta; if (onChunk) onChunk(fullText); }
        } catch (_) {}
      };
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunkStr = decoder.decode(value, { stream: true });
        if (rawFallback.length < 200000) rawFallback += chunkStr;
        buffer += chunkStr;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const line of lines) parseSseLine(line);
      }
      const tail = decoder.decode();
      if (tail) { buffer += tail; if (rawFallback.length < 200000) rawFallback += tail; }
      if (buffer.trim()) {
        buffer.split(/\r?\n/).forEach(parseSseLine);
      }
      if (!fullText && rawFallback.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(rawFallback);
          fullText = parsed?.choices?.[0]?.message?.content || '';
          if (fullText && onChunk) onChunk(fullText);
        } catch (_) {}
      }
      return fullText;
    } finally {
      if (activeGeneration && activeGeneration.abortCtrl === abortCtrl) activeGeneration = null;
    }
  }

  async function fetchCustomModelList(baseUrl, apiKey) {
    const cleanUrl = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (!cleanUrl) throw new Error('请先填写 Base URL');
    const headers = {};
    if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey.trim();
    try {
      const resp = await WIN.fetch(cleanUrl + '/models', { headers });
      if (resp.ok) {
        const data = await resp.json();
        const arr = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
        const ids = arr.map(m => typeof m === 'string' ? m : m.id).filter(Boolean).sort();
        if (ids.length) return ids;
      }
    } catch (_) {}
    const th = getTH();
    if (th && typeof th.getModelList === 'function') {
      const res = await th.getModelList({ apiurl: cleanUrl, key: apiKey || '' });
      if (Array.isArray(res) && res.length) return res.map(x => typeof x === 'string' ? x : (x.id || String(x)));
    }
    throw new Error('拉取模型列表失败，请检查 Base URL / API Key 或手动填写模型名');
  }

  // ==================== 运行时状态 ====================

  const uiState = {
    isOpen: false,
    activeTab: 'generate',
    card2Expanded: false,
    moreTargetsOpen: false,
    showOutputDiff: false,
    quickTweakText: '',
    outputUndoStack: [],
    lastTweakBeforeText: '',
    targetType: 'user', // user | auto_plan | worldbook | char | custom_char | world | cameo | multi_anchor | chat_memory | audit
    autoPlanTargets: { user_persona: true, char_card: true, worldbook: true },
    actionMode: 'complete',
    partialEditScope: '', // 局部微调指令（非空时仅改写指定部分）
    selectedFlavors: [],
    customFlavor: '',
    randomGender: '',
    randomEra: '',
    selectedUserTemplate: store.prefs.userTemplateKey || 'user_detailed_yaml',
    selectedCharModules: ['main'],
    selectedWorldModules: ['core', 'worldview'],
    anchorPersonaKey: '',
    selectedRefPersonaKeys: [],
    userRefMode: 'reference', // reference | corresponding | opposite
    userRefOpen: false,
    userRefSearch: '',
    optimizeSourceText: '',
    mountedCharName: '',
    mountedCharText: '',
    mountedCharWbEntries: [],
    multiAnchorSourceText: '',
    multiAnchorMode: 'split_green', // 'split_green' | 'blue_all'
    chatMemRangeMode: 'last20', // 'last10' | 'last20' | 'last30' | 'custom'
    chatMemFrom: 1,
    chatMemTo: 20,
    localFontSeq: 0,
    localFontFamily: '',
    selectObserver: null,
    selectObserverTimer: null,
    chatMemTotalFloors: 0,
    chatMemPreviewText: '',
    chatMemTokens: 0,
    userInputText: '',
    auditSourceText: '',
    auditMode: 'both',
    wbTaskMode: 'optimize', // optimize | expand | corresponding | opposite
    // 世界书选择器
    wbOpen: false,
    wbList: [],
    wbFolders: [],
    hasNingWb: false,
    wbActiveFolder: 'all', // all | fav | uncategorized | <folderId>
    wbLoaded: false,
    wbSearch: '',
    wbEntrySearch: '',
    wbActiveBook: '',
    wbEntriesCache: {},
    wbPreviewUid: '',
    selectedWbEntries: [],
    bubbleSelectedWbEntries: [],
    batchCustomOpen: false,
    personaSearch: '',
    historySearch: '',
    // 角色卡元数据 + 多开场白
    cardMetaOpen: false,
    greetingSceneHint: '',
    genAltGreetings: false,
    // 专属状态栏 & 正则制作
    statusPanelOpen: false,
    statusStyle: 'auto',
    statusFieldsHint: '',
    statusResult: {
      scriptName: '',
      promptRule: '',
      findRegex: '',
      replaceString: '',
      samplePreviewHtml: ''
    },
    cardMeta: {
      name: '',
      creator: '',
      version: '1.0',
      creatorNotes: '',
      firstMes: '',
      alternateGreetings: [],
      tags: ''
    },
    // 输出与专注模式
    focusOutput: false,
    outputText: '',
    singleWbMeta: null, // { title, light, keys, position, role, depth, order }
    retryStatus: '',
    lastError: null, // { summary, hint, rawDetail }
    isGenerating: false,
    generatedPack: [],
    activePackIdx: -1,
    batchEntries: [],
    auditBeforeTokens: 0,
    // v1.5.0 新增运行时状态
    localFontObjectUrl: '',
    localFontLoadedId: '',
    localFontLoading: false,
    sharedFonts: [],
    sharedFontsLoaded: false,
    detectedChar: null,
    historyDiffOpen: false,
    // v1.6.0 访谈共创 / 参考角色卡 / 客串浓缩 / 批量去八股（v1.7.0 自动从本地会话恢复）
    interviewHistory: (() => {
      const s = bubbleSessionsState.sessions.find(x => x.id === bubbleSessionsState.activeId);
      return s && Array.isArray(s.history) ? JSON.parse(JSON.stringify(s.history)) : [];
    })(),
    interviewReplyText: '',
    chatRoomOpen: false,
    chatToolsOpen: false,
    modalExpanded: false,
    editingMsgIdx: -1,
    bubbleMode: (() => {
      const s = bubbleSessionsState.sessions.find(x => x.id === bubbleSessionsState.activeId);
      return (s && s.mode) ? s.mode : 'free';
    })(),
    chatMemo: (() => {
      const s = bubbleSessionsState.sessions.find(x => x.id === bubbleSessionsState.activeId);
      return (s && typeof s.memo === 'string') ? s.memo : '';
    })(),
    chatWindowSize: 10,
    refCharOpen: false,
    refCharName: '',
    refCharText: '',
    cameoSourceName: '',
    cameoSourceText: '',
    cameoRelation: '',
    cameoTargetTokens: '240',
    batchRewriteProgress: '',
    historyDiffIdA: '',
    historyDiffIdB: '',
    // Tab 2
    personaSubTab: 'list',
    expandedPersonaKey: '',
    diffKeyA: '',
    diffKeyB: '',
    // Tab 3
    settingsSubTab: 'api',
    editingApiId: '',
    editingPromptId: store.activePromptId || 'default_general',
    editingTemplateKey: 'user_detailed_yaml',
    includeApiKeyInBackup: false
  };

  // ==================== 提示词构建器 ====================

  function buildBannedRule() {
    const raw = String(store.prefs.bannedWords || '').trim();
    if (!raw) return '';
    return `【🚫 负面禁用提示词（最高优先级避雷铁律）】生成内容的任何位置（标题、设定、描述、开场白、对话等）必须严格遵守以下全部禁用规则，绝不违背：\n${raw}`;
  }

  function formatDisplayLabel(fmt) {
    if (fmt === 'hybrid') return 'MD+YAML+XML';
    if (fmt === 'mimic') return '🪞 模仿原条目';
    if (fmt === 'custom') return '✍️ 自定义格式';
    return '纯 YAML';
  }

  function buildFormatRuleText(hasReferenceText) {
    const fmt = store.prefs.format || 'yaml';
    if (fmt === 'mimic') {
      if (hasReferenceText) {
        return '【输出格式：🪞 1:1 模仿原本条目（最高优先级）】请严格观察并 1:1 复刻本次提供的参考人设/原世界书条目的排版结构、标题符号、缩进层级、键名风格、XML/Markdown 标签及标点习惯。严禁擅自改成其他格式，直接按原条目同款格式输出正文。';
      }
      return '【输出格式】当前未提供可模仿的参考条目，自动采用纯 YAML 格式，使用清晰的 `# >>> 模块名 <<<` 注释分隔，键值工整，禁止包裹多余代码块围栏或解释文字。';
    }
    if (fmt === 'custom') {
      const customText = String(store.prefs.customFormatText || '').trim();
      if (customText) {
        return `【输出格式：✍️ 用户自定义格式（最高优先级）】请严格按照以下用户指定的格式要求或范例骨架输出正文，不要擅自套用其他模板，不要输出多余解释：\n${customText}`;
      }
    }
    if (fmt === 'hybrid') {
      return `【输出格式】${store.templates.hybrid_guide || DEFAULT_TEMPLATES.hybrid_guide}`;
    }
    return '【输出格式】纯 YAML 格式，使用清晰的 `# >>> 模块名 <<<` 注释分隔，键值工整，禁止包裹多余的 Markdown 代码块围栏或解释文字。';
  }

  function buildPromptPair(overrideModule) {
    const activePromptObj = store.prompts.find(p => p.id === store.activePromptId) || store.prompts[0] || DEFAULT_PROMPTS[0];
    const fmt = store.prefs.format || 'yaml';
    const userPronoun = store.prefs.userPronoun || '{{user}}';
    const charRefMode = store.prefs.charRefMode || 'single';
    const isAutoPlan = uiState.targetType === 'auto_plan';
    const rawBatchPref = store.prefs.batchCount;
    const isAutoBatch = isAutoPlan || rawBatchPref === 'auto';
    const batchCount = overrideModule || uiState.targetType === 'audit' || uiState.targetType === 'cameo'
      ? 1
      : (isAutoBatch ? 'auto' : (Number(rawBatchPref) || 1));
    const wbRel = uiState.targetType === 'worldbook' ? uiState.wbTaskMode : (store.prefs.wbRelation || 'context');

    const hasRefForMimic = Boolean(
      uiState.optimizeSourceText.trim() ||
      uiState.selectedWbEntries.length > 0 ||
      uiState.selectedRefPersonaKeys.length > 0 ||
      uiState.anchorPersonaKey
    );
    const formatRule = buildFormatRuleText(hasRefForMimic);

    const xmlTags = store.prefs.xmlTags || {};
    const customXmlKey = uiState.targetType === 'user' ? 'user'
      : (uiState.targetType === 'char' || uiState.targetType === 'custom_char') ? 'char'
      : (uiState.targetType === 'worldbook' || uiState.targetType === 'world') ? 'worldbook' : '';
    const customXmlTag = customXmlKey ? sanitizeXmlTag(xmlTags[customXmlKey]) : '';
    const xmlTagRule = (customXmlTag && uiState.targetType !== 'audit')
      ? (isDynamicXmlTagTemplate(customXmlTag)
          ? `【自定义 XML 动态标签模板铁律】请将「${customXmlTag}」作为外层 XML 标签的**命名模板**：必须把其中的 \`xx\` / \`XX\` 替换为当前条目对应的具体主题词（如外貌、性格、成长经历、关系、世界观等），把其中的 \`char\` 替换为具体角色名（单人卡可用角色本名或 {{char}}，多人卡一律用本名），**严禁把括号里的说明文字或未替换的 xx 原样写进标签中**，最后用生成好的具体标签完整包裹正文（例如 \`<{{user}}外貌设定>...</{{user}}外貌设定>\` 或 \`<角色名的性格设定>...</角色名的性格设定>\`）。`
          : `【自定义 XML 标签头铁律】每条设定正文的最外层**必须使用 \`<${customXmlTag}>\` 与 \`</${customXmlTag}>\` 完整包裹**，不要改用其他外层标签名。`)
      : '';

    const pronounRule = userPronoun === '{{user}}'
      ? '【用户人称锁定】全文指代用户时**必须统一使用 `{{user}}`**，严禁将用户与角色混淆或擅自替用户做决定（防穿皮套铁律）。'
      : `【用户人称锁定】全文指代用户时统一使用「${userPronoun}」，同时严禁将用户与角色混淆或擅自代演用户行为。`;

    const charGender = store.prefs.defaultCharGender || '';
    const genderRules = [];
    if (uiState.targetType !== 'audit') {
      genderRules.push('【{{user}} 性别永久锁定】{{user}} 固定为**女性**（代词「她」），外貌、称呼、互动视角与细节请严格保持女性设定，严禁写成男性或其他性别。');
    }
    if (charGender && (uiState.targetType === 'char' || uiState.targetType === 'custom_char') && !uiState.randomGender.trim()) {
      genderRules.push(`【{{char}} 默认性别】目标角色的默认性别为「${charGender}」（除非用户输入中另有明确说明）。`);
    }
    const genderRule = genderRules.join('\n');

    const apFlagsEarly = uiState.autoPlanTargets || { user_persona: true, char_card: true, worldbook: true };
    const userBoundary = store.prefs.userBoundary || 'no_bond';
    const boundaryRule = (uiState.targetType === 'char' || uiState.targetType === 'custom_char' || uiState.targetType === 'world' || uiState.targetType === 'worldbook' || isAutoPlan)
      ? (userBoundary === 'no_bond'
          ? (isAutoPlan && apFlagsEarly.user_persona
              ? '【{{user}} 无羁绊 / 分卡边界铁律】`user_persona` 卡片照常依据用户想法完整写出 {{user}} 设定；仅在 `char_card` 与 `worldbook` 卡片中保持角色此前与 {{user}} 互不相识，不预设双方关系与过往，也不替 {{user}} 说话或做动作。'
              : '【{{user}} 无羁绊 / 严禁预设铁律】当前为「不认识 {{user}}」版本：角色此前与 {{user}} 互不相识，**严禁**在设定、过往或关系中给 {{user}} 捏造任何性格、外貌、背景、身份或情绪态度，也严禁替 {{user}} 说话或做动作，请完全留白供进酒馆后自然相识。')
          : userBoundary === 'with_bond'
            ? '【{{user}} 有羁绊 / 严禁乱改铁律】当前为「认识 {{user}}（有羁绊）」版本：可以围绕双方关系写羁绊与相处互动，但**只能严格依据本次提供的 {{user}} 设定内容**，严禁擅自篡改或脑补未提及的 {{user}} 性格、外貌、身份与过往，严禁代演 {{user}}。'
            : '【{{user}} 剧本共创模式】允许围绕剧情与角色关系为 {{user}} 安排契合的身份与羁绊定位，但仍须尊重 {{user}} 主体性，禁止代演 {{user}} 对话与心理。')
      : '';

    const charRefRule = (uiState.targetType === 'char' || uiState.targetType === 'custom_char' || uiState.targetType === 'world' || uiState.targetType === 'worldbook' || isAutoPlan)
      ? (charRefMode === 'multi'
          ? '【多人卡/模拟器指代铁律】当前为多人卡/模拟器场景，**严禁在任何地方出现 `{{char}}` 宏占位符**！所有角色必须一律使用各自的具体姓名或明确称呼指代，防止卡片名称串台。'
          : '【单人卡指代规则】当前为单人卡，指代主角时可使用角色本名或 `{{char}}`，前后统一不混淆。')
      : '';

    const wbLightPref = store.prefs.wbLightPref || 'auto';
    const lightDirective = wbLightPref === 'blue'
      ? 'LIGHT 必须填 blue（蓝灯常驻）'
      : wbLightPref === 'green'
        ? 'LIGHT 必须填 green（绿灯关键词触发）'
        : 'LIGHT 由你根据条目重要性自动判断（核心常驻填 blue，按场景/词触发填 green）';
    const keysDirective = 'KEYS 必填！提供 3～8 个精准触发关键词（英文逗号分隔）。【⚠️ 绿灯触发词铁律】若本条为绿灯（green），**严禁**填入 `{{user}}`、`{{char}}`、主角本名或“你/我/他/她/大家”这类每轮对话都会出现的高频泛词（否则绿灯会变成常驻狂烧 Token！）；绿灯 KEYS 必须只填**聊到该具体主题/地点/物品/配角/事件时才会出现的专属触发词**（例如聊公寓填 `公寓, 合租, 钥匙, 客厅`；聊前任填 `前任, 分手, 旧照片`）。蓝灯（blue）常驻条目可填主题与检索词方便后续切换。';
    const placementDirective = store.prefs.wbAutoPlacement !== false
      ? `POSITION 与 ROLE、DEPTH、ORDER 由你智能分配：
- **凡是 {{user}} 人设或与 {{user}} 强相关的设定条目**，POSITION 必须填 \`at_depth\` 且 ROLE 必须填 \`user\`（绑定在用户侧），DEPTH 建议 1～3；
- 普通世界观/大背景/基础规则：POSITION 填 \`before_char\`、ROLE 填 \`system\`、ORDER 建议 100～199；
- 角色核心或扩展模块：POSITION 填 \`after_char\` 或 \`before_char\`、ROLE 填 \`system\`、ORDER 建议 200～399；
- 需要强生效的互动/状态细节：POSITION 填 \`at_depth\`、ROLE 填 \`system\`（或 \`user\`）、DEPTH 建议 1～4、ORDER 建议 400～599。`
      : '';

    const apFlags = uiState.autoPlanTargets || { user_persona: true, char_card: true, worldbook: true };
    const apAllowed = [];
    if (apFlags.user_persona) apAllowed.push('user_persona（{{user}} 个人人设）');
    if (apFlags.char_card) apAllowed.push('char_card（{{char}} 角色卡主设定）');
    if (apFlags.worldbook) apAllowed.push('worldbook（配套独立世界书条目，自动配蓝绿灯与精准触发词）');
    if (!apAllowed.length) apAllowed.push('worldbook（配套独立世界书条目，自动配蓝绿灯与精准触发词）');

    let batchRule = '';
    if (isAutoPlan) {
      batchRule = `【🧩 想法自动规划分条输出格式（严格遵守）】请先通读用户的零散长想法，按模块独立性自主规划拆分（通常 2～8 条），**只产出用户允许的归属类型**：${apAllowed.join('、')}。
【合理分工铁律】
- 严禁把同一份设定既塞进角色卡/人设又重复抄进世界书！核心骨架进 user_persona / char_card，配角 NPC、独立地点、专项背景、过往事件或关系细节拆成独立的 worldbook 条目。
- 每条必须严格用以下边界包裹，并在首行标明 DEST，不要在边界外输出多余解释：
===ENTRY_START===
DEST: <user_persona | char_card | worldbook>
TITLE: <简短有活人感的条目标题>
LIGHT: <blue 或 green；仅 worldbook 生效，${lightDirective}；人设/角色卡可留空>
KEYS: <仅 worldbook 生效；${keysDirective}>
POSITION: <before_char / after_char / at_depth>
ROLE: <system / user / assistant>
DEPTH: <整数，如 2 或 4>
ORDER: <整数，如 100、200、350>
CONTENT:
<该条目的完整设定正文>
===ENTRY_END===
${placementDirective}`;
    } else if (batchCount === 'auto') {
      batchRule = `【🤖 智能自动分条输出格式（严格遵守）】请根据用户输入的信息量与模块独立性，自主决定最合理的拆分数（通常 2～8 条），每个独立人物/地点/关系/背景单独成条，既不硬凑废话、也不把无关设定塞成一大坨。每条必须严格用以下边界包裹，不要在边界外输出多余说明：
===ENTRY_START===
TITLE: <简短清晰的条目标题>
LIGHT: <blue 或 green；${lightDirective}>
KEYS: <${keysDirective}>
POSITION: <before_char / after_char / at_depth>
ROLE: <system / user / assistant>
DEPTH: <整数，如 2 或 4>
ORDER: <整数，如 100、200、350>
CONTENT:
<该条目的完整设定正文>
===ENTRY_END===
${placementDirective}`;
    } else if (batchCount > 1) {
      batchRule = `【批量多条目输出格式（严格遵守）】本次需要一次性输出 **${batchCount} 条** 彼此独立、可直接分别写入世界书的完整设定条目。每条必须严格用以下边界包裹，不要在边界外输出多余说明：
===ENTRY_START===
TITLE: <简短清晰的条目标题>
LIGHT: <blue 或 green；${lightDirective}>
KEYS: <${keysDirective}>
POSITION: <before_char / after_char / at_depth>
ROLE: <system / user / assistant>
DEPTH: <整数，如 2 或 4>
ORDER: <整数，如 100、200、350>
CONTENT:
<该条目的完整设定正文>
===ENTRY_END===
${placementDirective}`;
    } else if (uiState.targetType !== 'audit' && (store.prefs.wbAutoPlacement !== false || store.prefs.wbAlwaysKeys !== false)) {
      batchRule = `【世界书元数据头（严格遵守）】请在正式设定正文的最前面先输出以下轻量元数据头，方便插件自动填入世界书参数（正文写在 ===WB_CONTENT=== 之后，不要加多余解释）：
===WB_META===
TITLE: <简短清晰的条目标题>
LIGHT: <blue 或 green；${lightDirective}>
KEYS: <${keysDirective}>
POSITION: <before_char / after_char / at_depth>
ROLE: <system / user / assistant>
DEPTH: <整数，如 2 或 4>
ORDER: <整数，如 100、200、350>
===WB_CONTENT===
<完整设定正文>
${placementDirective}`;
    }

    const flavorTexts = uiState.selectedFlavors
      .map(id => FLAVOR_OPTIONS.find(f => f.id === id))
      .filter(Boolean)
      .map(f => `${f.label}（${f.desc}）`);
    if (uiState.customFlavor.trim()) flavorTexts.push(uiState.customFlavor.trim());
    const flavorBlock = flavorTexts.length
      ? `【风味与叙事基调】请将以下风味自然融入人物性格、过往与互动张力中：${flavorTexts.join('；')}。`
      : '';

    let wbContextBlock = '';
    if (uiState.selectedWbEntries.length) {
      const relIntro = wbRel === 'corresponding'
        ? '【世界书条目衍生模式：生成对应的 / 配套条目】请紧扣下方所选参考条目的世界观、结构风格与逻辑脉络，创作与之**一一对应、配套互补或平行呼应**的新设定条目。'
        : wbRel === 'opposite'
          ? '【世界书条目衍生模式：生成相反的 / 对立反转条目】请以下方所选参考条目为镜像锚点，创作与之**立场相反、气质反转、结局对立或完全镜像对照**的新设定条目，形成强烈反差张力。'
          : wbRel === 'expand'
            ? '【世界书条目扩写模式】请基于下方所选世界书条目，保持原有设定逻辑与红线不变，补全更细腻的行为细节、互动触发点与场景质感。'
            : wbRel === 'optimize' && uiState.targetType === 'worldbook'
              ? '【世界书条目精修优化模式】请优化下方所选世界书条目的结构清晰度、信息密度与语言质感，去掉冗余废话，保留所有核心设定与约束。'
              : '【参考世界书背景条目】';
      wbContextBlock = relIntro + '\n' + uiState.selectedWbEntries
        .map(e => `--- [${e.book} / ${e.name}] ---\n${e.content}`)
        .join('\n\n');
    }

    const partialRule = uiState.partialEditScope.trim()
      ? `【✂️ 局部微调铁律】本次只需要修改/重写「${uiState.partialEditScope.trim()}」这一部分，原文中其他未提及的模块、数值、性格与红线必须**原封不动保留**，禁止擅自大改其他部分！`
      : '';


    const headcanonMode = store.prefs.headcanonMode || 'strict';
    const headcanonRule = uiState.targetType === 'audit' ? '' : (
      headcanonMode === 'strict'
        ? '【🔒 严禁私设铁律（最高优先级）】你只能整理、结构化、润色用户明确给出的信息以及访谈问答中确认的内容。**严禁**自行编造任何未提及的私设（包括但不限于原生家庭创伤、童年阴影、前任、疤痕、隐藏身份、特定爱好、口癖、外貌细节或额外NPC）！用户未提供的字段请直接省略或留 `[待定]`，宁可留白绝不瞎编。'
        : headcanonMode === 'light'
          ? '【⚖️ 轻度润色模式】允许补充自然流畅的衔接措辞和贴合日常的小细节，但**严禁**新增核心人设标签、重大过往经历、隐藏身份或未提及的新人物。'
          : '【🎨 自由扩写模式】允许围绕用户关键词进行有张力的原创延展与立体补全，但须避免俗套模板。'
    );

    const headingStyle = store.prefs.headingStyle || 'auto';
    const headingStyleRule = uiState.targetType === 'audit' ? '' : (
      headingStyle === 'minimal'
        ? '【🏷️ 标题命名风格：简约直白】所有分节/栏目标题必须简短干脆（如：`基本档案`、`家庭背景`、`朋友`、`同学`、`日常习惯`、`底线`），**严禁**出现“XX的社交圈”“XX的过往经历”“关于XX的一切”这类土味冗长标题头。'
        : headingStyle === 'cute'
          ? '【🏷️ 标题命名风格：灵动可爱】所有分节/栏目标题采用鲜活、带对话感的可爱短句（如：`你要知道我的家庭？`、`对，这是我的朋友`、`偷偷记下来的小习惯`），自然有活人感，**严禁**“XX的社交圈”这类死板标题头。'
          : headingStyle === 'wicked'
            ? '【🏷️ 标题命名风格：恶劣毒舌】所有分节/栏目标题带尖锐、冷嘲、危险或恶劣张力（如：`算不上体面的家底`、`各怀鬼胎的熟人`、`碰了就翻脸的雷区`），**严禁**平庸土味标题头。'
            : headingStyle === 'mimic_ref'
              ? '【🏷️ 标题命名风格：模仿参考角色卡】请严格观察下方 `<style_reference_only>` 参考角色卡的栏目/标题起名方式并 1:1 沿用同款命名风格；严禁土味“XX的社交圈”式标题。'
              : '【🏷️ 标题命名风格：贴合人设自由发挥】请根据当前角色本身的性格气质与世界观来起自然有活人感的栏目标题，**严禁**出现“XX的社交圈”“XX的过往经历”“XX的内心世界”这类土味公式化标题头。'
    );

    const activeToneObjs = (store.prefs.toneTags || [])
      .map(id => TONE_TAG_OPTIONS.find(t => t.id === id))
      .filter(Boolean);
    const edgeBoostRule = (activeToneObjs.length && uiState.targetType !== 'audit')
      ? '【🎭 风格基调强化（多选融合）】请将以下基调自然融入角色性格、说话方式与互动张力中：\n' +
        activeToneObjs.map(t => `- ${t.label}：${t.prompt}`).join('\n')
      : '';

    const punctuationRule = uiState.targetType === 'audit' ? '' : '【标点与活人感】请合理使用中文标点（逗号、句号、问号、顿号自然断句），**严禁**滥用破折号、省略号和感叹号堆砌，保持干净自然的真人表达质感。';

    const refCharBlock = (uiState.refCharText || '').trim()
      ? `<style_reference_only>
【⚠️ 仅作排版、结构、起名方式与文风范本——严禁抄袭内容！】
以下是一张参考角色卡${uiState.refCharName ? `（${uiState.refCharName}）` : ''}。请你**只学习它的字段结构、标题起名风格、文风节奏与详略比例**；**绝对禁止**照搬或混入其中的任何人名、身份、背景、外貌、台词或设定细节！
${uiState.refCharText.trim()}
</style_reference_only>`
      : '';

    const interviewBlock = (uiState.actionMode === 'interview' && (uiState.interviewHistory.length || (uiState.chatMemo && uiState.chatMemo.trim())))
      ? [
          '【🎙️ 访谈共创已确认问答记录（最高事实依据，必须严格落实）】',
          (uiState.chatMemo && uiState.chatMemo.trim()) ? `【前文压缩备忘（长期锁定共识）】\n${uiState.chatMemo.trim()}` : '',
          uiState.interviewHistory.map(m => `${m.role === 'ai' ? '泡泡提问' : '用户回答'}：\n${m.text}`).join('\n\n')
        ].filter(Boolean).join('\n\n')
      : '';

    const systemPrompt = [
      activePromptObj.systemPrompt,
      formatRule,
      xmlTagRule,
      pronounRule,
      genderRule,
      boundaryRule,
      charRefRule,
      headcanonRule,
      headingStyleRule,
      edgeBoostRule,
      punctuationRule,
      buildBannedRule(),
      partialRule,
      batchRule
    ].filter(Boolean).join('\n\n');

    const parts = [];


    // 角色卡浓缩为客串/配角世界书条目
    if (uiState.targetType === 'cameo') {
      const targetTok = Number(uiState.cameoTargetTokens) || 240;
      parts.push(`【任务类型】将一张完整角色卡浓缩为「绿灯客串/配角世界书条目」（目标约 ${targetTok} Token）`);
      parts.push(`【浓缩铁律】
1. 必须输出为 **🟢 绿灯条目（LIGHT: green）**，KEYS 只填该客串角色的名字、小名、绰号或专属称谓（严禁填 {{user}}/{{char}} 或泛词），确保平时不占上下文、剧情提到他时才精准激活。
2. 结构精炼为两部分：①「基础档案骨架」（身份、外貌辨识点、核心性格、说话方式与雷点，砍掉冗长开场白、无关过往与废话描写）；②「与主角及 {{user}} 的关系锚点」（明确立场、称呼与相处态度）。
3. 严禁喧宾夺主覆盖当前主角色卡，严禁额外脑补原卡没有的私设。`);
      if (uiState.cameoRelation.trim()) {
        parts.push(`【指定关系锚点（必须精准融入）】
${uiState.cameoRelation.trim()}`);
      } else {
        parts.push('【指定关系锚点】未预设已有羁绊，按初次见面/客串出场处理。');
      }
      if (flavorBlock) parts.push(flavorBlock);
      parts.push(`【待浓缩的原角色卡设定${uiState.cameoSourceName ? ` · ${uiState.cameoSourceName}` : ''}】
${uiState.cameoSourceText.trim() || '（请基于用户补充要求生成）'}`);
      if (uiState.userInputText.trim()) parts.push(`【额外精简要求】
${uiState.userInputText.trim()}`);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    // 单独调整世界书模式（不绑定 user）
    if (uiState.targetType === 'worldbook') {
      const taskLabel = {
        optimize: '精修与结构优化所选世界书条目',
        expand: '扩写补全所选世界书条目细节',
        corresponding: '参考所选世界书条目生成对应/配套条目',
        opposite: '参考所选世界书条目生成相反/对立条目'
      }[uiState.wbTaskMode] || '调整世界书条目';
      parts.push(`【任务类型】独立世界书条目调整：${taskLabel}${batchCount === 'auto' ? '（自动分条输出多条独立条目）' : (batchCount > 1 ? `（一次性输出 ${batchCount} 条独立条目）` : '')}`);
      if (flavorBlock) parts.push(flavorBlock);
      if (wbContextBlock) parts.push(wbContextBlock);
      if (uiState.optimizeSourceText.trim()) parts.push(`【手动粘贴的世界书条目原文】\n${uiState.optimizeSourceText.trim()}`);
      if (uiState.userInputText.trim()) parts.push(`【具体修改/衍生要求】\n${uiState.userInputText.trim()}`);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    if (uiState.targetType === 'audit') {
      const modeDesc = uiState.auditMode === 'check'
        ? '仅做【矛盾性排查】：逐条列出年龄/时间线/称呼/性格/互动红线等逻辑冲突与具体修改建议。'
        : uiState.auditMode === 'compress'
          ? '仅做【重复内容瘦身】：合并语义重复的条目与废话修饰，在完整保留核心设定与所有红线的前提下最大化压缩 Token，并直接输出精简后的完整设定。'
          : '先给出简明【矛盾排查报告】（列出发现的时间线/年龄/性格/红线冲突点，若无冲突说明“未发现明显矛盾”），随后用 `=== 瘦身优化版 ===` 分隔并输出去重压缩、修正矛盾后的完整设定。';
      parts.push(`【任务类型】人设/世界书矛盾排查与 Token 瘦身\n【执行要求】${modeDesc}`);
      if (uiState.userInputText.trim()) parts.push(`【补充说明】\n${uiState.userInputText.trim()}`);
      if (wbContextBlock) parts.push(wbContextBlock);
      parts.push(`【待检查的设定原文】\n${uiState.auditSourceText.trim() || '（未粘贴原文，请仅基于上方所选世界书条目检查）'}`);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    if (uiState.targetType === 'custom_char') {
      const personas = getUserPersonas();
      const anchor = personas.find(p => p.key === uiState.anchorPersonaKey);
      const anchorText = anchor ? anchor.description : uiState.optimizeSourceText.trim();
      const depthMap = { detailed: '完整详细版', moderate: '适中标准版', concise: '精简紧凑版' };
      parts.push(`【任务类型】以 {{user}} 人设为锚点，反向定制专属角色卡${batchCount === 'auto' ? '（自动分条输出多条独立设定）' : (batchCount > 1 ? `（一次生成 ${batchCount} 个不同方向方案）` : '')}`);
      parts.push(`【定制要求】量身设计能与 {{user}} 产生极佳互动张力或互补化学反应的专属角色，且**绝对不可违背 {{user}} 的任何禁忌红线**。`);
      parts.push(`【设定体量】${depthMap[store.prefs.charDepth] || depthMap.moderate}${store.prefs.targetTokens ? `，目标约 ${store.prefs.targetTokens} 字/Token` : ''}`);
      const cqDiffCustom = store.prefs.conquestDifficulty || '';
      if (cqDiffCustom || uiState.selectedCharModules.includes('affection') || uiState.selectedCharModules.includes('extra') || (overrideModule && (overrideModule.id === 'affection' || overrideModule.id === 'extra'))) {
        parts.push(`【攻略难度与分阶段好感表现】${cqDiffCustom ? `攻略难度设定为「${cqDiffCustom}」。` : ''}请包含清晰的攻略难度说明、核心软肋/加分点与踩雷减分点，并细化不同好感阶段（0-20 陌生防备 / 21-45 试探松动 / 46-70 动心偏爱 / 71-90 深爱占有 / 91-100 彻底沦陷）的心理态度、肢体边界、称呼变化与典型说话风格。`);
      }
      if (flavorBlock) parts.push(flavorBlock);
      if (overrideModule) {
        const bRule = MODULE_BOUNDARY_RULES[overrideModule.id] || '【职责边界】仅写当前模块专属内容，严禁复述其他模块已写事实。';
        parts.push(`【当前分步生成模块】专门编写「${overrideModule.label}」模块（建议标签：<${overrideModule.tag}>）。\n${bRule}\n【长输入拆料铁律】如果用户的输入同时包含了背景、经历、家庭等多项内容，你本次**只提取与「${overrideModule.label}」直接相关的那一部分**，其余内容留给对应模块！`);
        if (uiState.generatedPack.length) {
          parts.push(`<already_written_do_not_repeat>\n以下模块已经写完，**严禁重复复述其中任何事实、家庭介绍或经历**，本次只补新维度：\n${uiState.generatedPack.map(m => `--- [${m.title}] ---\n${m.content}`).join('\n\n')}\n</already_written_do_not_repeat>`);
        }
      } else {
        parts.push(`【参考结构模板】\n${store.templates.char_card_yaml || DEFAULT_TEMPLATES.char_card_yaml}`);
      }
      if (anchorText) parts.push(`【锚点 {{user}} 人设】\n${anchorText}`);
      if (refCharBlock) parts.push(refCharBlock);
      if (interviewBlock) parts.push(interviewBlock);
      if (uiState.userInputText.trim()) parts.push(`【额外脑洞/偏好补充】\n${uiState.userInputText.trim()}`);
      if (wbContextBlock) parts.push(wbContextBlock);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    if (isAutoPlan) {
      parts.push(`【任务类型】长文本想法自动规划分条拆写（允许产出：${apAllowed.join(' / ')}）`);
      if (flavorBlock) parts.push(flavorBlock);
      if (refCharBlock) parts.push(refCharBlock);
      if (interviewBlock) parts.push(interviewBlock);
      if (uiState.userInputText.trim()) {
        parts.push(`【用户的完整想法与零散设定】\n${uiState.userInputText.trim()}`);
      } else {
        parts.push('【用户的完整想法与零散设定】\n（请结合已挂载的角色/世界书上下文规划拆分）');
      }
      if (wbContextBlock) parts.push(wbContextBlock);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    if (uiState.targetType === 'user') {
      const tplContent = getTemplateContentByKey(uiState.selectedUserTemplate);
      if (uiState.actionMode === 'complete') {
        parts.push(`【任务类型】生成新的 {{user}} 个人人设${batchCount === 'auto' ? '（自动分条输出多条独立设定）' : (batchCount > 1 ? `（一次性输出 ${batchCount} 条不同切面或变体条目）` : '')}`);
      } else if (uiState.actionMode === 'optimize') {
        parts.push('【任务类型】优化现有 {{user}} 人设（提升结构清晰度、细节质感与可玩性）');
      } else {
        parts.push(`【任务类型】随机盲盒生成${batchCount === 'auto' ? '多份风格各异的（自动分条）' : (batchCount > 1 ? ` ${batchCount} 份风格各异的` : '一份')}鲜活立体的女性 {{user}} 个人人设`);
        if (uiState.randomEra.trim()) parts.push(`【随机筛选条件】时代/背景：${uiState.randomEra.trim()}`);
      }
      const refPersonas = uiState.selectedRefPersonaKeys.length
        ? getUserPersonas().filter(p => uiState.selectedRefPersonaKeys.includes(p.key))
        : [];
      const keepStr = String(store.prefs.mustKeepFields || '').trim();
      if (keepStr && (refPersonas.length || uiState.actionMode === 'optimize')) {
        parts.push(`【🔒 必须原样保留铁律（绝对禁止篡改）】本次改写、融合或写相反版本时，以下设定项必须**100% 原封不动照搬保留原文内容**，严禁修改数值、改写、删除或重新编造：${keepStr}！（即使要求写相反性格或切换身份，这些锁定项也必须一字不差保留！）`);
      }
      if (refPersonas.length) {
        const refModeDesc = uiState.userRefMode === 'opposite'
          ? '【参考方式：⚡ 写相反 / 反差镜像】请以下方所选 {{user}} 人设为镜像锚点，把未锁定的性格、处事风格或身份气质写得**明显相反/强烈反差**；但上方「必须原样保留」的设定必须 100% 照搬不改！'
          : uiState.userRefMode === 'corresponding'
            ? '【参考方式：🔗 写对应 / 平行版本】请基于下方所选 {{user}} 人设的底色与生活习惯，延展出一份**对应/平行世界观或不同阶段**的新版本，并严格保留所有锁定项。'
            : '【参考方式：📖 普通参考 / 融合优化】请综合参考下方所选的多份 {{user}} 人设，按用户要求进行融合、改写或优化，并严格保留所有锁定项。';
        parts.push(refModeDesc + '\n' + refPersonas.map(p => `--- [参考人设: ${formatPersonaLabel(p)}] ---\n${p.description || '（空白）'}`).join('\n\n'));
      }
      if (flavorBlock) parts.push(flavorBlock);
      if (tplContent && !uiState.partialEditScope.trim()) parts.push(`【严格参考以下通用字段骨架（按需填充，切勿照抄占位符）】\n${tplContent}`);
      if (uiState.actionMode === 'optimize' && uiState.optimizeSourceText.trim()) {
        parts.push(`【现有 {{user}} 人设原文】\n${uiState.optimizeSourceText.trim()}`);
      }
      if (refCharBlock) parts.push(refCharBlock);
      if (interviewBlock) parts.push(interviewBlock);
      if (uiState.userInputText.trim()) parts.push(`【用户输入的关键词/需求】\n${uiState.userInputText.trim()}`);
      if (wbContextBlock) parts.push(wbContextBlock);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    if (uiState.targetType === 'char') {
      const depthMap = { detailed: '完整详细版', moderate: '适中标准版', concise: '精简紧凑版' };
      const cqDiff = store.prefs.conquestDifficulty || '';
      if (overrideModule) {
        const bRule = MODULE_BOUNDARY_RULES[overrideModule.id] || '【职责边界】仅写当前模块专属内容，严禁复述其他模块已写事实。';
        parts.push(`【任务类型】分步扩展 {{char}} 世界书模块：${overrideModule.label}（建议标签 <${overrideModule.tag}>）\n${bRule}\n【长输入拆料铁律】即使用户输入同时混写了背景、家庭、经历等多块内容，本次**只摘取与「${overrideModule.label}」直接相关的部分**，其余严禁混入！`);
        if (overrideModule.id === 'affection' || overrideModule.id === 'extra') {
          parts.push(`【攻略难度与分阶段好感要求】${cqDiff ? `攻略难度设定为「${cqDiff}」。` : ''}请写出攻略难度评定、核心攻略切入点与踩雷扣分项，并分阶段（0-20 陌生防备 / 21-45 试探松动 / 46-70 动心偏爱 / 71-90 深爱占有 / 91-100 彻底沦陷）细化该角色的心理态度、肢体边界、称呼变化与典型台词风格。`);
        }
        if (uiState.generatedPack.length) {
          parts.push(`<already_written_do_not_repeat>\n以下模块已经落盘完成，**严禁在当前模块中重复复述已写过的家庭、背景或经历**，只补充新维度：\n${uiState.generatedPack.map(m => `--- [${m.title}] ---\n${m.content}`).join('\n\n')}\n</already_written_do_not_repeat>`);
        }
      } else {
        const actionDesc = uiState.actionMode === 'optimize' ? '优化/重塑现有角色卡设定'
          : uiState.actionMode === 'random' ? '随机盲盒生成原创角色卡'
          : uiState.actionMode === 'interview' ? '基于访谈问答定稿生成角色卡' : '根据关键词/梗概补全生成角色卡';
        if (uiState.selectedCharModules.length > 1) {
          parts.push(`${MODULE_BOUNDARY_RULES.main}\n【多模块防串味铁律】当前已勾选多个分步模块，本次主卡**严禁把家庭名单、成长时间线等后续模块的内容全塞进主卡**，保持结构干净清爽！`);
        }
        parts.push(`【任务类型】${actionDesc}${batchCount === 'auto' ? '（自动分条输出多条独立设定/配套世界书条目）' : (batchCount > 1 ? `（一次性输出 ${batchCount} 条独立设定/配套世界书条目）` : '')}`);
        parts.push(`【设定体量】${depthMap[store.prefs.charDepth] || depthMap.moderate}${store.prefs.targetTokens ? `，目标约 ${store.prefs.targetTokens} 字/Token` : ''}`);
        if (cqDiff || uiState.selectedCharModules.includes('affection') || uiState.selectedCharModules.includes('extra')) {
          parts.push(`【攻略难度与分阶段好感表现】${cqDiff ? `攻略难度设定为「${cqDiff}」。` : ''}请在设定中纳入攻略难度、核心加分/雷区以及不同好感阶段（陌生/松动/动心/深爱/沦陷）的差异化态度、称呼与互动边界。`);
        }
        if (uiState.actionMode === 'random') {
          const filters = [];
          if (uiState.randomGender.trim()) filters.push(`性别倾向：${uiState.randomGender.trim()}`);
          if (uiState.randomEra.trim()) filters.push(`时代/世界观：${uiState.randomEra.trim()}`);
          if (filters.length) parts.push(`【随机条件】${filters.join('；')}`);
        }
        if (!uiState.partialEditScope.trim()) parts.push(`【参考结构模板】\n${store.templates.char_card_yaml || DEFAULT_TEMPLATES.char_card_yaml}`);
      }
      if (flavorBlock) parts.push(flavorBlock);
      if (uiState.actionMode === 'optimize' && uiState.optimizeSourceText.trim()) parts.push(`【现有角色设定原文】\n${uiState.optimizeSourceText.trim()}`);
      if (refCharBlock) parts.push(refCharBlock);
      if (interviewBlock) parts.push(interviewBlock);
      if (uiState.userInputText.trim()) parts.push(`【灵感/关键词/要求】\n${uiState.userInputText.trim()}`);
      if (wbContextBlock) parts.push(wbContextBlock);
      return { systemPrompt, userPrompt: parts.join('\n\n') };
    }

    // 大世界
    if (overrideModule) {
      const bRule = MODULE_BOUNDARY_RULES[overrideModule.id] || '【职责边界】仅写当前模块专属内容，严禁复述其他模块已写事实。';
      parts.push(`【任务类型】分步生成大世界世界书模块：${overrideModule.label}（请使用 <${overrideModule.tag}> 标签包裹）\n${bRule}`);
      if (uiState.generatedPack.length) {
        parts.push(`<already_written_do_not_repeat>\n以下模块已经写完，严禁重复复述：\n${uiState.generatedPack.map(m => `--- [${m.title}] ---\n${m.content}`).join('\n\n')}\n</already_written_do_not_repeat>`);
      }
    } else {
      parts.push(`【任务类型】${uiState.actionMode === 'random' ? '随机盲盒生成' : uiState.actionMode === 'optimize' ? '优化重塑' : '补全生成'}大世界/模拟器设定${batchCount === 'auto' ? '（自动分条输出多条独立世界书模块）' : (batchCount > 1 ? `（一次性输出 ${batchCount} 条独立世界书模块）` : '')}`);
      if (!uiState.partialEditScope.trim()) parts.push(`【参考结构模板】\n${store.templates.grand_world_xml || DEFAULT_TEMPLATES.grand_world_xml}`);
    }
    if (flavorBlock) parts.push(flavorBlock);
    if (uiState.actionMode === 'optimize' && uiState.optimizeSourceText.trim()) parts.push(`【现有世界观原文】\n${uiState.optimizeSourceText.trim()}`);
    if (refCharBlock) parts.push(refCharBlock);
    if (interviewBlock) parts.push(interviewBlock);
    if (uiState.userInputText.trim()) parts.push(`【世界观梗概/需求】\n${uiState.userInputText.trim()}`);
    if (wbContextBlock) parts.push(wbContextBlock);
    return { systemPrompt, userPrompt: parts.join('\n\n') };
  }

  function getTemplateContentByKey(key) {
    if (key === 'user_extension') {
      return `# >>> 专项扩展设定: <主题名> <<<\n# 仅围绕单一维度（如校园日常/职场线/特殊习惯/某段关系）补充细节，不重复基础档案`;
    }
    if (store.templates && store.templates[key]) return store.templates[key];
    const custom = store.customTemplates.find(t => t.id === key);
    return custom ? custom.content : '';
  }

  // ==================== 样式注入 ====================

  const STYLE_ID = 'nnps-studio-style-v1';

  function injectStyles() {
    let el = DOC.getElementById(STYLE_ID);
    if (el) el.remove();
    el = DOC.createElement('style');
    el.id = STYLE_ID;
    el.textContent = `
      #nnps-overlay {
        --nnps-bg: rgba(20, 22, 30, var(--nnps-glass-opacity, 0.72));
        --nnps-surface: rgba(255, 255, 255, 0.06);
        --nnps-surface-2: rgba(255, 255, 255, 0.10);
        --nnps-border: rgba(255, 255, 255, 0.14);
        --nnps-text: #f3f4f8;
        --nnps-muted: rgba(235, 238, 248, 0.65);
        --nnps-accent: #f48fb1;
        --nnps-accent-2: #ce93d8;
        --nnps-accent-bg: rgba(244, 143, 177, 0.18);
        --nnps-danger: #ff6b81;
        --nnps-success: #4cd964;
        --nnps-ok: #4cd964;
        --nnps-warn: #f5b942;
        --nnps-shadow: 0 24px 64px rgba(0, 0, 0, 0.48);
        --nnps-blur: blur(var(--nnps-glass-blur, 18px)) saturate(160%);
        --nnps-input-bg: rgba(0, 0, 0, 0.28);

        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99990;
        display: none;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        padding: max(12px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(12px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
        background: rgba(8, 10, 16, 0.45);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
        color: var(--nnps-text);
        box-sizing: border-box !important;
      }
      #nnps-overlay.open { display: flex !important; }
      :where(#nnps-overlay button) {
        appearance: none;
        -webkit-appearance: none;
        background: var(--nnps-surface);
        color: var(--nnps-text);
        font: inherit;
      }
      .nnps-mobile-sticky-bar {
        position: sticky;
        bottom: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        margin: 8px -14px -14px -14px;
        background: var(--nnps-bg);
        backdrop-filter: var(--nnps-blur);
        -webkit-backdrop-filter: var(--nnps-blur);
        border-top: 1px solid var(--nnps-border);
      }

      #nnps-overlay[data-theme="dark"] {
        --nnps-bg: #14161c;
        --nnps-surface: #1e212b;
        --nnps-surface-2: #282c38;
        --nnps-border: rgba(255, 255, 255, 0.10);
        --nnps-text: #eef0f6;
        --nnps-muted: #98a0b3;
        --nnps-input-bg: #101218;
        --nnps-blur: none;
      }
      #nnps-overlay[data-theme="light"] {
        --nnps-bg: #f7f3ec;
        --nnps-surface: #ffffff;
        --nnps-surface-2: #efe9df;
        --nnps-border: rgba(60, 48, 36, 0.14);
        --nnps-text: #2c2520;
        --nnps-muted: #766a5e;
        --nnps-accent: #c95b80;
        --nnps-accent-2: #8e5cb5;
        --nnps-accent-bg: rgba(201, 91, 128, 0.12);
        --nnps-input-bg: #fcfaf6;
        --nnps-blur: none;
        --nnps-shadow: 0 18px 48px rgba(44, 37, 32, 0.18);
      }
      #nnps-overlay[data-theme="glass-ice"] {
        --nnps-bg: linear-gradient(145deg, rgba(214, 236, 255, 0.62), rgba(186, 220, 252, 0.52));
        --nnps-surface: rgba(255, 255, 255, 0.44);
        --nnps-surface-2: rgba(255, 255, 255, 0.62);
        --nnps-border: rgba(255, 255, 255, 0.68);
        --nnps-text: #162a42;
        --nnps-muted: #476584;
        --nnps-accent: #2e77c9;
        --nnps-accent-2: #5b8def;
        --nnps-accent-bg: rgba(46, 119, 201, 0.16);
        --nnps-danger: #c44a5c;
        --nnps-success: #267c56;
        --nnps-input-bg: rgba(255, 255, 255, 0.56);
        --nnps-blur: blur(24px) saturate(185%);
        --nnps-shadow: 0 20px 54px rgba(32, 84, 148, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.72);
      }
      #nnps-overlay[data-theme="glass-ios26"] {
        --nnps-bg: linear-gradient(150deg, rgba(248, 251, 255, 0.64), rgba(232, 240, 250, 0.52));
        --nnps-surface: rgba(255, 255, 255, 0.48);
        --nnps-surface-2: rgba(255, 255, 255, 0.68);
        --nnps-border: rgba(255, 255, 255, 0.76);
        --nnps-text: #191f2a;
        --nnps-muted: #526074;
        --nnps-accent: #007aff;
        --nnps-accent-2: #5856d6;
        --nnps-accent-bg: rgba(0, 122, 255, 0.14);
        --nnps-danger: #d9384a;
        --nnps-success: #1f8a4c;
        --nnps-input-bg: rgba(255, 255, 255, 0.60);
        --nnps-blur: blur(28px) saturate(195%);
        --nnps-shadow: 0 24px 60px rgba(15, 26, 46, 0.18), inset 0 1.5px 0 rgba(255, 255, 255, 0.85);
      }
      #nnps-overlay[data-theme="glass-ios26"] .nnps-modal { border-radius: 24px; }
      #nnps-overlay[data-theme="glass-ios26"] .nnps-btn,
      #nnps-overlay[data-theme="glass-ios26"] .nnps-pill { border-radius: 999px; }
      #nnps-overlay[data-theme="glass-ios26"] .nnps-card {
        border-radius: 18px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
      }

      #nnps-overlay *, #nnps-overlay *::before, #nnps-overlay *::after { box-sizing: border-box; }

      .nnps-modal {
        width: min(1060px, 96vw);
        height: min(90dvh, 860px);
        max-height: calc(100% - 24px) !important;
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        background: var(--nnps-bg);
        backdrop-filter: var(--nnps-blur);
        -webkit-backdrop-filter: var(--nnps-blur);
        border: 1px solid var(--nnps-border);
        border-radius: 20px;
        box-shadow: var(--nnps-shadow);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      .nnps-modal.expanded {
        width: 96vw;
        height: 94dvh;
        max-height: calc(100% - 24px) !important;
      }
      .nnps-cr-wrap {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .nnps-cr-top {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 12px;
        border-bottom: 1px solid var(--nnps-border);
        background: var(--nnps-surface);
        flex-shrink: 0;
      }
      .nnps-cr-messages {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 14px 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .nnps-cr-row {
        display: flex;
        flex-direction: column;
        max-width: 86%;
        gap: 4px;
      }
      .nnps-cr-row.ai { align-self: flex-start; }
      .nnps-cr-row.user { align-self: flex-end; align-items: flex-end; }
      .nnps-cr-meta {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: var(--nnps-muted);
      }
      .nnps-cr-bubble {
        padding: 10px 13px;
        border-radius: 15px;
        font-size: 13px;
        line-height: 1.62;
        white-space: pre-wrap;
        word-break: break-word;
        border: 1px solid var(--nnps-border);
        background: var(--nnps-surface-2);
      }
      .nnps-cr-row.ai .nnps-cr-bubble {
        border-top-left-radius: 5px;
      }
      .nnps-cr-row.user .nnps-cr-bubble {
        background: var(--nnps-accent-bg);
        border-color: var(--nnps-accent);
        border-top-right-radius: 5px;
      }
      .nnps-cr-composer {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 9px 12px 11px;
        border-top: 1px solid var(--nnps-border);
        background: var(--nnps-surface);
        flex-shrink: 0;
      }
      .nnps-cr-input-row {
        display: flex;
        align-items: flex-end;
        gap: 8px;
      }
      .nnps-cr-input-row textarea {
        flex: 1;
        min-height: 88px;
        max-height: 220px;
        line-height: 1.55;
        padding: 9px 11px;
        resize: vertical;
      }

      @media (max-width: 767px) {
        #nnps-overlay {
          padding: 0 !important;
          align-items: stretch !important;
          overflow: hidden !important;
        }
        .nnps-modal, .nnps-modal.expanded {
          width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          margin: 0 !important;
          border-radius: 0 !important;
          border: none !important;
        }
        .nnps-header {
          padding-top: max(10px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) !important;
        }
        .nnps-cr-row { max-width: 94%; }
      }

      .nnps-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px;
        border-bottom: 1px solid var(--nnps-border);
        gap: 8px;
        flex-shrink: 0;
      }
      .nnps-title-wrap { display: flex; align-items: center; gap: 6px; min-width: 0; }
      .nnps-title { font-size: 14.5px; font-weight: 700; white-space: nowrap; }
      .nnps-ver {
        font-size: 11px; padding: 2px 7px; border-radius: 999px;
        background: var(--nnps-accent-bg); color: var(--nnps-accent); font-weight: 600; flex-shrink: 0;
      }
      .nnps-header-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .nnps-icon-btn {
        width: 30px; height: 30px; padding: 0; border-radius: 10px;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 14px; line-height: 1;
      }

      .nnps-top-nav {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 6px 12px 7px;
        border-bottom: 1px solid var(--nnps-border);
        background: var(--nnps-surface);
        flex-shrink: 0;
      }
      .nnps-tabs {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        overflow-x: auto;
        gap: 6px;
        padding: 4px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        border-radius: 12px;
        background: var(--nnps-surface-2);
        border: 1px solid var(--nnps-border);
      }
      .nnps-tabs::-webkit-scrollbar { display: none; }
      .nnps-tab {
        flex: 0 0 auto;
        flex-shrink: 0;
        width: auto;
        min-width: max-content;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 5px 11px;
        white-space: nowrap;
        border-radius: 999px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--nnps-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .nnps-status-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 11.5px;
      }
      .nnps-status-chips {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        gap: 5px;
        flex: 1;
        min-width: 0;
      }
      .nnps-status-chips::-webkit-scrollbar { display: none; }
      .nnps-status-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--nnps-surface-2);
        border: 1px solid var(--nnps-border);
        color: var(--nnps-text);
        font-size: 11.5px;
        line-height: 1.35;
        white-space: nowrap;
        max-width: 170px;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .nnps-status-chip:hover { border-color: var(--nnps-accent); background: var(--nnps-accent-bg); }
      .nnps-status-chip b { color: var(--nnps-accent); font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
      .nnps-detect-banner {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;
        padding: 8px 11px; border-radius: 12px;
        background: var(--nnps-accent-bg); border: 1px solid var(--nnps-accent);
        font-size: 12px;
      }
      .nnps-tok-pill {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 3px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
        background: var(--nnps-surface-2); border: 1px solid var(--nnps-border); color: var(--nnps-muted);
      }
      .nnps-tok-pill.warn { color: var(--nnps-warn); border-color: var(--nnps-warn); }
      .nnps-tok-pill.danger { color: var(--nnps-danger); border-color: var(--nnps-danger); }
      .nnps-tab.active {
        background: var(--nnps-accent-bg);
        border-color: var(--nnps-accent);
        color: var(--nnps-accent);
      }

      .nnps-body {
        flex: 1;
        min-height: 0;
        min-width: 0;
        overflow-x: hidden;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 12px 32px;
        display: block;
      }
      .nnps-body > * + * {
        margin-top: 12px;
      }

      .nnps-card {
        width: 100%;
        max-width: 100%;
        min-width: 0;
        flex-shrink: 0;
        overflow-x: hidden;
        overflow-y: visible;
        background: var(--nnps-surface);
        border: 1px solid var(--nnps-border);
        border-radius: 14px;
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .nnps-grid-2 > * { min-width: 0; max-width: 100%; }
      .nnps-folder-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 4px;
        max-width: 100%;
      }
      .nnps-folder-bar .nnps-pill { flex-shrink: 0; padding: 4px 10px; font-size: 11.5px; }
      .nnps-card-title {
        font-size: 13px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }

      .nnps-row { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
      .nnps-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      @media (max-width: 640px) { .nnps-grid-2 { grid-template-columns: 1fr; } }

      .nnps-pill {
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid var(--nnps-border);
        background: var(--nnps-surface);
        color: var(--nnps-text);
        font-size: 12px;
        cursor: pointer;
        transition: all 0.15s ease;
        user-select: none;
        max-width: 100%;
      }
      .nnps-pill:hover { border-color: var(--nnps-accent); }
      .nnps-pill.active {
        background: var(--nnps-accent-bg);
        border-color: var(--nnps-accent);
        color: var(--nnps-accent);
        font-weight: 600;
      }

      .nnps-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 8px 13px;
        border-radius: 11px;
        border: 1px solid var(--nnps-border);
        background: var(--nnps-surface-2);
        color: var(--nnps-text);
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        max-width: 100%;
        white-space: normal;
        text-align: center;
      }
      .nnps-btn:hover { border-color: var(--nnps-accent); }
      .nnps-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .nnps-btn.primary {
        background: linear-gradient(135deg, var(--nnps-accent), var(--nnps-accent-2));
        border-color: transparent;
        color: #fff;
      }
      .nnps-btn.danger {
        background: rgba(255, 107, 129, 0.16);
        border-color: var(--nnps-danger);
        color: var(--nnps-danger);
      }
      .nnps-btn.sm { padding: 5px 9px; font-size: 12px; border-radius: 9px; }

      .nnps-input, .nnps-select, .nnps-textarea {
        width: 100%;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--nnps-border);
        background: var(--nnps-input-bg);
        color: var(--nnps-text);
        font-size: 13px;
        font-family: inherit;
        outline: none;
      }
      .nnps-input:focus, .nnps-select:focus, .nnps-textarea:focus { border-color: var(--nnps-accent); }
      .nnps-native-select-hidden { display: none !important; }
      .nnps-select-proxy {
        display: inline-flex; align-items: center; justify-content: space-between; gap: 6px;
        text-align: left; min-height: 34px; cursor: pointer; box-sizing: border-box;
        font-family: inherit;
      }
      .nnps-select-proxy:focus { border-color: var(--nnps-accent); }
      .nnps-select-proxy:disabled { opacity: 0.52; cursor: not-allowed; }
      .nnps-select-proxy-label {
        flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .nnps-select-proxy-caret { flex-shrink: 0; opacity: 0.72; font-size: 11px; line-height: 1; }
      .nnps-textarea { resize: vertical; min-height: 84px; line-height: 1.55; }
      .nnps-textarea.code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12.5px;
        min-height: 200px;
      }

      .nnps-label { font-size: 12px; color: var(--nnps-muted); margin-bottom: 4px; display: block; }
      .nnps-muted { font-size: 12px; color: var(--nnps-muted); }
      .nnps-badge {
        display: inline-block; font-size: 11px; padding: 2px 7px; border-radius: 999px;
        background: var(--nnps-surface-2); color: var(--nnps-muted);
      }
      .nnps-badge.accent { background: var(--nnps-accent-bg); color: var(--nnps-accent); }

      .nnps-wb-list {
        width: 100%;
        max-width: 100%;
        min-width: 0;
        max-height: 230px;
        overflow-x: hidden;
        overflow-y: auto;
        border: 1px solid var(--nnps-border);
        border-radius: 10px;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        background: var(--nnps-input-bg);
      }
      .nnps-wb-item {
        flex-shrink: 0;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 8px;
        background: var(--nnps-surface);
        color: var(--nnps-text);
        appearance: none;
        -webkit-appearance: none;
        cursor: pointer;
        font-size: 12.5px;
      }
      .nnps-wb-item-title {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnps-wb-item-right {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .nnps-wb-item:hover { background: var(--nnps-surface-2); }
      .nnps-wb-item.active { background: var(--nnps-accent-bg); color: var(--nnps-accent); }

      .nnps-persona-item, .nnps-batch-card {
        flex-shrink: 0;
        border: 1px solid var(--nnps-border);
        border-radius: 12px;
        background: var(--nnps-input-bg);
        overflow: hidden;
      }
      .nnps-batch-card { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
      .nnps-persona-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; cursor: pointer; gap: 8px; }
      .nnps-persona-body { padding: 10px 12px; border-top: 1px solid var(--nnps-border); display: flex; flex-direction: column; gap: 8px; }
      .nnps-pre {
        margin: 0; white-space: pre-wrap; word-break: break-word;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.5;
        max-height: 240px; overflow-y: auto; padding: 8px 10px; border-radius: 8px; background: var(--nnps-surface);
      }

      .nnps-diff-box {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.5;
        max-height: 360px; overflow: auto; border: 1px solid var(--nnps-border); border-radius: 10px;
        background: var(--nnps-input-bg); padding: 8px;
      }
      .nnps-diff-line { white-space: pre-wrap; word-break: break-all; padding: 1px 6px; border-radius: 4px; }
      .nnps-diff-line.add { background: rgba(76, 217, 100, 0.16); color: #7ef29a; }
      .nnps-diff-line.del { background: rgba(255, 107, 129, 0.16); color: #ff8fa0; }
      #nnps-overlay[data-theme="light"] .nnps-diff-line.add,
      #nnps-overlay[data-theme="glass-ice"] .nnps-diff-line.add,
      #nnps-overlay[data-theme="glass-ios26"] .nnps-diff-line.add { color: #197a32; }
      #nnps-overlay[data-theme="light"] .nnps-diff-line.del,
      #nnps-overlay[data-theme="glass-ice"] .nnps-diff-line.del,
      #nnps-overlay[data-theme="glass-ios26"] .nnps-diff-line.del { color: #b9243a; }

      .nnps-ver-btn {
        cursor: pointer; border: 1px solid var(--nnps-border); background: var(--nnps-surface);
        color: var(--nnps-muted); font-size: 11px; padding: 2px 8px; border-radius: 999px;
        transition: all 0.16s ease;
      }
      .nnps-ver-btn:hover { color: var(--nnps-accent); border-color: var(--nnps-accent); background: var(--nnps-accent-bg); }

      @keyframes nnpsPopIn {
        from { opacity: 0; transform: scale(0.96) translateY(6px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .nnps-subdialog-mask {
        position: fixed !important;
        top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99995;
        background: rgba(8, 10, 18, 0.48);
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box !important;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
      }
      #nnps-overlay[data-theme="glass-dark"] .nnps-subdialog-mask {
        background: rgba(12, 18, 30, 0.16);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      #nnps-overlay[data-theme="glass-ice"] .nnps-subdialog-mask,
      #nnps-overlay[data-theme="glass-ios26"] .nnps-subdialog-mask {
        background: rgba(12, 18, 30, 0.24);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }
      .nnps-subdialog {
        width: min(560px, 95vw); max-height: calc(100% - 16px); overflow-y: auto;
        margin: auto 0 !important; flex-shrink: 0 !important;
        background: var(--nnps-bg);
        border: 1px solid var(--nnps-border); border-radius: 18px; padding: 15px;
        display: flex; flex-direction: column; gap: 11px; color: var(--nnps-text);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.36);
        animation: nnpsPopIn 0.16s ease-out;
      }
      #nnps-overlay[data-theme="glass-dark"] .nnps-subdialog {
        background: var(--nnps-submodal-bg, linear-gradient(145deg, rgba(66, 82, 114, 0.36), rgba(34, 42, 62, 0.30)));
        backdrop-filter: var(--nnps-submodal-blur, blur(38px) saturate(190%));
        -webkit-backdrop-filter: var(--nnps-submodal-blur, blur(38px) saturate(190%));
        border: 1px solid rgba(255, 255, 255, 0.30);
        box-shadow: 0 22px 56px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.36);
      }
      #nnps-overlay[data-theme="glass-ice"] .nnps-subdialog {
        background: linear-gradient(145deg, rgba(226, 242, 255, 0.76), rgba(198, 228, 255, 0.66));
        backdrop-filter: blur(34px) saturate(190%);
        -webkit-backdrop-filter: blur(34px) saturate(190%);
        border: 1px solid rgba(255, 255, 255, 0.78);
        box-shadow: 0 22px 56px rgba(32, 84, 148, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.85);
      }
      #nnps-overlay[data-theme="glass-ios26"] .nnps-subdialog {
        border-radius: 24px;
        background: linear-gradient(150deg, rgba(252, 254, 255, 0.78), rgba(236, 243, 252, 0.68));
        backdrop-filter: blur(36px) saturate(200%);
        -webkit-backdrop-filter: blur(36px) saturate(200%);
        border: 1px solid rgba(255, 255, 255, 0.84);
        box-shadow: 0 24px 60px rgba(15, 26, 46, 0.20), inset 0 1.5px 0 rgba(255, 255, 255, 0.92);
      }

      #nnps-fab {
        position: fixed; z-index: 99980; width: 44px; height: 44px; border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: linear-gradient(135deg, rgba(244, 143, 177, 0.90), rgba(206, 147, 216, 0.90));
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        color: #fff; font-size: 19px; display: flex; align-items: center; justify-content: center;
        cursor: grab; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32); user-select: none; touch-action: none;
        transition: opacity 0.3s ease, transform 0.28s ease, left 0.22s ease, right 0.22s ease, top 0.22s ease;
      }
      #nnps-fab.dragging { transition: none !important; cursor: grabbing; }
      #nnps-fab.dock-right.idle {
        opacity: var(--nnps-fab-idle-op, 0.35) !important;
        transform: translateX(var(--nnps-fab-tuck, 55%)) !important;
      }
      #nnps-fab.dock-left.idle {
        opacity: var(--nnps-fab-idle-op, 0.35) !important;
        transform: translateX(calc(var(--nnps-fab-tuck, 55%) * -1)) !important;
      }
      #nnps-fab:not(.idle):active { cursor: grabbing; transform: scale(0.95); }

      #nnps-toast-wrap {
        position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 1000000;
        display: flex; flex-direction: column; gap: 6px; pointer-events: none;
      }
      .nnps-toast {
        padding: 8px 16px; border-radius: 999px; background: rgba(24, 26, 36, 0.92); color: #fff;
        font-size: 13px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35); border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .nnps-toast.error { background: rgba(190, 38, 60, 0.94); }
      .nnps-toast.success { background: rgba(34, 139, 78, 0.94); }
      .nnps-toast.warning { background: rgba(196, 128, 22, 0.94); }
    `;
    DOC.head.appendChild(el);
  }

  function showToast(msg, type = 'info') {
    let wrap = DOC.getElementById('nnps-toast-wrap');
    if (!wrap) { wrap = DOC.createElement('div'); wrap.id = 'nnps-toast-wrap'; (DOC.documentElement || DOC.body).appendChild(wrap); }
    const t = DOC.createElement('div');
    t.className = 'nnps-toast ' + type;
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.25s'; setTimeout(() => t.remove(), 260); }, 2400);
  }

  // ==================== 主模态框挂载与渲染 ====================

  let overlayEl = null;
  let fabEl = null;
  let fabIdleTimer = null;

  function getThemeLabel(t) {
    if (t === 'light') return '☀️ 纸书';
    if (t === 'dark') return '🌙 纯黑';
    if (t === 'glass-ice') return '🧊 淡蓝玻璃';
    if (t === 'glass-ios26') return '🍏 iOS26玻璃';
    return '🫧 夜间玻璃';
  }


  function getThemeIcon(t) {
    if (t === 'light') return '☀️';
    if (t === 'dark') return '🌙';
    if (t === 'glass-ice') return '🧊';
    if (t === 'glass-ios26') return '🍏';
    return '🫧';
  }

  function openSharedFontDb() {
    return new Promise((resolve, reject) => {
      try {
        const idb = WIN.indexedDB || (typeof indexedDB !== 'undefined' ? indexedDB : null);
        if (!idb) return reject(new Error('当前环境不支持本地字体库'));
        const req = idb.open(SHARED_FONT_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(SHARED_FONT_STORE_NAME)) {
            db.createObjectStore(SHARED_FONT_STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('打开公共字体库失败'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function readSharedActiveFontMeta() {
    try {
      const raw = WIN.localStorage.getItem(SHARED_FONT_ACTIVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.id ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function broadcastSharedFontChange(detail) {
    try {
      if (detail && detail.syncActive) {
        if (detail.id) {
          WIN.localStorage.setItem(SHARED_FONT_ACTIVE_KEY, JSON.stringify({
            id: detail.id,
            name: detail.name || '',
            size: detail.size || 0,
            updatedAt: Date.now()
          }));
        } else {
          WIN.localStorage.removeItem(SHARED_FONT_ACTIVE_KEY);
        }
      }
    } catch (_) {}
    try {
      WIN.dispatchEvent(new CustomEvent(SHARED_FONT_SYNC_EVENT, {
        detail: Object.assign({ source: 'nnps' }, detail || {})
      }));
    } catch (_) {}
  }

  async function migrateLegacyFontIfNeeded(db) {
    try {
      if (WIN.localStorage.getItem(LEGACY_FONT_MIGRATED_KEY) === '1') return false;
      const idb = WIN.indexedDB || (typeof indexedDB !== 'undefined' ? indexedDB : null);
      if (!idb) return false;
      const legacyRec = await new Promise((resolve) => {
        const req = idb.open(LEGACY_FONT_DB_NAME, 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('fonts')) req.result.createObjectStore('fonts');
        };
        req.onsuccess = () => {
          const ldb = req.result;
          try {
            if (!ldb.objectStoreNames.contains('fonts')) { ldb.close(); return resolve(null); }
            const tx = ldb.transaction('fonts', 'readonly');
            const g = tx.objectStore('fonts').get('active_font');
            g.onsuccess = () => { const v = g.result || null; try { ldb.close(); } catch (_) {} resolve(v); };
            g.onerror = () => { try { ldb.close(); } catch (_) {} resolve(null); };
          } catch (_) { try { ldb.close(); } catch (_) {} resolve(null); }
        };
        req.onerror = () => resolve(null);
      });
      if (legacyRec && legacyRec.buffer && legacyRec.name) {
        const id = 'sf_mig_' + Date.now();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
          tx.objectStore(SHARED_FONT_STORE_NAME).put({
            id,
            name: legacyRec.name,
            displayName: String(legacyRec.name).replace(/\.(ttf|otf|woff2?|ttc)$/i, ''),
            size: legacyRec.size || legacyRec.buffer.byteLength || 0,
            mime: legacyRec.mime || 'font/ttf',
            buffer: legacyRec.buffer,
            addedAt: Date.now()
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        if (!store.localFontId) {
          store.localFontId = id;
          store.localFontName = legacyRec.name;
          store.localFontSize = legacyRec.size || legacyRec.buffer.byteLength || 0;
          saveStore();
        }
        return true;
      }
    } catch (_) {}
    return false;
  }

  function readSharedFontMetaByCursor(db) {
    return new Promise((resolve, reject) => {
      const list = [];
      const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readonly');
      const req = tx.objectStore(SHARED_FONT_STORE_NAME).openCursor();
      req.onsuccess = (ev) => {
        const cursor = ev.target.result;
        if (cursor) {
          const r = cursor.value || {};
          list.push({
            id: r.id || cursor.key,
            name: r.name || '未命名字体',
            displayName: r.displayName || String(r.name || '未命名字体').replace(/\.(ttf|otf|woff2?|ttc)$/i, ''),
            size: Number(r.size || 0),
            mime: r.mime || 'font/ttf',
            addedAt: Number(r.addedAt || r.updatedAt || 0)
          });
          cursor.continue();
        } else {
          resolve(list);
        }
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function refreshSharedFontList() {
    try {
      const db = await openSharedFontDb();
      let all = await readSharedFontMetaByCursor(db);
      if (!all.length) {
        const migrated = await migrateLegacyFontIfNeeded(db);
        if (migrated) {
          try { WIN.localStorage.setItem(LEGACY_FONT_MIGRATED_KEY, '1'); } catch (_) {}
          all = await readSharedFontMetaByCursor(db).catch(() => []);
        }
      }
      try { db.close(); } catch (_) {}
      uiState.sharedFonts = all
        .sort((a, b) => b.addedAt - a.addedAt || a.displayName.localeCompare(b.displayName, 'zh-CN'));
      uiState.sharedFontsLoaded = true;
      return uiState.sharedFonts;
    } catch (_) {
      uiState.sharedFontsLoaded = true;
      return uiState.sharedFonts;
    }
  }

  async function importLocalFontFiles(fileList) {
    const rawFiles = Array.from(fileList || []);
    const valid = rawFiles.filter(f => f && /\.(ttf|otf|woff2?|ttc)$/i.test(f.name || ''));
    if (!valid.length) {
      showToast('未找到可用的字体文件（支持 .ttf / .otf / .woff2 / .woff / .ttc）', 'error');
      return;
    }
    try {
      const existing = await refreshSharedFontList();
      const existKey = new Set(existing.map(x => `${String(x.name).toLowerCase()}::${x.size}`));
      const toAdd = [];
      let skipped = 0;
      for (const f of valid) {
        const key = `${String(f.name).toLowerCase()}::${f.size}`;
        if (existKey.has(key)) { skipped++; continue; }
        existKey.add(key);
        const buf = await f.arrayBuffer();
        toAdd.push({
          id: 'sf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          name: f.name,
          displayName: String(f.name).replace(/\.(ttf|otf|woff2?|ttc)$/i, ''),
          size: f.size || buf.byteLength,
          mime: f.type || 'font/ttf',
          buffer: buf,
          addedAt: Date.now()
        });
      }
      if (toAdd.length) {
        const db = await openSharedFontDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
          const os = tx.objectStore(SHARED_FONT_STORE_NAME);
          for (const rec of toAdd) os.put(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error || new Error('写入公共字体库失败'));
        });
        try { db.close(); } catch (_) {}
      }
      await refreshSharedFontList();
      if (toAdd.length) {
        await selectSharedFontById(toAdd[0].id, { silent: true });
        showToast(`已导入 ${toAdd.length} 个字体到全家桶公共库${skipped ? `（跳过 ${skipped} 个重复）` : ''}`, 'success');
      } else {
        showToast(`所选 ${skipped} 个字体均已在公共库中，已自动跳过`);
        broadcastSharedFontChange({ listUpdated: true });
        if (uiState.isOpen) renderModal();
      }
    } catch (err) {
      showToast(`导入公共字体失败：${err.message || err}`, 'error');
    }
  }

  async function loadSharedFontById(fontId) {
    if (!fontId) return false;
    if (uiState.localFontLoading) return false;
    if (uiState.localFontObjectUrl && uiState.localFontLoadedId === fontId) { applyCustomFontAndCss(); return true; }
    uiState.localFontLoading = true;
    try {
      const db = await openSharedFontDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readonly');
        const req = tx.objectStore(SHARED_FONT_STORE_NAME).get(fontId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      try { db.close(); } catch (_) {}
      if (rec && rec.buffer) {
        const UrlApi = WIN.URL || URL;
        const BlobCtor = WIN.Blob || Blob;
        if (uiState.localFontObjectUrl) {
          try { UrlApi.revokeObjectURL(uiState.localFontObjectUrl); } catch (_) {}
        }
        uiState.localFontSeq = (uiState.localFontSeq || 0) + 1;
        uiState.localFontFamily = `NNPS_LocalFont_${uiState.localFontSeq}`;
        uiState.localFontObjectUrl = UrlApi.createObjectURL(new BlobCtor([rec.buffer], { type: rec.mime || 'font/ttf' }));
        uiState.localFontLoadedId = rec.id;
        store.localFontId = rec.id;
        store.localFontName = rec.name || rec.displayName || '';
        store.localFontSize = rec.size || rec.buffer.byteLength || 0;
        applyCustomFontAndCss();
        return true;
      }
      return false;
    } catch (_) {
      return false;
    } finally {
      uiState.localFontLoading = false;
    }
  }

  async function selectSharedFontById(fontId, opts = {}) {
    if (!fontId) return;
    store.fontPreset = 'local';
    store.localFontId = fontId;
    const ok = await loadSharedFontById(fontId);
    if (!ok) {
      if (!opts.silent) showToast('未能读取该字体，可能已在其他插件中删除', 'error');
      await refreshSharedFontList();
      if (uiState.isOpen) renderModal();
      return;
    }
    saveStore();
    broadcastSharedFontChange({
      listUpdated: true,
      syncActive: Boolean(store.syncSharedFont),
      id: store.localFontId,
      name: store.localFontName,
      size: store.localFontSize
    });
    if (!opts.silent) {
      showToast(`已切换字体「${String(store.localFontName).replace(/\.(ttf|otf|woff2?|ttc)$/i, '')}」${store.syncSharedFont ? '（已同步全家桶）' : ''}`, 'success');
    }
    if (uiState.isOpen) renderModal();
  }

  async function loadLocalFontFromDb() {
    if (!uiState.sharedFontsLoaded) await refreshSharedFontList();
    let targetId = store.localFontId;
    if (store.syncSharedFont === true) {
      const sharedActive = readSharedActiveFontMeta();
      if (sharedActive && sharedActive.id && uiState.sharedFonts.some(x => x.id === sharedActive.id)) {
        targetId = sharedActive.id;
      }
    }
    if (!targetId || !uiState.sharedFonts.some(x => x.id === targetId)) {
      store.localFontId = '';
      store.localFontName = '';
      store.localFontSize = 0;
      uiState.localFontObjectUrl = '';
      uiState.localFontLoadedId = '';
      saveStore();
      applyCustomFontAndCss();
      return;
    }
    await loadSharedFontById(targetId);
  }

  async function deleteSharedFontById(fontId) {
    if (!fontId) return;
    try {
      const db = await openSharedFontDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
        tx.objectStore(SHARED_FONT_STORE_NAME).delete(fontId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      try { db.close(); } catch (_) {}
    } catch (_) {}
    const wasActive = store.localFontId === fontId || uiState.localFontLoadedId === fontId;
    if (wasActive) {
      const UrlApi = WIN.URL || URL;
      if (uiState.localFontObjectUrl) {
        try { UrlApi.revokeObjectURL(uiState.localFontObjectUrl); } catch (_) {}
      }
      uiState.localFontObjectUrl = '';
      uiState.localFontLoadedId = '';
      store.localFontId = '';
      store.localFontName = '';
      store.localFontSize = 0;
    }
    await refreshSharedFontList();
    if (!uiState.sharedFonts.length) {
      try { WIN.localStorage.setItem(LEGACY_FONT_MIGRATED_KEY, '1'); } catch (_) {}
    }
    if (wasActive) {
      if (store.fontPreset === 'local') {
        store.fontPreset = 'default';
      }
      saveStore();
      applyCustomFontAndCss();
    }
    broadcastSharedFontChange({
      listUpdated: true,
      syncActive: wasActive && Boolean(store.syncSharedFont),
      id: store.localFontId || '',
      name: store.localFontName || '',
      size: store.localFontSize || 0
    });
    showToast('已从公共字体库删除该字体');
    if (uiState.isOpen) renderModal();
  }

  async function clearAllSharedFonts() {
    if (!WIN.confirm('确定清空「宁宁全家桶公共字体库」吗？清空后其他宁宁插件也需重新导入字体。')) return;
    try {
      const db = await openSharedFontDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
        tx.objectStore(SHARED_FONT_STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      try { db.close(); } catch (_) {}
    } catch (_) {}
    try { WIN.localStorage.setItem(LEGACY_FONT_MIGRATED_KEY, '1'); } catch (_) {}
    try {
      const idb = WIN.indexedDB || indexedDB;
      if (idb && typeof idb.deleteDatabase === 'function') idb.deleteDatabase(LEGACY_FONT_DB_NAME);
    } catch (_) {}
    const UrlApi = WIN.URL || URL;
    if (uiState.localFontObjectUrl) {
      try { UrlApi.revokeObjectURL(uiState.localFontObjectUrl); } catch (_) {}
    }
    uiState.localFontObjectUrl = '';
    uiState.localFontLoadedId = '';
    uiState.sharedFonts = [];
    store.localFontId = '';
    store.localFontName = '';
    store.localFontSize = 0;
    if (store.fontPreset === 'local') store.fontPreset = 'default';
    saveStore();
    applyCustomFontAndCss();
    broadcastSharedFontChange({ listUpdated: true, syncActive: true, id: '' });
    showToast('已清空公共字体库');
    if (uiState.isOpen) renderModal();
  }

  function applyCustomFontAndCss() {
    const preset = store.fontPreset || 'default';
    const customUrl = (store.customFontUrl || '').trim();
    const customName = (store.customFontName || '').trim() || 'NNPS_CustomFont';
    const fontSize = Math.max(12, Math.min(18, Number(store.fontSize || 13)));

    let linkEl = DOC.getElementById(CUSTOM_FONT_LINK_ID);
    let fontFaceCss = '';
    let fontStack = '';

    if (preset === 'serif') {
      fontStack = '"Songti SC", "Noto Serif SC", "Source Han Serif SC", "STSong", Georgia, serif';
    } else if (preset === 'round') {
      fontStack = '"PingFang SC", "Hiragino Maru Gothic ProN", "YouYuan", "Microsoft YaHei", sans-serif';
    } else if (preset === 'mono') {
      fontStack = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    } else if (preset === 'custom' && customUrl) {
      const isDirectFont = /\.(woff2?|ttf|otf)(\?.*)?$/i.test(customUrl);
      if (isDirectFont) {
        if (linkEl) linkEl.remove();
        if (/^https?:\/\//i.test(customUrl)) {
          const safeUrl = customUrl.replace(/["'\\();{}\r\n]/g, '');
          const safeName = customName.replace(/["'\\;{}\r\n]/g, '');
          fontFaceCss = `@font-face { font-family: "${safeName}"; src: url("${safeUrl}"); font-display: swap; }`;
          fontStack = `"${safeName}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
        }
      } else {
        if (!linkEl) {
          linkEl = DOC.createElement('link');
          linkEl.id = CUSTOM_FONT_LINK_ID;
          linkEl.rel = 'stylesheet';
          DOC.head.appendChild(linkEl);
        }
        if (/^https?:\/\//i.test(customUrl)) {
          if (linkEl.href !== customUrl) linkEl.href = customUrl;
        }
        if (store.customFontName && store.customFontName.trim()) {
          const safeName = store.customFontName.trim().replace(/["'\\;{}\r\n]/g, '');
          fontStack = `"${safeName}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
        }
      }
    } else if (preset === 'local') {
      if (linkEl) linkEl.remove();
      if (uiState.localFontObjectUrl && (!store.localFontId || uiState.localFontLoadedId === store.localFontId)) {
        const fam = uiState.localFontFamily || 'NNPS_LocalFont_1';
        fontFaceCss = `@font-face { font-family: "${fam}"; src: url("${uiState.localFontObjectUrl}"); font-display: swap; }`;
        fontStack = `"${fam}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      } else if (store.localFontId) {
        loadLocalFontFromDb();
      }
    } else {
      if (linkEl) linkEl.remove();
    }

    let fontStyleEl = DOC.getElementById(CUSTOM_FONT_STYLE_ID);
    if (!fontStyleEl) {
      fontStyleEl = DOC.createElement('style');
      fontStyleEl.id = CUSTOM_FONT_STYLE_ID;
      DOC.head.appendChild(fontStyleEl);
    }
    fontStyleEl.textContent = `
      ${fontFaceCss}
      #nnps-overlay, #nnps-overlay button, #nnps-overlay input, #nnps-overlay select, #nnps-overlay textarea {
        ${fontStack ? `font-family: ${fontStack} !important;` : ''}
      }
      #nnps-overlay { font-size: ${fontSize}px; }
      #nnps-overlay .nnps-textarea { font-size: ${fontSize}px; }
    `;

    let cssEl = DOC.getElementById(CUSTOM_CSS_STYLE_ID);
    if (!cssEl) {
      cssEl = DOC.createElement('style');
      cssEl.id = CUSTOM_CSS_STYLE_ID;
      DOC.head.appendChild(cssEl);
    }
    cssEl.textContent = store.customCss || '';
  }

  function applyThemeVars() {
    applyCustomFontAndCss();
    if (!overlayEl) return;
    const t = ALL_THEMES.includes(store.theme) ? store.theme : 'glass-dark';
    overlayEl.setAttribute('data-theme', t);
    const op = Math.max(0.15, Math.min(0.95, Number(store.glassOpacity ?? 0.72)));
    const blurPx = Math.max(0, Math.min(36, Number(store.glassBlur ?? 18)));
    overlayEl.style.setProperty('--nnps-glass-opacity', String(op));
    overlayEl.style.setProperty('--nnps-glass-blur', blurPx + 'px');
    if (GLASS_THEMES.includes(t)) {
      const opBot = Math.max(0.10, +(op - 0.08).toFixed(2));
      if (t === 'glass-dark') {
        overlayEl.style.setProperty('--nnps-bg', `linear-gradient(145deg, rgba(28, 32, 46, ${op.toFixed(2)}), rgba(16, 18, 28, ${opBot.toFixed(2)}))`);
        overlayEl.style.setProperty('--nnps-blur', `blur(${blurPx}px) saturate(165%)`);
        const subTop = Math.max(0.22, Math.min(0.54, +(op * 0.92).toFixed(2)));
        const subBot = Math.max(0.18, Math.min(0.46, +(subTop - 0.06).toFixed(2)));
        const subBlur = Math.max(28, Math.min(46, blurPx + 14));
        overlayEl.style.setProperty('--nnps-submodal-bg', `linear-gradient(145deg, rgba(66, 82, 114, ${subTop.toFixed(2)}), rgba(34, 42, 62, ${subBot.toFixed(2)}))`);
        overlayEl.style.setProperty('--nnps-submodal-blur', `blur(${subBlur}px) saturate(190%)`);
      } else if (t === 'glass-ice') {
        const iceOp = Math.min(0.92, +(op * 0.85 + 0.14).toFixed(2));
        const iceBot = Math.min(0.86, +(op * 0.85 + 0.06).toFixed(2));
        overlayEl.style.setProperty('--nnps-bg', `linear-gradient(145deg, rgba(214, 236, 255, ${iceOp.toFixed(2)}), rgba(186, 220, 252, ${iceBot.toFixed(2)}))`);
        overlayEl.style.setProperty('--nnps-blur', `blur(${Math.max(blurPx, 14)}px) saturate(185%)`);
        overlayEl.style.removeProperty('--nnps-submodal-bg');
        overlayEl.style.removeProperty('--nnps-submodal-blur');
      } else if (t === 'glass-ios26') {
        const iosOp = Math.min(0.92, +(op * 0.85 + 0.16).toFixed(2));
        const iosBot = Math.min(0.86, +(op * 0.85 + 0.06).toFixed(2));
        overlayEl.style.setProperty('--nnps-bg', `linear-gradient(150deg, rgba(248, 251, 255, ${iosOp.toFixed(2)}), rgba(232, 240, 250, ${iosBot.toFixed(2)}))`);
        overlayEl.style.setProperty('--nnps-blur', `blur(${Math.max(blurPx, 18)}px) saturate(195%)`);
        overlayEl.style.removeProperty('--nnps-submodal-bg');
        overlayEl.style.removeProperty('--nnps-submodal-blur');
      }
    } else {
      overlayEl.style.removeProperty('--nnps-bg');
      overlayEl.style.removeProperty('--nnps-blur');
      overlayEl.style.removeProperty('--nnps-submodal-bg');
      overlayEl.style.removeProperty('--nnps-submodal-blur');
    }
  }

  function buildAiThemePromptMd() {
    return `# 宁宁人设工坊 · 自定义 CSS 美化需求说明书 (v${VERSION})

请帮我为 SillyTavern「宁宁人设工坊」编写一段可直接粘贴生效的 **纯 CSS** 主题美化代码。

## 我想要的视觉风格（请在此补充你的喜好）
- 风格关键词：（例如：奶油樱花粉 / 赛博霓虹 / 羊皮纸复古 / 极简苹果风 / 暗黑哥特……）
- 主色与点缀色：（例如：淡蓝 + 银白）
- 是否需要毛玻璃与动效：（是 / 否）

---

## 核心容器与类名清单
- 最外层挂载点：\`#nnps-overlay\`（含属性 \`data-theme\`）
- 主弹窗主体：\`.nnps-modal\`、\`.nnps-header\`、\`.nnps-title\`、\`.nnps-ver-btn\`
- 状态栏与标签栏：\`.nnps-status-bar\`、\`.nnps-status-chip\`、\`.nnps-tabs\`、\`.nnps-tab\`、\`.nnps-tab.active\`
- 主内容区与卡片：\`.nnps-body\`、\`.nnps-card\`、\`.nnps-card-title\`、\`.nnps-row\`、\`.nnps-grid-2\`
- **二级居中弹窗（务必一起美化！）**：\`.nnps-subdialog-mask\`、\`.nnps-subdialog\`
- 按钮与胶囊：\`.nnps-btn\`、\`.nnps-btn.primary\`、\`.nnps-btn.danger\`、\`.nnps-pill\`、\`.nnps-pill.active\`、\`.nnps-badge\`
- 输入控件：\`.nnps-input\`、\`.nnps-select\`、\`.nnps-textarea\`、\`.nnps-pre\`
- 屏幕悬浮球：\`#nnps-fab\`

## 可直接覆写的 CSS 变量（写在 \`#nnps-overlay\` 下）
\`\`\`css
#nnps-overlay {
  --nnps-bg: /* 主面板背景或渐变 */;
  --nnps-surface: /* 卡片与区块底色 */;
  --nnps-surface-2: /* 次级浮层/高亮底色 */;
  --nnps-border: /* 边框色 */;
  --nnps-text: /* 主文字色 */;
  --nnps-muted: /* 次要说明文字色 */;
  --nnps-accent: /* 主题高亮色 */;
  --nnps-accent-2: /* 渐变副高亮色 */;
  --nnps-accent-bg: /* 浅高亮底色 */;
  --nnps-blur: /* 毛玻璃滤镜，例如 blur(24px) saturate(180%) 或 none */;
  --nnps-input-bg: /* 输入框背景色 */;
  --nnps-shadow: /* 主弹窗阴影 */;
}
\`\`\`

## 安全美化守则（必看，避免破坏功能）
1. **所有选择器必须以 \`#nnps-overlay\` 或 \`#nnps-fab\` 开头**，绝对不要污染 SillyTavern 原生页面。
2. **主面板与二级小弹窗（\`.nnps-subdialog\`）请保持风格一致**，并确保 \`.nnps-subdialog-mask\` 的 \`z-index\` 高于 \`#nnps-overlay\`（默认 \`99995\`）。
3. **可以自由大改主题风格、圆角、阴影、动效，也可用 CSS \`::before\` / \`::after\` 增加或替换装饰性图标**；但**严禁**对 \`.nnps-btn\`、\`.nnps-pill\`、\`input\`、\`select\`、\`textarea\` 设置 \`display: none\` 或 \`pointer-events: none\`。
4. 手机端触控体验优先，请保持按钮可点、文字清晰可读、无遮挡重叠。
5. **只输出可直接粘贴的纯 CSS 代码**，不要包裹 \`<style>\` 标签。
`;
  }

  function openChangelogModal() {
    if (!overlayEl) return;
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="max-width:600px;">
        <div class="nnps-card-title">
          <span>📋 更新日志（当前 v${VERSION}）</span>
          <button type="button" class="nnps-btn sm" id="nnps-cl-close">✕</button>
        </div>
        <div style="overflow-y:auto;display:flex;flex-direction:column;gap:10px;max-height:68dvh;padding-right:2px;">
          ${CHANGELOG.map((rel, idx) => `
            <div class="nnps-card" style="margin:0;padding:10px 12px;">
              <div class="nnps-row" style="justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong style="font-size:13.5px;">${escHtml(rel.ver)}</strong>
                ${idx === 0 ? `<span class="nnps-badge accent">最新</span>` : ''}
              </div>
              <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;line-height:1.55;font-size:12.5px;">
                ${rel.items.map(it => `<li>${escHtml(it)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    mask.addEventListener('click', e => { if (e.target === mask) mask.remove(); });
    mask.querySelector('#nnps-cl-close').onclick = () => mask.remove();
    overlayEl.appendChild(mask);
  }

  function insertCustomPhraseIntoTarget(phraseText, target = 'generate') {
    const clean = String(phraseText || '').trim();
    if (!clean) return;
    if (target === 'bubble') {
      const cur = String(uiState.interviewReplyText || '');
      uiState.interviewReplyText = cur.trim() ? (cur.replace(/\s+$/, '') + '\n' + clean) : clean;
      const el = overlayEl && overlayEl.querySelector('#nnps-cr-input');
      if (el) { el.value = uiState.interviewReplyText; el.focus(); }
      else renderModal();
      showToast('🔖 已插入常用句到泡泡输入框', 'success');
      return;
    }
    if (target === 'tweak') {
      const cur = String(uiState.quickTweakText || '');
      uiState.quickTweakText = cur.trim() ? (cur.replace(/\s+$/, '') + '；' + clean) : clean;
      const el = overlayEl && overlayEl.querySelector('#nnps-tweak-input');
      if (el) { el.value = uiState.quickTweakText; el.focus(); }
      else renderModal();
      showToast('🔖 已插入常用句到追改框', 'success');
      return;
    }
    const cur = String(uiState.userInputText || '');
    uiState.userInputText = cur.trim() ? (cur.replace(/\s+$/, '') + '\n' + clean) : clean;
    const el = overlayEl && overlayEl.querySelector('#nnps-user-input');
    if (el) { el.value = uiState.userInputText; el.focus(); }
    else renderModal();
    showToast('🔖 已插入常用句到输入框', 'success');
  }

  function openCustomPhrasesModal(target = 'generate', prefillText = '') {
    if (!overlayEl) return;
    const oldMask = overlayEl.querySelector('#nnps-phrases-modal-mask');
    if (oldMask) oldMask.remove();
    const mask = DOC.createElement('div');
    mask.id = 'nnps-phrases-modal-mask';
    mask.className = 'nnps-subdialog-mask';
    mask.style.zIndex = '99998';

    let editingId = '';
    let draftTitle = prefillText ? String(prefillText).trim().replace(/\s+/g, ' ').slice(0, 12) : '';
    let draftText = prefillText ? String(prefillText).trim() : '';

    const targetLabel = target === 'bubble' ? '🫧 泡泡输入框' : (target === 'tweak' ? '🪄 结果区追改框' : '✨ 生成页输入框');

    function renderInner() {
      const list = Array.isArray(store.customPhrases) ? store.customPhrases : [];
      mask.innerHTML = `
        <div class="nnps-subdialog" style="max-width:600px;">
          <div class="nnps-card-title">
            <span>🔖 自定义常用句子（共 ${list.length} 条）</span>
            <button type="button" class="nnps-btn sm" id="nnps-cp-close">✕</button>
          </div>
          <div class="nnps-muted" style="font-size:11.5px;margin-top:-4px;">
            点条目「📥 插入」可直接填进当前 <b>${escHtml(targetLabel)}</b>；自动保存在本地并随备份同步。
          </div>

          <div class="nnps-card" style="margin:0;padding:10px;gap:8px;background:var(--nnps-surface-2);">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <strong style="font-size:12.5px;">${editingId ? '✏️ 编辑常用句' : '➕ 新增常用句'}</strong>
              ${editingId ? `<button type="button" class="nnps-btn sm" id="nnps-cp-cancel-edit">取消编辑</button>` : ''}
            </div>
            <input class="nnps-input" id="nnps-cp-title" maxlength="24" placeholder="短标签名（如：去AI味 / 嘴硬心软 / 严禁私设，留空自动截取）" value="${escHtml(draftTitle)}" />
            <textarea class="nnps-textarea" id="nnps-cp-text" style="min-height:66px;" placeholder="输入你想反复使用的常用句子、要求、口癖或避雷指令...">${escHtml(draftText)}</textarea>
            <div class="nnps-row" style="justify-content:space-between;">
              <button type="button" class="nnps-btn sm" id="nnps-cp-restore-def">↺ 补回默认 4 条</button>
              <button type="button" class="nnps-btn sm primary" id="nnps-cp-save">${editingId ? '💾 保存修改' : '💾 保存常用句'}</button>
            </div>
          </div>

          <div style="overflow-y:auto;display:flex;flex-direction:column;gap:8px;max-height:44dvh;padding-right:2px;">
            ${list.length ? list.map((item, idx) => `
              <div class="nnps-card" style="margin:0;padding:9px 10px;gap:6px;${editingId === item.id ? 'border-color:var(--nnps-accent);' : ''}">
                <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">🔖 ${escHtml(item.title)}</strong>
                  <div class="nnps-row" style="gap:4px;flex-shrink:0;">
                    <button type="button" class="nnps-btn sm primary" data-cp-use="${escHtml(item.id)}">📥 插入</button>
                    <button type="button" class="nnps-btn sm" data-cp-edit="${escHtml(item.id)}" title="编辑">✏️</button>
                    ${idx > 0 ? `<button type="button" class="nnps-btn sm" data-cp-up="${idx}" title="上移">↑</button>` : ''}
                    ${idx < list.length - 1 ? `<button type="button" class="nnps-btn sm" data-cp-down="${idx}" title="下移">↓</button>` : ''}
                    <button type="button" class="nnps-btn sm danger" data-cp-del="${escHtml(item.id)}" title="删除">🗑️</button>
                  </div>
                </div>
                <div class="nnps-muted" style="font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word;">${escHtml(item.text)}</div>
              </div>
            `).join('') : `
              <div class="nnps-muted" style="text-align:center;padding:18px 8px;">暂无自定义常用句，在上方添加一条或点「↺ 补回默认 4 条」吧～</div>
            `}
          </div>
        </div>
      `;

      const titleEl = mask.querySelector('#nnps-cp-title');
      const textEl = mask.querySelector('#nnps-cp-text');
      if (titleEl) titleEl.oninput = () => { draftTitle = titleEl.value; };
      if (textEl) textEl.oninput = () => { draftText = textEl.value; };

      const closeBtn = mask.querySelector('#nnps-cp-close');
      if (closeBtn) closeBtn.onclick = () => mask.remove();

      const cancelEditBtn = mask.querySelector('#nnps-cp-cancel-edit');
      if (cancelEditBtn) cancelEditBtn.onclick = () => {
        editingId = '';
        draftTitle = '';
        draftText = '';
        renderInner();
      };

      const saveBtn = mask.querySelector('#nnps-cp-save');
      if (saveBtn) saveBtn.onclick = () => {
        const cleanText = String(draftText || '').trim().slice(0, 1500);
        if (!cleanText) return showToast('请先输入常用句子内容', 'error');
        const cleanTitle = (String(draftTitle || '').trim() || cleanText.replace(/\s+/g, ' ').slice(0, 12)).slice(0, 24);
        if (!Array.isArray(store.customPhrases)) store.customPhrases = [];
        if (editingId) {
          const hit = store.customPhrases.find(x => x.id === editingId);
          if (hit) {
            hit.title = cleanTitle;
            hit.text = cleanText;
          }
          editingId = '';
          showToast('常用句已更新！', 'success');
        } else {
          if (store.customPhrases.length >= 60) return showToast('最多保存 60 条常用句，请先清理不常用的条目', 'error');
          store.customPhrases.unshift({
            id: 'cp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            title: cleanTitle,
            text: cleanText
          });
          showToast('已保存为常用句！', 'success');
        }
        draftTitle = '';
        draftText = '';
        saveStore();
        renderModal();
        renderInner();
      };

      const restoreBtn = mask.querySelector('#nnps-cp-restore-def');
      if (restoreBtn) restoreBtn.onclick = () => {
        if (!Array.isArray(store.customPhrases)) store.customPhrases = [];
        let added = 0;
        for (const defItem of DEFAULT_CUSTOM_PHRASES) {
          if (!store.customPhrases.some(x => x.id === defItem.id || x.text === defItem.text)) {
            store.customPhrases.push(JSON.parse(JSON.stringify(defItem)));
            added++;
          }
        }
        if (added > 0) {
          saveStore();
          renderModal();
          renderInner();
          showToast(`已补回 ${added} 条默认常用句`, 'success');
        } else {
          showToast('默认 4 条常用句都已在列表里啦');
        }
      };

      mask.querySelectorAll('[data-cp-use]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cp-use');
          const hit = (store.customPhrases || []).find(x => x.id === id);
          if (hit) {
            mask.remove();
            insertCustomPhraseIntoTarget(hit.text, target);
          }
        };
      });

      mask.querySelectorAll('[data-cp-edit]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cp-edit');
          const hit = (store.customPhrases || []).find(x => x.id === id);
          if (hit) {
            editingId = hit.id;
            draftTitle = hit.title;
            draftText = hit.text;
            renderInner();
          }
        };
      });

      mask.querySelectorAll('[data-cp-up]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-cp-up'));
          if (idx > 0 && idx < store.customPhrases.length) {
            const tmp = store.customPhrases[idx - 1];
            store.customPhrases[idx - 1] = store.customPhrases[idx];
            store.customPhrases[idx] = tmp;
            saveStore();
            renderModal();
            renderInner();
          }
        };
      });

      mask.querySelectorAll('[data-cp-down]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-cp-down'));
          if (idx >= 0 && idx < store.customPhrases.length - 1) {
            const tmp = store.customPhrases[idx + 1];
            store.customPhrases[idx + 1] = store.customPhrases[idx];
            store.customPhrases[idx] = tmp;
            saveStore();
            renderModal();
            renderInner();
          }
        };
      });

      mask.querySelectorAll('[data-cp-del]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cp-del');
          store.customPhrases = (store.customPhrases || []).filter(x => x.id !== id);
          if (editingId === id) { editingId = ''; draftTitle = ''; draftText = ''; }
          saveStore();
          renderModal();
          renderInner();
          showToast('已删除该常用句');
        };
      });
    }

    mask.addEventListener('click', e => { if (e.target === mask) mask.remove(); });
    renderInner();
    overlayEl.appendChild(mask);
  }

  function openTextPreviewModal({ title = '内容预览', text = '', readonly = false, onSave = null } = {}) {
    if (!overlayEl) return;
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.style.zIndex = '99997';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="max-width:680px;">
        <div class="nnps-card-title">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🪟 ${escHtml(title)}</span>
          <button type="button" class="nnps-btn sm" id="nnps-tp-close">✕</button>
        </div>
        <div class="nnps-row" style="justify-content:space-between;align-items:center;">
          <span class="nnps-muted" id="nnps-tp-stat">约 ${String(text).length} 字 / ~${estimateTokens(text)} tok</span>
          <div class="nnps-row" style="gap:6px;">
            ${!readonly ? `<button type="button" class="nnps-btn sm" id="nnps-tp-undo" disabled>↩ 撤销</button>` : ''}
            <button type="button" class="nnps-btn sm" id="nnps-tp-copy">📋 复制</button>
            ${!readonly && typeof onSave === 'function' ? `<button type="button" class="nnps-btn sm primary" id="nnps-tp-save">💾 保存修改</button>` : ''}
          </div>
        </div>
        <textarea class="nnps-textarea" id="nnps-tp-ta" ${readonly ? 'readonly' : ''} style="min-height:46dvh;line-height:1.65;">${escHtml(text)}</textarea>
      </div>
    `;
    const ta = mask.querySelector('#nnps-tp-ta');
    const stat = mask.querySelector('#nnps-tp-stat');
    const undoBtn = mask.querySelector('#nnps-tp-undo');
    const undoStack = [String(text || '')];
    let undoTimer = null;
    ta.oninput = () => {
      if (stat) stat.textContent = `约 ${ta.value.length} 字 / ~${estimateTokens(ta.value)} tok`;
      if (undoBtn) {
        clearTimeout(undoTimer);
        undoTimer = setTimeout(() => {
          if (undoStack[undoStack.length - 1] !== ta.value) {
            undoStack.push(ta.value);
            if (undoStack.length > 30) undoStack.shift();
          }
          undoBtn.disabled = undoStack.length <= 1;
        }, 350);
      }
    };
    if (undoBtn) undoBtn.onclick = () => {
      if (undoStack.length > 1) {
        undoStack.pop();
        ta.value = undoStack[undoStack.length - 1] || '';
        if (stat) stat.textContent = `约 ${ta.value.length} 字 / ~${estimateTokens(ta.value)} tok`;
        undoBtn.disabled = undoStack.length <= 1;
      }
    };
    mask.addEventListener('click', e => { if (e.target === mask) mask.remove(); });
    mask.querySelector('#nnps-tp-close').onclick = () => mask.remove();
    mask.querySelector('#nnps-tp-copy').onclick = async () => {
      const ok = await copyText(ta.value);
      showToast(ok ? '已复制到剪贴板' : '复制失败', ok ? 'success' : 'error');
    };
    const saveBtn = mask.querySelector('#nnps-tp-save');
    if (saveBtn) saveBtn.onclick = () => {
      onSave(ta.value);
      mask.remove();
      showToast('已保存大窗修改', 'success');
    };
    overlayEl.appendChild(mask);
  }

  function ensureOverlay() {
    let el = DOC.getElementById('nnps-overlay');
    if (el) el.remove();
    el = DOC.createElement('div');
    el.id = 'nnps-overlay';
    el.innerHTML = `<div class="nnps-modal" id="nnps-modal"></div>`;
    el.addEventListener('click', e => { if (e.target === el) closeModal(true); });
    (DOC.documentElement || DOC.body).appendChild(el);
    overlayEl = el;
    applyThemeVars();
  }

  let modalGuardTimer = null;
  function openModal() {
    if (!overlayEl || !overlayEl.isConnected) ensureOverlay();
    try { if (DOC.activeElement && typeof DOC.activeElement.blur === 'function') DOC.activeElement.blur(); } catch (_) {}
    if (store.rememberLastView && ['generate', 'bubble', 'history', 'personas', 'banned', 'settings'].includes(store.lastActiveTab)) {
      uiState.activeTab = store.lastActiveTab;
    }
    uiState.isOpen = true;
    overlayEl.style.pointerEvents = 'none';
    overlayEl.classList.add('open');
    renderModal();
    refreshRealUserAvatars().then(() => { if (uiState.isOpen) renderModal(); });
    if (store.autoDetectChar) {
      detectCurrentCharacterContext(true).then(() => { if (uiState.isOpen) renderModal(); });
    }
    if (!uiState.sharedFontsLoaded || store.fontPreset === 'local') {
      refreshSharedFontList().then(() => { if (uiState.isOpen && uiState.activeTab === 'settings') renderModal(); });
    }
    if (WIN.__NNPS_INCOMING_REF__) {
      const incoming = WIN.__NNPS_INCOMING_REF__;
      WIN.__NNPS_INCOMING_REF__ = null;
      receiveExternalRef(incoming);
    }
    clearTimeout(modalGuardTimer);
    modalGuardTimer = setTimeout(() => {
      if (overlayEl && uiState.isOpen) overlayEl.style.pointerEvents = '';
    }, 280);
  }

  function closeModal(fromBackdrop = false) {
    if (fromBackdrop && (uiState.isGenerating || (uiState.outputText && uiState.outputText.trim().length > 40))) {
      if (!WIN.confirm('当前有生成中或尚未导出的设定内容，确定关闭面板吗？（草稿会保留，重新打开仍在）')) {
        return;
      }
    }
    if (store.rememberLastView) {
      store.lastActiveTab = uiState.activeTab;
      saveStore();
    }
    uiState.isOpen = false;
    if (overlayEl) overlayEl.classList.remove('open');
  }

  function receiveExternalRef(payload) {
    if (!payload || typeof payload !== 'object') return;
    uiState.activeTab = 'generate';
    uiState.targetType = 'worldbook';
    uiState.actionMode = 'optimize';
    uiState.wbTaskMode = 'optimize';
    const title = String(payload.title || '').trim();
    const content = String(payload.content || '').trim();
    uiState.optimizeSourceText = title ? `【${title}】
${content}` : content;
    if (payload.bookName) {
      uiState.wbActiveBook = payload.bookName;
    }
    if (uiState.isOpen) renderModal();
    showToast(`已接收来自「${payload.bookName || '世界书管理'}」的条目${title ? `「${title}」` : ''}`, 'success');
  }


  function openSuiteJumpModal() {
    if (!overlayEl) return;
    const apps = [
      {
        id: 'nnwb',
        icon: '📚',
        name: '世界书管理',
        desc: '文件夹、收藏与蓝绿灯整理',
        open: () => {
          if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.open === 'function') { WIN.__NNWB_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNWB_OPEN__ === 'function') { WIN.__NNWB_OPEN__(); return true; }
          const fab = DOC.getElementById('nnwb-fab') || DOC.getElementById('ningwb-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      },
      {
        id: 'nnpr',
        icon: '🧶',
        name: '预设助手',
        desc: '预设缝合、线团调参对话',
        open: () => {
          if (WIN.__NNPR_BRIDGE__ && typeof WIN.__NNPR_BRIDGE__.open === 'function') { WIN.__NNPR_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNPR_OPEN__ === 'function') { WIN.__NNPR_OPEN__(); return true; }
          if (WIN.__NNPRESET_BRIDGE__ && typeof WIN.__NNPRESET_BRIDGE__.open === 'function') { WIN.__NNPRESET_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNPRESET_OPEN__ === 'function') { WIN.__NNPRESET_OPEN__(); return true; }
          const fab = DOC.getElementById('nnpr-fab') || DOC.getElementById('nnpreset-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      },
      {
        id: 'nnch',
        icon: '💬',
        name: '聊天管家',
        desc: '聊天存档手工标签与快捷整理',
        open: () => {
          if (WIN.__NNCH_BRIDGE__ && typeof WIN.__NNCH_BRIDGE__.open === 'function') { WIN.__NNCH_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNCH_OPEN__ === 'function') { WIN.__NNCH_OPEN__(); return true; }
          const fab = DOC.getElementById('nnch-fab') || DOC.getElementById('ningchat-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      },
      {
        id: 'nnus',
        icon: '🪪',
        name: '自设管家',
        desc: '通用自设人设与分组管理',
        open: () => {
          if (WIN.__NNUS_BRIDGE__ && typeof WIN.__NNUS_BRIDGE__.open === 'function') { WIN.__NNUS_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNUS_OPEN__ === 'function') { WIN.__NNUS_OPEN__(); return true; }
          const fab = DOC.getElementById('nnus-fab') || DOC.getElementById('ninguser-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      },
      {
        id: 'nnbx',
        icon: '💭',
        name: '摸鱼小窗',
        desc: '轻量级平行摸鱼对话小窗',
        open: () => {
          if (WIN.__NNBX_BRIDGE__ && typeof WIN.__NNBX_BRIDGE__.open === 'function') { WIN.__NNBX_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNBX_OPEN__ === 'function') { WIN.__NNBX_OPEN__(); return true; }
          const fab = DOC.getElementById('nnbx-fab') || DOC.getElementById('ningbox-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      },
      {
        id: 'nnfb',
        icon: '🌀',
        name: '无限流副本',
        desc: '无限流副本与规则怪谈生成',
        open: () => {
          if (WIN.__NNFB_BRIDGE__ && typeof WIN.__NNFB_BRIDGE__.open === 'function') { WIN.__NNFB_BRIDGE__.open(); return true; }
          if (typeof WIN.__NNFB_OPEN__ === 'function') { WIN.__NNFB_OPEN__(); return true; }
          const fab = DOC.getElementById('nnfb-fab') || DOC.getElementById('ningfb-fab');
          if (fab) { fab.click(); return true; }
          return false;
        }
      }
    ];
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(440px,94vw);display:flex;flex-direction:column;gap:10px;">
        <div class="nnps-card-title">
          <span>👽 宁宁外星科技全家桶 · 快捷传送</span>
          <button type="button" class="nnps-btn sm" id="nnps-sj-close">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${apps.map(a => `
            <button type="button" class="nnps-wb-item" data-sjump="${a.id}" style="text-align:left;cursor:pointer;background:var(--nnps-surface);color:var(--nnps-text);border:1px solid var(--nnps-border);padding:10px;border-radius:12px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:4px;">
              <div style="font-weight:700;font-size:13px;">${a.icon} ${escHtml(a.name)}</div>
              <div class="nnps-muted" style="font-size:11px;line-height:1.35;">${escHtml(a.desc)}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    const close = () => mask.remove();
    mask.querySelector('#nnps-sj-close').onclick = close;
    mask.onclick = (e) => { if (e.target === mask) close(); };
    mask.querySelectorAll('[data-sjump]').forEach(btn => {
      btn.onclick = () => {
        const app = apps.find(x => x.id === btn.getAttribute('data-sjump'));
        if (!app) return;
        close();
        closeModal(false);
        const ok = app.open();
        if (!ok) {
          openModal();
          showToast(`未检测到「${app.name}」运行，请先确认已在酒馆助手启用该脚本 🛸`, 'error');
        }
      };
    });
    overlayEl.appendChild(mask);
  }

  // ==================== 通用原生 <select> 自动接管器 (v2.3.1) ====================

  const CUSTOM_SELECT_SHEET_ID = 'nnps-custom-select-sheet-mask';
  const selectProxyMap = new WeakMap();

  function closeCustomSelectSheet() {
    DOC.getElementById(CUSTOM_SELECT_SHEET_ID)?.remove();
  }

  function getSelectDisplayLabel(selectEl) {
    if (!selectEl) return '请选择';
    const opt = (selectEl.selectedOptions && selectEl.selectedOptions[0])
      || (selectEl.options && selectEl.selectedIndex >= 0 ? selectEl.options[selectEl.selectedIndex] : null);
    const txt = opt ? String(opt.textContent || opt.label || opt.value || '').trim() : '';
    return txt || '请选择';
  }

  function syncSelectProxy(selectEl) {
    if (!selectEl) return;
    const btn = selectProxyMap.get(selectEl);
    if (!btn || !btn.isConnected) return;
    const labelEl = btn.querySelector('.nnps-select-proxy-label');
    if (labelEl) labelEl.textContent = getSelectDisplayLabel(selectEl);
    btn.disabled = Boolean(selectEl.disabled);
    btn.setAttribute('aria-disabled', selectEl.disabled ? 'true' : 'false');
    if (selectEl.title) btn.title = selectEl.title;
  }

  function openCustomSelectSheet(selectEl) {
    if (!selectEl || selectEl.disabled) return;
    closeCustomSelectSheet();

    const isLight = store.theme === 'light';
    const bg = isLight ? 'rgba(252,250,247,0.96)' : 'rgba(22,26,40,0.95)';
    const textColor = isLight ? '#1e293b' : '#f1f5f9';
    const mutedColor = isLight ? 'rgba(30,41,59,0.62)' : 'rgba(241,245,249,0.62)';
    const borderColor = isLight ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.16)';
    const itemBg = isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.06)';
    const activeBg = isLight ? 'rgba(124,108,246,0.16)' : 'rgba(124,108,246,0.28)';
    const activeBorder = isLight ? 'rgba(124,108,246,0.55)' : 'rgba(139,124,248,0.72)';

    // Collect items preserving <optgroup> headers
    const entries = [];
    let optCount = 0;
    const walk = (node, groupLabel) => {
      const children = Array.from(node.children || []);
      children.forEach(ch => {
        const tag = String(ch.tagName || '').toUpperCase();
        if (tag === 'OPTGROUP') {
          entries.push({ type: 'group', label: String(ch.label || '').trim() });
          walk(ch, String(ch.label || '').trim());
        } else if (tag === 'OPTION') {
          optCount += 1;
          entries.push({
            type: 'option',
            value: ch.value,
            label: String(ch.textContent || ch.label || ch.value || '').trim(),
            disabled: Boolean(ch.disabled),
            selected: ch.value === selectEl.value,
            groupLabel: groupLabel || ''
          });
        }
      });
    };
    walk(selectEl, '');

    let sheetTitle = '请选择';
    if (selectEl.id) {
      const lbl = selectEl.ownerDocument?.querySelector(`label[for="${selectEl.id}"]`);
      if (lbl && lbl.textContent) sheetTitle = lbl.textContent.trim().slice(0, 32);
    }
    if (sheetTitle === '请选择' && selectEl.previousElementSibling) {
      const prev = selectEl.previousElementSibling;
      const pt = String(prev.textContent || '').trim().replace(/[：:]\s*$/, '');
      if (pt && pt.length <= 24) sheetTitle = pt;
    }

    const mask = DOC.createElement('div');
    mask.id = CUSTOM_SELECT_SHEET_ID;
    mask.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:2147483600 !important',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(14px, env(safe-area-inset-top)) 12px max(14px, env(safe-area-inset-bottom))',
      'box-sizing:border-box',
      'background:rgba(8,10,18,0.48)',
      'backdrop-filter:blur(6px)',
      '-webkit-backdrop-filter:blur(6px)'
    ].join(';');

    const card = DOC.createElement('div');
    card.style.cssText = [
      'width:calc(100vw - 24px)',
      'max-width:440px',
      'max-height:78dvh',
      'margin:auto 0',
      'flex-shrink:0',
      'display:flex',
      'flex-direction:column',
      'gap:8px',
      'padding:14px',
      'border-radius:18px',
      'box-sizing:border-box',
      `background:${bg}`,
      `color:${textColor}`,
      `border:1px solid ${borderColor}`,
      'box-shadow:0 20px 52px rgba(0,0,0,0.44)',
      'backdrop-filter:blur(22px) saturate(160%)',
      '-webkit-backdrop-filter:blur(22px) saturate(160%)',
      'font-family:inherit'
    ].join(';');

    const hd = DOC.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;';
    const titleEl = DOC.createElement('div');
    titleEl.style.cssText = 'font-size:14px;font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    titleEl.textContent = sheetTitle;
    const closeBtn = DOC.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '取消';
    closeBtn.style.cssText = `appearance:none;border:1px solid ${borderColor};background:transparent;color:${textColor};padding:4px 10px;border-radius:999px;font-size:12px;cursor:pointer;flex-shrink:0;`;
    closeBtn.onclick = () => closeCustomSelectSheet();
    hd.appendChild(titleEl);
    hd.appendChild(closeBtn);
    card.appendChild(hd);

    let searchIn = null;
    if (optCount >= 8) {
      searchIn = DOC.createElement('input');
      searchIn.type = 'search';
      searchIn.placeholder = '🔍 搜索选项...';
      searchIn.style.cssText = `width:100%;box-sizing:border-box;flex-shrink:0;padding:8px 11px;border-radius:10px;border:1px solid ${borderColor};background:${itemBg};color:${textColor};font-size:13px;outline:none;`;
      card.appendChild(searchIn);
    }

    const listEl = DOC.createElement('div');
    listEl.style.cssText = 'display:flex;flex-direction:column;gap:6px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;min-height:0;padding-right:2px;';
    card.appendChild(listEl);

    const renderList = (kwRaw) => {
      const kw = String(kwRaw || '').trim().toLowerCase();
      listEl.innerHTML = '';
      let matchedAny = false;
      let pendingGroup = null;
      let activeBtn = null;

      entries.forEach(item => {
        if (item.type === 'group') {
          pendingGroup = item.label;
          return;
        }
        if (kw && !item.label.toLowerCase().includes(kw) && !item.groupLabel.toLowerCase().includes(kw)) {
          return;
        }
        if (pendingGroup) {
          const gEl = DOC.createElement('div');
          gEl.textContent = pendingGroup;
          gEl.style.cssText = `font-size:11px;font-weight:700;color:${mutedColor};padding:6px 4px 2px;flex-shrink:0;`;
          listEl.appendChild(gEl);
          pendingGroup = null;
        }
        matchedAny = true;
        const optBtn = DOC.createElement('button');
        optBtn.type = 'button';
        optBtn.disabled = item.disabled;
        optBtn.style.cssText = [
          'appearance:none',
          'flex-shrink:0',
          'min-height:42px',
          'width:100%',
          'padding:9px 12px',
          'border-radius:11px',
          `border:1px solid ${item.selected ? activeBorder : borderColor}`,
          `background:${item.selected ? activeBg : itemBg}`,
          `color:${textColor}`,
          `font-weight:${item.selected ? '700' : '500'}`,
          'font-size:13px',
          'line-height:1.35',
          'white-space:normal',
          'word-break:break-word',
          'text-align:left',
          'display:flex',
          'align-items:center',
          'justify-content:space-between',
          'gap:8px',
          'box-sizing:border-box',
          `opacity:${item.disabled ? '0.45' : '1'}`,
          `cursor:${item.disabled ? 'not-allowed' : 'pointer'}`
        ].join(';');
        const spanTxt = DOC.createElement('span');
        spanTxt.style.cssText = 'flex:1;min-width:0;';
        spanTxt.textContent = item.label || item.value || '（空）';
        optBtn.appendChild(spanTxt);
        if (item.selected) {
          const tick = DOC.createElement('span');
          tick.textContent = '✓';
          tick.style.cssText = 'flex-shrink:0;font-weight:800;';
          optBtn.appendChild(tick);
          activeBtn = optBtn;
        }
        if (!item.disabled) {
          optBtn.onclick = () => {
            selectEl.value = item.value;
            syncSelectProxy(selectEl);
            closeCustomSelectSheet();
            selectEl.dispatchEvent(new Event('input', { bubbles: true }));
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          };
        }
        listEl.appendChild(optBtn);
      });

      if (!matchedAny) {
        const empty = DOC.createElement('div');
        empty.textContent = '没有匹配的选项';
        empty.style.cssText = `padding:18px 8px;text-align:center;font-size:12.5px;color:${mutedColor};`;
        listEl.appendChild(empty);
      }
      if (activeBtn && !kw) {
        setTimeout(() => {
          try { activeBtn.scrollIntoView({ block: 'center' }); } catch (_) {}
        }, 0);
      }
    };

    renderList('');

    if (searchIn) {
      let isComposing = false;
      searchIn.addEventListener('compositionstart', () => { isComposing = true; });
      searchIn.addEventListener('compositionend', () => {
        isComposing = false;
        renderList(searchIn.value);
      });
      searchIn.addEventListener('input', () => {
        if (isComposing) return;
        renderList(searchIn.value);
      });
    }

    mask.appendChild(card);
    mask.addEventListener('click', (e) => {
      if (e.target === mask) closeCustomSelectSheet();
    });
    (DOC.documentElement || DOC.body).appendChild(mask);
  }

  function upgradeAllSelects(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return;
    const list = container.querySelectorAll('select');
    list.forEach(selectEl => {
      if (selectEl.dataset.nnSelectUpgraded === '1') {
        syncSelectProxy(selectEl);
        return;
      }
      selectEl.dataset.nnSelectUpgraded = '1';
      selectEl.classList.add('nnps-native-select-hidden');

      const btn = DOC.createElement('button');
      btn.type = 'button';
      btn.className = 'nnps-select nnps-select-proxy';

      // Inherit key inline layout styles from original <select>
      const s = selectEl.style;
      if (s.flex) btn.style.flex = s.flex;
      if (s.width) btn.style.width = s.width;
      if (s.minWidth) btn.style.minWidth = s.minWidth;
      if (s.maxWidth) btn.style.maxWidth = s.maxWidth;
      if (s.fontSize) btn.style.fontSize = s.fontSize;
      if (s.padding) btn.style.padding = s.padding;
      if (s.height) btn.style.height = s.height;
      if (s.background) btn.style.background = s.background;
      if (s.color) btn.style.color = s.color;
      if (s.border) btn.style.border = s.border;
      if (s.borderRadius) btn.style.borderRadius = s.borderRadius;
      if (selectEl.id) btn.dataset.proxyFor = selectEl.id;

      const labelSpan = DOC.createElement('span');
      labelSpan.className = 'nnps-select-proxy-label';
      labelSpan.textContent = getSelectDisplayLabel(selectEl);
      const caretSpan = DOC.createElement('span');
      caretSpan.className = 'nnps-select-proxy-caret';
      caretSpan.textContent = '▾';
      btn.appendChild(labelSpan);
      btn.appendChild(caretSpan);

      btn.disabled = Boolean(selectEl.disabled);
      btn.setAttribute('aria-disabled', selectEl.disabled ? 'true' : 'false');
      if (selectEl.title) btn.title = selectEl.title;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCustomSelectSheet(selectEl);
      });

      selectEl.addEventListener('change', () => syncSelectProxy(selectEl));
      selectProxyMap.set(selectEl, btn);
      if (selectEl.parentNode) {
        selectEl.parentNode.insertBefore(btn, selectEl.nextSibling);
      }
    });
  }

  function ensureSelectObserver(rootEl) {
    if (!rootEl || typeof MutationObserver !== 'function') return;
    if (uiState.selectObserver && uiState.selectObserverRoot === rootEl) return;
    if (uiState.selectObserver) {
      try { uiState.selectObserver.disconnect(); } catch (_) {}
      uiState.selectObserver = null;
    }
    const obs = new MutationObserver((mutations) => {
      let hasAdded = false;
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length) {
          hasAdded = true;
          break;
        }
      }
      if (!hasAdded) return;
      clearTimeout(uiState.selectObserverTimer);
      uiState.selectObserverTimer = setTimeout(() => {
        if (overlayEl && overlayEl.isConnected) upgradeAllSelects(overlayEl);
      }, 30);
    });
    try {
      obs.observe(rootEl, { childList: true, subtree: true });
      uiState.selectObserver = obs;
      uiState.selectObserverRoot = rootEl;
    } catch (_) {}
  }

  function renderModal() {
    if (!overlayEl) return;
    const modal = overlayEl.querySelector('#nnps-modal');
    if (!modal) return;
    const prevScroll = modal.querySelector('.nnps-body')?.scrollTop || 0;
    const savedInnerScrolls = new Map();
    modal.querySelectorAll('[data-scroll-key]').forEach(el => {
      const k = el.getAttribute('data-scroll-key');
      if (k) savedInnerScrolls.set(k, el.scrollTop || 0);
    });
    const status = getActiveStatusBanner();
    modal.classList.toggle('expanded', Boolean(uiState.modalExpanded));
    const inChatRoom = uiState.activeTab === 'bubble' || (uiState.activeTab === 'generate' && uiState.chatRoomOpen);

    modal.innerHTML = `
      <div class="nnps-header">
        <div class="nnps-title-wrap">
          <span class="nnps-title">✨ 宁宁人设工坊</span>
          <button type="button" class="nnps-ver-btn" id="nnps-open-changelog" title="点击查看更新日志">v${VERSION}</button>
        </div>
        <div class="nnps-header-actions">
          ${readSharedUfoConfig().showHeaderUfoBtn ? `<button class="nnps-btn nnps-icon-btn" id="nnps-suite-jump-btn" title="👽 宁宁外星科技全家桶快捷传送">🛸</button>` : ''}
          <button class="nnps-btn nnps-icon-btn" id="nnps-toggle-expand" title="${uiState.modalExpanded ? '还原窗口大小' : '放大到全屏视野'}">${uiState.modalExpanded ? '🗗' : '⛶'}</button>
          <button class="nnps-btn nnps-icon-btn" id="nnps-quick-theme" title="切换主题（当前：${escHtml(getThemeLabel(store.theme))}）">${getThemeIcon(store.theme)}</button>
          <button class="nnps-btn nnps-icon-btn" id="nnps-close-btn" title="关闭面板">✕</button>
        </div>
      </div>
      <div class="nnps-top-nav" ${inChatRoom ? 'style="padding-bottom:6px;"' : ''}>
        <div class="nnps-tabs">
          <button class="nnps-tab ${!inChatRoom && uiState.activeTab === 'generate' ? 'active' : ''}" data-tab="generate">✨ 创作工坊</button>
          <button class="nnps-tab ${inChatRoom ? 'active' : ''}" data-tab="bubble">🫧 灵感泡泡</button>
          <button class="nnps-tab ${uiState.activeTab === 'history' ? 'active' : ''}" data-tab="history">🕒 历史${historyList.length ? ` (${historyList.length})` : ''}</button>
          <button class="nnps-tab ${uiState.activeTab === 'personas' ? 'active' : ''}" data-tab="personas">🪪 自设速查</button>
          <button class="nnps-tab ${uiState.activeTab === 'banned' ? 'active' : ''}" data-tab="banned">🚫 禁词</button>
          <button class="nnps-tab ${uiState.activeTab === 'settings' ? 'active' : ''}" data-tab="settings">⚙️ 设置</button>
        </div>
        ${!inChatRoom ? `
          <div class="nnps-status-bar">
            <div class="nnps-status-chips">
              <button type="button" class="nnps-status-chip" id="nnps-chip-load-user" title="点击快速载入当前 {{user}} 人设到优化区">👤 <b>${escHtml(status.userName)}</b></button>
              <button type="button" class="nnps-status-chip" id="nnps-chip-load-char" title="点击读取当前角色卡主设定与绑定世界书">🎭 <b>${escHtml(status.charName)}</b>${uiState.detectedChar && uiState.detectedChar.books.length ? `<span class="nnps-muted">· ${uiState.detectedChar.books.length}书</span>` : ''}</button>
            </div>
            <button class="nnps-btn sm" id="nnps-refresh-status" title="刷新当前角色与人设状态" style="padding:2px 7px;font-size:11px;flex-shrink:0;">🔄</button>
          </div>
        ` : ''}
      </div>
      ${inChatRoom ? renderCoCreationChatRoom() : `
        <div class="nnps-body" id="nnps-body">
          ${uiState.activeTab === 'generate' ? renderGenerateTab()
            : uiState.activeTab === 'history' ? renderHistorySubTab()
            : uiState.activeTab === 'personas' ? renderPersonasTab()
            : uiState.activeTab === 'banned' ? renderBannedTab()
            : renderSettingsTab()}
        </div>
      `}
    `;

    bindModalEvents(modal);
    upgradeAllSelects(overlayEl);
    ensureSelectObserver(overlayEl);
    const restoreScrolls = () => {
      if (inChatRoom) {
        const msgBox = modal.querySelector('#nnps-cr-messages');
        if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
      } else {
        const bodyEl = modal.querySelector('.nnps-body');
        if (bodyEl && prevScroll > 0) bodyEl.scrollTop = prevScroll;
      }
      savedInnerScrolls.forEach((top, k) => {
        const el = modal.querySelector(`[data-scroll-key="${k}"]`);
        if (el && top > 0) el.scrollTop = top;
      });
    };
    restoreScrolls();
    requestAnimationFrame(() => requestAnimationFrame(restoreScrolls));
  }

  // ==================== Tab 1: 生成与优化 ====================


  function estimateCurrentPromptTokens() {
    try {
      const { systemPrompt, userPrompt } = buildPromptPair();
      const sys = estimateTokens(systemPrompt || '');
      const usr = estimateTokens(userPrompt || '');
      return { total: sys + usr, sys, usr };
    } catch (_) {
      return { total: 0, sys: 0, usr: 0 };
    }
  }

  function renderPromptTokenBadgeHtml() {
    const info = estimateCurrentPromptTokens();
    const cls = info.total > 12000 ? 'danger' : info.total > 6000 ? 'warn' : '';
    const tip = info.total > 12000 ? ' · 🔥 偏长，建议精简世界书或参考' : info.total > 6000 ? ' · ⚠️ 较长' : '';
    return `<span class="nnps-tok-pill ${cls}" data-prompt-token-badge="1" title="发送给 AI 的系统提示词 + 用户输入 + 选中世界书/参考总计预估">📊 本次输入约 ${info.total} tok${tip}</span>`;
  }

  function updatePromptTokenBadge(modal) {
    if (!modal) return;
    const els = modal.querySelectorAll('[data-prompt-token-badge]');
    if (!els.length) return;
    const info = estimateCurrentPromptTokens();
    const cls = 'nnps-tok-pill ' + (info.total > 12000 ? 'danger' : info.total > 6000 ? 'warn' : '');
    const tip = info.total > 12000 ? ' · 🔥 偏长，建议精简世界书或参考' : info.total > 6000 ? ' · ⚠️ 较长' : '';
    const txt = `📊 本次输入约 ${info.total} tok${tip}`;
    els.forEach(el => {
      el.className = cls;
      el.textContent = txt;
    });
  }


  function getActiveBubblePromptObj() {
    return (store.bubblePrompts || []).find(p => p.id === store.activeBubblePromptId)
      || (store.bubblePrompts && store.bubblePrompts[0])
      || DEFAULT_BUBBLE_PROMPTS[0];
  }

  let _autoMountSyncName = '';
  function getBubbleMountedCharContext() {
    if (store.bubbleAutoMountChar === false) {
      return { mounted: false, charName: '', mainText: '', wbEntries: [], totalTok: 0 };
    }
    const ch = getCurrentCharacterInfo();
    const validCh = (ch && !isCharBlacklisted(ch.name)) ? ch : null;
    let charName = validCh ? validCh.name : (uiState.mountedCharName || (uiState.cardMeta && uiState.cardMeta.name) || '');
    let mainText = '';
    let wbEntries = [];

    if (validCh && uiState.mountedCharName !== validCh.name) {
      // 检测到已切换新角色：立刻用新角色主设定，绝不残留旧角色世界书，并在后台静默拉取新角色绑定世界书
      mainText = formatCharMainPersonaText(validCh).trim();
      wbEntries = [];
      if (_autoMountSyncName !== validCh.name) {
        _autoMountSyncName = validCh.name;
        Promise.resolve().then(() => loadCurrentCharacterIntoStudio({ silent: true, fromAuto: true, force: true }))
          .finally(() => { if (_autoMountSyncName === validCh.name) _autoMountSyncName = ''; });
      }
    } else {
      mainText = (uiState.mountedCharText && uiState.mountedCharText.trim())
        ? uiState.mountedCharText.trim()
        : (validCh ? formatCharMainPersonaText(validCh).trim() : '');
      wbEntries = Array.isArray(uiState.mountedCharWbEntries) ? uiState.mountedCharWbEntries : [];
    }

    const wbTextLen = wbEntries.reduce((s, e) => s + (e.tokens || estimateTokens(e.content || '')), 0);
    const totalTok = (mainText ? estimateTokens(mainText) : 0) + wbTextLen;
    return {
      mounted: Boolean(mainText || wbEntries.length),
      charName,
      mainText,
      wbEntries,
      totalTok
    };
  }

  function parseLooseWbMeta(rawText, fallbackTitle, idxOffset, defaultUserSide) {
    const text = String(rawText || '').trim();
    const lines = text.split(/\r?\n/);
    let foundTitle = '';
    let foundLight = '';
    let foundKeys = '';
    let foundPos = '';
    let foundRole = '';
    let foundDepth = '';
    let foundOrder = '';
    const metaLineIdx = new Set();
    let bodyStartIdx = 0;

    const scanLimit = Math.min(lines.length, 16);
    const cleanedHead = [];
    let hasExplicitWbMarker = /===WB_META===|===ENTRY_START===/i.test(text.slice(0, 260));
    for (let i = 0; i < scanLimit; i++) {
      const raw = lines[i].trim();
      const clean = raw
        .replace(/^[-*•>#+\s]+/, '')
        .replace(/^\*\*(.+?)\*\*/, '$1')
        .replace(/\*\*/g, '')
        .replace(/^【([^】]+)】\s*[:：]?/, '$1：')
        .trim();
      cleanedHead.push(clean);
      if (!hasExplicitWbMarker && /^(?:TITLE|LIGHT|KEYS|KEY|POSITION|ROLE|DEPTH|ORDER|条目标题|条目名|条目名称|触发方式|触发模式|灯色|蓝绿灯|触发类型|激活方式|触发词|触发关键词|关键词|关键字|插入位置|插入深度|角色侧|注入角色)\s*[:：]/i.test(clean)) {
        hasExplicitWbMarker = true;
      }
    }

    for (let i = 0; i < scanLimit; i++) {
      const clean = cleanedHead[i];
      if (!clean) continue;
      if (hasExplicitWbMarker && /^(?:CONTENT|正文|内容|设定正文|条目正文|设定内容)\s*[:：]?\s*$/i.test(clean)) {
        metaLineIdx.add(i);
        bodyStartIdx = i + 1;
        break;
      }
      let matched = false;
      const titleRe = hasExplicitWbMarker
        ? /^(?:TITLE|标题|条目标题|条目名|条目名称|名称)\s*[:：]\s*(.+)$/i
        : /^(?:TITLE|条目标题|条目名|条目名称)\s*[:：]\s*(.+)$/i;
      const mTitle = clean.match(titleRe);
      if (mTitle && !foundTitle) { foundTitle = mTitle[1].trim().replace(/^[【\["'《]+|[】\]"'》]+$/g, ''); matched = true; }
      const mLight = clean.match(/^(?:LIGHT|触发方式|触发模式|灯色|蓝绿灯|触发类型|激活方式)\s*[:：]\s*(.+)$/i);
      if (mLight && !foundLight) {
        const v = mLight[1].trim();
        if (/(?:^|[^\u4e00-\u9fff])绿灯|^绿$|green|selective|关键词/i.test(v)) foundLight = 'green';
        else if (/(?:^|[^\u4e00-\u9fff])蓝灯|^蓝$|blue|constant|常驻/i.test(v)) foundLight = 'blue';
        matched = true;
      }
      const mKeys = clean.match(/^(?:KEYS|关键词|触发词|触发关键词|关键字|KEY)\s*[:：]\s*(.+)$/i);
      if (mKeys && !foundKeys) {
        const kv = mKeys[1].trim();
        if (!/^(?:无|无（蓝灯）|空|none|n\/a|-)$/i.test(kv)) foundKeys = kv;
        matched = true;
      }
      const posRe = hasExplicitWbMarker
        ? /^(?:POSITION|位置|插入位置)\s*[:：]\s*(.+)$/i
        : /^(?:POSITION|插入位置)\s*[:：]\s*(.+)$/i;
      const mPos = clean.match(posRe);
      if (mPos && !foundPos) { foundPos = mPos[1].trim(); matched = true; }
      const mRole = clean.match(/^(?:ROLE|角色侧|注入角色)\s*[:：]\s*(.+)$/i);
      if (mRole && !foundRole) { foundRole = mRole[1].trim(); matched = true; }
      const mDepth = clean.match(/^(?:DEPTH|深度|插入深度)\s*[:：]\s*(\d+)/i);
      if (mDepth && !foundDepth) { foundDepth = mDepth[1]; matched = true; }
      const mOrder = clean.match(/^(?:ORDER|顺序|优先级)\s*[:：]\s*(\d+)/i);
      if (mOrder && !foundOrder) { foundOrder = mOrder[1]; matched = true; }
      if (matched) metaLineIdx.add(i);
    }

    const preserveLooseLight = Boolean(foundLight) || (typeof uiState !== 'undefined' && (uiState.targetType === 'multi_anchor' || uiState.targetType === 'chat_memory'));
    let light = foundLight || (/(?:^|[^\u4e00-\u9fff])绿灯|selective/i.test(text.slice(0, 220)) ? 'green' : (store.prefs.wbLightPref === 'green' ? 'green' : 'blue'));
    if (!preserveLooseLight) {
      if (store.prefs.wbLightPref === 'blue') light = 'blue';
      else if (store.prefs.wbLightPref === 'green') light = 'green';
    }

    let posToken = '';
    if (/before_char|角色定义前/i.test(foundPos)) posToken = 'before_char';
    else if (/after_char|角色定义后/i.test(foundPos)) posToken = 'after_char';
    else if (/at_depth|@D|深度/i.test(foundPos)) posToken = 'at_depth';

    let roleToken = '';
    if (/user|用户/i.test(foundRole) || /用户侧|user/i.test(foundPos)) roleToken = 'user';
    else if (/assistant|ai/i.test(foundRole)) roleToken = 'assistant';
    else if (/system|系统/i.test(foundRole)) roleToken = 'system';

    const norm = normalizeWbPosition(posToken, roleToken, !!defaultUserSide);
    const depth = foundDepth ? Math.max(0, Math.min(99, Number(foundDepth))) : (norm.role === 'user' ? 2 : 4);
    const order = foundOrder ? Math.max(0, Math.min(9999, Number(foundOrder))) : (100 + (idxOffset || 0) * 10);
    const cleaned = sanitizeGreenKeys(foundKeys, light);

    let title = foundTitle;
    if (!title) {
      const firstLine = (lines.find((l, idx) => l.trim() && !metaLineIdx.has(idx)) || lines.find(l => l.trim()) || '').trim();
      title = firstLine
        .replace(/^#\s*>>>\s*|\s*<<<$/g, '')
        .replace(/^[#*>`\-\s【\[]+|[\]】\s]+$/g, '')
        .replace(/^(?:标题|条目名|TITLE)\s*[:：]\s*/i, '')
        .slice(0, 26)
        .trim();
    }
    if (!title || title.length < 2) title = fallbackTitle || '泡泡生成条目';

    let content = text;
    if (hasExplicitWbMarker && metaLineIdx.size >= 2) {
      const kept = lines.filter((_, idx) => idx >= bodyStartIdx && !metaLineIdx.has(idx)).join('\n').trim();
      if (kept) content = kept;
    }

    return {
      meta: {
        title,
        keys: cleaned.keys,
        keysCleaned: cleaned.removed,
        light,
        position: norm.position,
        role: norm.role,
        depth,
        order
      },
      content,
      hasMeta: metaLineIdx.size > 0
    };
  }

  function extractBubbleWbItems(rawText) {
    const defaultUserSide = uiState.targetType === 'user';
    const batch = parseBatchEntries(rawText, defaultUserSide);
    if (batch.length > 0) {
      const enriched = batch.map((it, idx) => {
        const dest = it.dest || 'worldbook';
        if (dest !== 'worldbook' || (it.keys && it.keys.trim())) return { ...it, dest };
        const loose = parseLooseWbMeta(it.content || '', it.title, idx, defaultUserSide);
        return loose.hasMeta ? { ...it, ...loose.meta, dest, content: loose.content } : { ...it, dest };
      });
      return { kind: 'batch', items: enriched };
    }
    const single = parseSingleWbMeta(rawText, defaultUserSide);
    if (single.meta) {
      const dest = single.meta.dest || 'worldbook';
      return {
        kind: 'single',
        meta: { ...single.meta, dest },
        content: single.content,
        items: [{ ...single.meta, dest, content: single.content }]
      };
    }
    // 兜底：泡泡未输出 ===WB_META=== 时，兼容中文/Markdown 标注提取标题、灯色和关键词
    const loose = parseLooseWbMeta(rawText, '泡泡生成条目', 0, defaultUserSide);
    return {
      kind: loose.hasMeta ? 'single' : 'fallback',
      meta: { ...loose.meta, dest: 'worldbook' },
      content: loose.content,
      items: [{ ...loose.meta, dest: 'worldbook', content: loose.content }]
    };
  }

  function openBubblePromptEditorModal() {
    if (!overlayEl) return;
    let editId = store.activeBubblePromptId || (store.bubblePrompts[0] && store.bubblePrompts[0].id) || 'bp_natural';
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    const renderDlg = () => {
      const list = store.bubblePrompts || [];
      const cur = list.find(x => x.id === editId) || list[0] || DEFAULT_BUBBLE_PROMPTS[0];
      editId = cur.id;
      mask.innerHTML = `
        <div class="nnps-subdialog" style="width:min(600px,95vw);display:flex;flex-direction:column;gap:9px;">
          <div class="nnps-card-title">
            <span>🫧 编辑灵感泡泡提示词（随时自定义）</span>
            <button type="button" class="nnps-btn sm" id="nnps-bpe-close">✕</button>
          </div>
          <div class="nnps-row" style="gap:6px;">
            <select class="nnps-select" id="nnps-bpe-sel" style="flex:1;min-width:140px;">
              ${list.map(p => `<option value="${escHtml(p.id)}" ${p.id === cur.id ? 'selected' : ''}>${escHtml(p.name)}</option>`).join('')}
            </select>
            <button type="button" class="nnps-btn sm" id="nnps-bpe-new">➕ 新建</button>
          </div>
          <div>
            <label class="nnps-label">预设名称</label>
            <input class="nnps-input" id="nnps-bpe-name" value="${escHtml(cur.name)}" />
          </div>
          <div>
            <label class="nnps-label">泡泡系统提示词（直接决定泡泡说话方式、扩写尺度与标点习惯）</label>
            <textarea class="nnps-textarea" id="nnps-bpe-body" style="min-height:190px;line-height:1.58;">${escHtml(cur.prompt)}</textarea>
          </div>
          <div class="nnps-row" style="justify-content:space-between;gap:6px;">
            <div class="nnps-row" style="gap:6px;">
              ${cur.builtin
                ? `<button type="button" class="nnps-btn sm" id="nnps-bpe-reset">↩️ 恢复默认</button>`
                : `<button type="button" class="nnps-btn sm danger" id="nnps-bpe-del">🗑️ 删除</button>`
              }
            </div>
            <div class="nnps-row" style="gap:6px;">
              <button type="button" class="nnps-btn sm" id="nnps-bpe-cancel">关闭</button>
              <button type="button" class="nnps-btn sm primary" id="nnps-bpe-save">💾 保存并启用</button>
            </div>
          </div>
        </div>
      `;
      const close = () => mask.remove();
      mask.querySelector('#nnps-bpe-close').onclick = close;
      mask.querySelector('#nnps-bpe-cancel').onclick = close;
      mask.onclick = (e) => { if (e.target === mask) close(); };
      mask.querySelector('#nnps-bpe-sel').onchange = (e) => { editId = e.target.value; renderDlg(); };
      mask.querySelector('#nnps-bpe-new').onclick = () => {
        const nid = 'bp_' + Date.now();
        store.bubblePrompts.push({
          id: nid,
          name: '我的泡泡提示词 ' + store.bubblePrompts.length,
          builtin: false,
          prompt: DEFAULT_BUBBLE_PROMPTS[0].prompt
        });
        editId = nid;
        store.activeBubblePromptId = nid;
        saveStore();
        renderDlg();
      };
      const rstBtn = mask.querySelector('#nnps-bpe-reset');
      if (rstBtn) rstBtn.onclick = () => {
        const def = DEFAULT_BUBBLE_PROMPTS.find(x => x.id === cur.id);
        if (def) {
          cur.name = def.name;
          cur.prompt = def.prompt;
          saveStore();
          showToast('已恢复该泡泡预设默认内容', 'success');
          renderDlg();
        }
      };
      const delBtn = mask.querySelector('#nnps-bpe-del');
      if (delBtn) delBtn.onclick = () => {
        store.bubblePrompts = store.bubblePrompts.filter(x => x.id !== cur.id);
        editId = store.bubblePrompts[0]?.id || 'bp_natural';
        store.activeBubblePromptId = editId;
        saveStore();
        showToast('已删除该自定义泡泡提示词');
        renderDlg();
      };
      mask.querySelector('#nnps-bpe-save').onclick = () => {
        cur.name = mask.querySelector('#nnps-bpe-name').value.trim() || cur.name;
        cur.prompt = mask.querySelector('#nnps-bpe-body').value;
        store.activeBubblePromptId = cur.id;
        saveStore();
        close();
        showToast(`已保存并启用泡泡提示词「${cur.name}」`, 'success');
        renderModal();
      };
    };
    overlayEl.appendChild(mask);
    renderDlg();
  }

  function getBubbleContextPayload() {
    const msgs = uiState.interviewHistory || [];
    const pinned = [];
    const unpinned = [];
    msgs.forEach((m, idx) => {
      if (m.pinned) pinned.push({ m, idx });
      else unpinned.push({ m, idx });
    });
    const winN = Number(uiState.chatWindowSize) || 10;
    const recentUnpinned = unpinned.slice(-winN);
    const droppedCount = Math.max(0, unpinned.length - recentUnpinned.length);
    const selected = [...pinned, ...recentUnpinned].sort((a, b) => a.idx - b.idx).map(x => x.m);
    const textParts = [];
    if (uiState.chatMemo && uiState.chatMemo.trim()) textParts.push(uiState.chatMemo.trim());
    if (uiState.userInputText && uiState.userInputText.trim()) textParts.push(uiState.userInputText.trim());
    if (uiState.refCharText && uiState.refCharText.trim()) textParts.push(uiState.refCharText.trim().slice(0, 1200));
    selected.forEach(m => textParts.push(m.text || ''));
    const mountedCtx = getBubbleMountedCharContext();
    const bubbleWbEntries = Array.isArray(uiState.bubbleSelectedWbEntries) ? uiState.bubbleSelectedWbEntries : [];
    const bubbleWbTok = bubbleWbEntries.reduce((s, e) => s + (e.tokens || estimateTokens(e.content || '')), 0);
    const estTok = estimateTokens(textParts.join('\n\n')) + (mountedCtx.mounted ? mountedCtx.totalTok : 0) + bubbleWbTok;
    return { selected, droppedCount, pinnedCount: pinned.length, estTok, mountedCtx, bubbleWbEntries, bubbleWbTok };
  }

  function renderCoCreationChatRoom() {
    const targetLabel = uiState.targetType === 'user' ? '👤 {{user}}'
      : uiState.targetType === 'worldbook' ? '📚 世界书'
      : uiState.targetType === 'world' ? '🌐 大世界' : '🎭 {{char}}';
    const hcLabel = (store.prefs.headcanonMode || 'strict') === 'strict' ? '🔒 严禁私设'
      : store.prefs.headcanonMode === 'light' ? '⚖️ 轻度润色' : '🎨 自由扩写';
    const toneSet = new Set(store.prefs.toneTags || []);
    const ctxInfo = getBubbleContextPayload();
    const tokCls = ctxInfo.estTok > 12000 ? 'danger' : ctxInfo.estTok > 6000 ? 'warn' : '';
    const isFree = (uiState.bubbleMode || 'free') === 'free';
    const actBp = getActiveBubblePromptObj();
    const mCtx = ctxInfo.mountedCtx || { mounted: false, charName: '', mainText: '', wbEntries: [], totalTok: 0 };

    return `
      <div class="nnps-cr-wrap">
        <div class="nnps-cr-top">
          <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:4px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;">
            <div class="nnps-row" style="gap:4px;align-items:center;flex-wrap:nowrap;flex-shrink:0;">
              <button type="button" class="nnps-btn sm" id="nnps-cr-back" style="padding:2px 7px;font-size:11px;white-space:nowrap;">← 表单</button>
              <button type="button" class="nnps-pill ${isFree ? 'active' : ''}" id="nnps-cr-mode-free" style="padding:2px 7px;font-size:11px;white-space:nowrap;" title="自由聊天：改世界书、换格式、改人设、查八股都行">✨自由</button>
              <button type="button" class="nnps-pill ${!isFree ? 'active' : ''}" id="nnps-cr-mode-int" style="padding:2px 7px;font-size:11px;white-space:nowrap;" title="先提问共创：泡泡先问 4–6 个带选项问题，不抢写">🎙️提问</button>
              <button type="button" class="nnps-pill ${store.bubbleAutoMountChar !== false && mCtx.mounted ? 'active' : ''}" id="nnps-cr-quick-mount" style="padding:2px 7px;font-size:11px;white-space:nowrap;" title="${store.bubbleAutoMountChar === false ? '后台挂载已关（点我开启）' : (mCtx.mounted ? `已自动挂载：${escHtml(mCtx.charName || '当前角色')}主设 + ${mCtx.wbEntries.length}条世界书（点击切换开关，点⚙️工具可刷新）` : '暂未读到当前角色（点⚙️工具刷新）')}">${store.bubbleAutoMountChar === false ? '🎭关' : (mCtx.mounted ? `🎭✓${mCtx.wbEntries.length ? `+${mCtx.wbEntries.length}` : ''}` : '🎭空')}</button>
              <button type="button" class="nnps-pill ${(uiState.bubbleSelectedWbEntries || []).length ? 'active' : ''}" id="nnps-cr-wb-pick" style="padding:2px 7px;font-size:11px;white-space:nowrap;" title="手动选择任意世界书条目（含角色绑定/全局启用/其他）直接挂进泡泡上下文">📚 自选世界书 (${(uiState.bubbleSelectedWbEntries || []).length})</button>
              <span class="nnps-tok-pill ${tokCls}" style="white-space:nowrap;" title="当前实际发送给泡泡的上下文估算（滑动窗口保留最近 ${uiState.chatWindowSize || 10} 条 + 钉住 ${ctxInfo.pinnedCount} 条${ctxInfo.droppedCount ? `，已滑出 ${ctxInfo.droppedCount} 条旧消息` : ''}）">📊${ctxInfo.estTok}</span>
            </div>
            <div class="nnps-row" style="gap:4px;flex-wrap:nowrap;flex-shrink:0;">
              <button type="button" class="nnps-btn sm ${uiState.chatToolsOpen ? 'primary' : ''}" id="nnps-cr-toggle-tools" style="padding:2px 7px;font-size:11px;white-space:nowrap;">⚙️ 工具/挂载${toneSet.size ? `(${toneSet.size})` : ''}${uiState.chatToolsOpen ? '▲' : '▼'}</button>
              ${uiState.interviewHistory.length >= 4 ? `<button type="button" class="nnps-btn sm" id="nnps-cr-compress" ${uiState.isGenerating ? 'disabled' : ''} style="padding:2px 6px;font-size:11px;" title="将较早的聊天浓缩成 300 字备忘，大幅节省 Token">🗜️</button>` : ''}
              ${uiState.interviewHistory.length ? `<button type="button" class="nnps-btn sm danger" id="nnps-interview-clear" style="padding:2px 6px;font-size:11px;">🗑️</button>` : ''}
              <button type="button" class="nnps-btn sm primary" id="nnps-interview-finalize" ${uiState.isGenerating ? 'disabled' : ''} style="padding:2px 8px;font-size:11px;white-space:nowrap;">✨定稿</button>
            </div>
          </div>
          ${uiState.chatToolsOpen ? `
            <div class="nnps-row" style="gap:5px;align-items:center;flex-wrap:wrap;padding-top:4px;border-top:1px dashed var(--nnps-border);">
              <button type="button" class="nnps-pill ${store.bubbleAutoMountChar !== false && mCtx.mounted ? 'active' : ''}" id="nnps-cr-toggle-mount" style="padding:2px 8px;font-size:11px;" title="开启后泡泡自动后台读取当前角色主设和已开启世界书，不用手动贴进输入框">
                ${store.bubbleAutoMountChar === false
                  ? '🎭 后台挂载已关（点我开启）'
                  : (mCtx.mounted
                      ? `🎭 已挂载：${escHtml(mCtx.charName || '当前角色')}主设 + ${mCtx.wbEntries.length}条世界书`
                      : '🎭 暂未读到当前角色/世界书')}
              </button>
              <button type="button" class="nnps-btn sm" id="nnps-cr-reload-char" style="padding:2px 7px;font-size:11px;" title="强制重新读取当前酒馆角色卡主设与所有已开启的绑定世界书">🔄 读取当前Char</button>
              <button type="button" class="nnps-pill active" id="nnps-cr-cycle-hc" style="padding:2px 8px;font-size:11px;" title="点击切换防私设档位">${hcLabel}</button>
              <button type="button" class="nnps-btn sm" id="nnps-cr-edit-bp" style="padding:2px 7px;font-size:11px;" title="切换或自定义编辑泡泡的提示词">✏️ 提示词：${escHtml((actBp.name || '').slice(0, 10))}</button>
            </div>
            <div class="nnps-row" style="gap:5px;align-items:center;flex-wrap:wrap;padding-top:2px;">
              <span class="nnps-muted" style="font-size:11px;white-space:nowrap;">🫧 泡泡提示词：</span>
              <select class="nnps-select" id="nnps-cr-bp-sel" style="flex:1;min-width:180px;width:100%;padding:3px 7px;font-size:11.5px;height:30px;">
                ${(store.bubblePrompts || []).map(p => `<option value="${escHtml(p.id)}" ${p.id === actBp.id ? 'selected' : ''}>${escHtml(p.name)}</option>`).join('')}
              </select>
              <button type="button" class="nnps-btn sm" id="nnps-cr-bp-edit-btn" style="padding:2px 7px;font-size:11px;">✏️ 编辑/新建</button>
            </div>
            <div class="nnps-row" style="gap:5px;align-items:center;flex-wrap:wrap;padding-top:2px;">
              <span class="nnps-muted" style="font-size:11px;white-space:nowrap;">💾 会话：</span>
              <select class="nnps-select" id="nnps-cr-session-sel" style="flex:1;min-width:180px;width:100%;padding:3px 7px;font-size:11.5px;height:30px;">
                ${bubbleSessionsState.sessions.map(s => `<option value="${escHtml(s.id)}" ${s.id === bubbleSessionsState.activeId ? 'selected' : ''}>${escHtml(s.title || '新对话')} (${(s.history || []).length}条)</option>`).join('')}
              </select>
              <button type="button" class="nnps-btn sm" id="nnps-cr-session-new" style="padding:2px 7px;font-size:11px;">➕ 新对话</button>
              <button type="button" class="nnps-btn sm" id="nnps-cr-session-rename" style="padding:2px 7px;font-size:11px;">✏️ 改名</button>
              <button type="button" class="nnps-btn sm danger" id="nnps-cr-session-del" style="padding:2px 7px;font-size:11px;">🗑️ 删</button>
            </div>
            <div class="nnps-row" style="gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;">
              <span class="nnps-muted" style="font-size:11px;white-space:nowrap;">基调多选：</span>
              ${TONE_TAG_OPTIONS.map(t => `
                <button type="button" class="nnps-pill ${toneSet.has(t.id) ? 'active' : ''}" data-tonetag="${t.id}" style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;">${t.label}</button>
              `).join('')}
            </div>
          ` : ''}
          ${uiState.chatMemo && uiState.chatMemo.trim() ? `
            <div style="padding:5px 9px;border-radius:9px;background:var(--nnps-surface-2);border:1px dashed var(--nnps-accent);font-size:11.5px;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              <span style="min-width:0;flex:1;line-height:1.45;"><b>🗜️ 前文备忘（长期锁定）：</b>${escHtml(uiState.chatMemo)}</span>
              <button type="button" class="nnps-btn sm" id="nnps-cr-clear-memo" style="padding:1px 6px;font-size:10px;flex-shrink:0;">清除</button>
            </div>
          ` : ''}
        </div>

        <div class="nnps-cr-messages" id="nnps-cr-messages">
          ${uiState.userInputText.trim() ? `
            <div class="nnps-cr-row user">
              <div class="nnps-cr-meta"><span>🎀 初始灵感 / 关键词</span></div>
              <div class="nnps-cr-bubble">${escHtml(uiState.userInputText.trim())}</div>
            </div>
          ` : ''}
          ${!uiState.interviewHistory.length ? `
            <div class="nnps-cr-row ai">
              <div class="nnps-cr-meta"><span>🫧 灵感泡泡</span></div>
              <div class="nnps-cr-bubble">嗨宝宝，我是你的**灵感泡泡**（叫我泡泡就好）～
• 在「✨ 自由搭档」下，你可以直接把世界书/人设丢给我，让我按指定格式改写、拆模块、或者**自检去八股和查私设**；
• 在「🎙️ 先提问」下，我会先问你几个带选项的小问题帮你聊透再定稿；
• 聊长了不用怕爆 Token——重要设定点气泡上的 **📌 钉住**，或者点顶部 **🗜️ 压缩备忘** 就行啦！</div>
            </div>
          ` : uiState.interviewHistory.map((m, idx) => `
            <div class="nnps-cr-row ${m.role}">
              <div class="nnps-cr-meta">
                <span>${m.role === 'ai' ? '🫧 泡泡' : '🎀 你'}${m.pinned ? ' · 📌已钉住' : ''}</span>
                <button type="button" class="nnps-btn sm ${m.pinned ? 'primary' : ''}" data-crpin="${idx}" style="padding:1px 5px;font-size:10px;" title="钉住后滑动窗口永远不会忘记这条消息">${m.pinned ? '📌' : '钉'}</button>
                <button type="button" class="nnps-btn sm" data-credt="${idx}" style="padding:1px 5px;font-size:10px;">✏️</button>
                ${m.role === 'ai' && idx === uiState.interviewHistory.length - 1 ? `<button type="button" class="nnps-btn sm" id="nnps-cr-regen-last" style="padding:1px 5px;font-size:10px;" ${uiState.isGenerating ? 'disabled' : ''}>🔄</button>` : ''}
                <button type="button" class="nnps-btn sm danger" data-crdel="${idx}" style="padding:1px 5px;font-size:10px;">✕</button>
              </div>
              ${uiState.editingMsgIdx === idx ? `
                <div style="width:min(560px,84vw);display:flex;flex-direction:column;gap:5px;">
                  <textarea class="nnps-textarea" id="nnps-cr-edit-ta" style="min-height:92px;font-size:12.5px;">${escHtml(m.text)}</textarea>
                  <div class="nnps-row" style="justify-content:flex-end;gap:5px;">
                    <button type="button" class="nnps-btn sm" id="nnps-cr-edit-cancel">取消</button>
                    <button type="button" class="nnps-btn sm primary" id="nnps-cr-edit-save" data-crsave="${idx}">保存修改</button>
                  </div>
                </div>
              ` : `
                <div class="nnps-cr-bubble">${escHtml(m.text)}</div>
                ${(() => {
                  if (m.role !== 'ai') return '';
                  const parsedCr = extractBubbleWbItems(m.text || '');
                  const hasMultiOrMixed = parsedCr.items.length > 1 ||
                    parsedCr.items.some(it => it.dest === 'user_persona' || it.dest === 'char_card');
                  return `
                  <div class="nnps-row" style="gap:4px;margin-top:2px;">
                    ${hasMultiOrMixed ? `<button type="button" class="nnps-btn sm primary" data-crloadcards="${idx}" style="padding:1px 7px;font-size:10.5px;">🧩 载入 ${parsedCr.items.length} 张分条卡片写入</button>` : ''}
                    <button type="button" class="nnps-btn sm" data-crcopy="${idx}" style="padding:1px 6px;font-size:10.5px;">📋 复制</button>
                    <button type="button" class="nnps-btn sm" data-crbagu="${idx}" style="padding:1px 6px;font-size:10.5px;">🩺 八股体检</button>
                    <button type="button" class="nnps-btn sm" data-crtoout="${idx}" style="padding:1px 6px;font-size:10.5px;">📥 填入结果区</button>
                    <button type="button" class="nnps-btn sm" data-crwritewb="${idx}" style="padding:1px 6px;font-size:10.5px;">📚 写世界书</button>
                  </div>
                `;
                })()}
              `}
            </div>
          `).join('')}
          ${uiState.isGenerating ? `
            <div class="nnps-cr-row ai">
              <div class="nnps-cr-meta"><span>🫧 泡泡正在思考...</span></div>
              <div class="nnps-cr-bubble" id="nnps-cr-streaming-bubble">${escHtml(uiState.retryStatus || '正在构思中...')}</div>
            </div>
          ` : ''}
        </div>

        <div class="nnps-cr-composer">
          <div class="nnps-row" style="gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;">
            <button type="button" class="nnps-pill active" id="nnps-cr-wb-format" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="一键让泡泡按可导入世界书格式输出（强制带标题/蓝绿灯/触发词）">📚 按世界书格式输出</button>
            <button type="button" class="nnps-pill" id="nnps-cr-auto-plan" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="把一长串想法交给泡泡，自动拆成 {{user}} 人设 + {{char}} 角色卡 + 多条世界书卡片">🧩 想法自动分条拆写</button>
            <button type="button" class="nnps-pill" id="nnps-cr-ooc-play" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="基于当前角色主设与世界书试演 200 字短互动，演完可直接点🩺八股体检查 OOC">🎭 试戏查OOC</button>
            <button type="button" class="nnps-btn sm" id="nnps-cr-attach-ctx" style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="把表单里已选的世界书/优化原文直接带进输入框">📎 带入人设/世界书</button>
            <button type="button" class="nnps-pill" data-crquick="请对照你的去AI味禁词补丁和严禁私设铁律，帮我自检你上一版的内容：指出哪里有伪精确数字、套话或私设，然后直接给我改干净后的完整版。" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;">🧼 自检去八股&查私设</button>
            <button type="button" class="nnps-pill" data-crquick="先按刚才聊的整理一版简明设定大纲给我确认，确认没问题再定稿" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;">📋 先出大纲</button>
            <button type="button" class="nnps-pill" data-crquick="继续往下追问几个更细的性格和相处细节" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;">💡 继续挖细节</button>
            <button type="button" class="nnps-pill" data-crquick="顺便帮我理一下他的朋友/旧识、家人、生活NPC、工作同事分别怎么拆成独立条目" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;">🧩 拆配角模块</button>
            <button type="button" class="nnps-btn sm" id="nnps-cr-phrases-btn" style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="打开并管理自定义常用句子">🔖 常用句 (${(store.customPhrases || []).length})</button>
            ${(store.customPhrases || []).slice(0, 6).map(cp => `
              <button type="button" class="nnps-pill" data-crphrase="${escHtml(cp.id)}" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="${escHtml(cp.text)}">📌 ${escHtml(cp.title)}</button>
            `).join('')}
          </div>
          <div class="nnps-cr-input-row">
            <textarea class="nnps-textarea" id="nnps-cr-input" placeholder="直接跟泡泡说你的想法或改条目要求（回车正常换行，点右侧发送 ➤）...">${escHtml(uiState.interviewReplyText)}</textarea>
            <div style="display:flex;flex-direction:column;gap:5px;flex-shrink:0;">
              <button type="button" class="nnps-btn sm" id="nnps-cr-big-input" style="padding:4px 8px;font-size:11px;" title="大窗舒服编辑长内容">⛶ 大窗</button>
              ${uiState.isGenerating
                ? `<button type="button" class="nnps-btn danger" id="nnps-stop-btn" style="height:46px;flex-shrink:0;">⏹ 停止</button>`
                : `<button type="button" class="nnps-btn primary" id="nnps-cr-send" style="height:46px;flex-shrink:0;padding:0 14px;">发送 ➤</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGenerateTab() {
    const personas = getUserPersonas();
    const isCharLike = uiState.targetType === 'char' || uiState.targetType === 'custom_char';
    const isWorld = uiState.targetType === 'world';
    const isAudit = uiState.targetType === 'audit';
    const isUser = uiState.targetType === 'user';
    const isAutoPlan = uiState.targetType === 'auto_plan';
    const isWbOnly = uiState.targetType === 'worldbook';
    const isCameo = uiState.targetType === 'cameo';
    const isMultiAnchor = uiState.targetType === 'multi_anchor';
    const isChatMem = uiState.targetType === 'chat_memory';
    const isSpecialTool = isCameo || isMultiAnchor || isChatMem;
    const isBatchRewrite = isWbOnly && uiState.wbTaskMode === 'batch_rewrite';
    const isAutoBatchPref = store.prefs.batchCount === 'auto';
    const batchCount = isAutoBatchPref ? 'auto' : (Number(store.prefs.batchCount) || 1);
    const wbRel = store.prefs.wbRelation || 'context';

    const apiOptions = [
      `<option value="main" ${store.apiMode === 'main' ? 'selected' : ''}>酒馆主 API (TavernHelper)</option>`,
      ...store.customApis.map(p =>
        `<option value="custom:${escHtml(p.id)}" ${store.apiMode === 'custom' && store.activeCustomApiId === p.id ? 'selected' : ''}>副 API · ${escHtml(p.name || p.model)}</option>`
      )
    ].join('');

    const totalWbTokens = uiState.selectedWbEntries.reduce((s, e) => s + (e.tokens || 0), 0);
    const hitBanned = findHitBannedWords(uiState.outputText, store.prefs.bannedWords);

    return `
      ${!uiState.focusOutput && store.autoDetectChar && uiState.detectedChar && !uiState.detectedChar.dismissed && !uiState.detectedChar.loaded && !isCharBlacklisted(uiState.detectedChar.name) ? `
      <div class="nnps-detect-banner">
        <span style="min-width:0;flex:1;">
          🎭 检测到当前角色卡 <b>${escHtml(uiState.detectedChar.name)}</b>${uiState.detectedChar.books.length ? `（绑定 ${uiState.detectedChar.books.length} 本世界书）` : ''}
        </span>
        <div class="nnps-row" style="gap:5px;">
          <button type="button" class="nnps-btn sm primary" id="nnps-detect-load-char">📥 载入主设定与世界书</button>
          <button type="button" class="nnps-btn sm" id="nnps-detect-blacklist-char" title="加入黑名单，以后不再自动识别此角色卡">🚫 拉黑</button>
          <button type="button" class="nnps-btn sm" id="nnps-detect-dismiss" style="padding:2px 7px;">✕</button>
        </div>
      </div>
      ` : ''}
      ${!uiState.focusOutput ? `
      <!-- 1. 聚焦高频目标 + 极简方式切换 -->
      <div class="nnps-card">
        ${(() => {
          const isPrimaryTarget = isUser || isWbOnly || uiState.targetType === 'char' || isAutoPlan;
          const isMoreActive = !isPrimaryTarget;
          const moreNames = {
            multi_anchor: '👥 多人防串戏',
            audit: '🩺 八股体检',
            custom_char: '💘 定制 Char',
            world: '🌐 大世界卡',
            cameo: '🪪 浓缩客串',
            chat_memory: '📝 长聊天记事'
          };
          const showMoreTray = uiState.moreTargetsOpen || isMoreActive;
          return `
            <div style="display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;scrollbar-width:none;-webkit-overflow-scrolling:touch;align-items:stretch;padding-bottom:1px;">
              <button type="button" class="nnps-pill ${isWbOnly ? 'active' : ''}" data-target="worldbook" style="flex-shrink:0;white-space:nowrap;padding:7px 10px;font-weight:700;">📚 改写/写世界书</button>
              <button type="button" class="nnps-pill ${isUser ? 'active' : ''}" data-target="user" style="flex-shrink:0;white-space:nowrap;padding:7px 10px;font-weight:700;">👤 {{user}} 自设</button>
              <button type="button" class="nnps-pill ${uiState.targetType === 'char' ? 'active' : ''}" data-target="char" style="flex-shrink:0;white-space:nowrap;padding:7px 10px;font-weight:700;">🎭 角色卡</button>
              <button type="button" class="nnps-pill ${isAutoPlan ? 'active' : ''}" data-target="auto_plan" style="flex-shrink:0;white-space:nowrap;padding:7px 10px;font-weight:700;">🧩 想法自动拆写</button>
              <button type="button" class="nnps-pill ${isMoreActive ? 'active' : ''}" id="nnps-toggle-more-targets" style="flex-shrink:0;white-space:nowrap;padding:7px 10px;">${isMoreActive && !uiState.moreTargetsOpen ? escHtml(moreNames[uiState.targetType] || '⋯ 更多') : '⋯ 更多模式'}${showMoreTray ? ' ▲' : ' ▼'}</button>
            </div>
            ${showMoreTray ? `
              <div class="nnps-row" style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--nnps-border);">
                <button class="nnps-pill ${isMultiAnchor ? 'active' : ''}" data-target="multi_anchor">👥 多人卡防串戏</button>
                <button class="nnps-pill ${isAudit ? 'active' : ''}" data-target="audit">🩺 八股体检</button>
                <button class="nnps-pill ${uiState.targetType === 'custom_char' ? 'active' : ''}" data-target="custom_char">💘 按我定制 Char</button>
                <button class="nnps-pill ${isWorld ? 'active' : ''}" data-target="world">🌐 大世界卡</button>
                <button class="nnps-pill ${isCameo ? 'active' : ''}" data-target="cameo">🪪 浓缩客串配角</button>
                <button class="nnps-pill ${isChatMem ? 'active' : ''}" data-target="chat_memory">📝 长聊天记事</button>
              </div>
            ` : ''}
          `;
        })()}

        ${isAutoPlan ? `
          <div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <span class="nnps-muted" style="font-size:11.5px;font-weight:600;">允许 AI 产出的类型（按需勾选，AI 自动分工不重复）：</span>
            <div class="nnps-row" style="gap:10px;">
              <label class="nnps-row" style="cursor:pointer;font-size:12px;">
                <input type="checkbox" data-aptarget="user_persona" ${uiState.autoPlanTargets?.user_persona !== false ? 'checked' : ''} />
                <span>👤 {{user}} 人设</span>
              </label>
              <label class="nnps-row" style="cursor:pointer;font-size:12px;">
                <input type="checkbox" data-aptarget="char_card" ${uiState.autoPlanTargets?.char_card !== false ? 'checked' : ''} />
                <span>🎭 {{char}} 角色卡主设</span>
              </label>
              <label class="nnps-row" style="cursor:pointer;font-size:12px;">
                <input type="checkbox" data-aptarget="worldbook" ${uiState.autoPlanTargets?.worldbook !== false ? 'checked' : ''} />
                <span>📚 配套世界书条目（自动拆条+蓝绿灯+触发词）</span>
              </label>
            </div>
          </div>
        ` : ''}

        ${!isAudit && !isWbOnly && !isSpecialTool && !isAutoPlan && uiState.targetType !== 'custom_char' ? `
          <div class="nnps-row" style="margin-top:4px;align-items:center;">
            <span class="nnps-muted" style="font-size:12px;">方式：</span>
            <button class="nnps-pill ${uiState.actionMode === 'complete' ? 'active' : ''}" data-action="complete">✍️ 补全</button>
            <button class="nnps-pill ${uiState.actionMode === 'optimize' ? 'active' : ''}" data-action="optimize">🛠️ 优化</button>
            <button class="nnps-pill ${uiState.actionMode === 'random' ? 'active' : ''}" data-action="random">🎲 盲盒</button>
          </div>
        ` : ''}

        ${isWbOnly ? `
          <div class="nnps-row" style="margin-top:4px;align-items:center;">
            <span class="nnps-muted" style="font-size:12px;">世界书操作：</span>
            <button class="nnps-pill ${uiState.wbTaskMode === 'batch_rewrite' ? 'active' : ''}" data-wbtask="batch_rewrite">🫧 批量去八股</button>
            <button class="nnps-pill ${uiState.wbTaskMode === 'optimize' ? 'active' : ''}" data-wbtask="optimize">🛠️ 精修优化</button>
            <button class="nnps-pill ${uiState.wbTaskMode === 'expand' ? 'active' : ''}" data-wbtask="expand">✨ 扩写补全</button>
            <button class="nnps-pill ${uiState.wbTaskMode === 'corresponding' ? 'active' : ''}" data-wbtask="corresponding">🔗 配套</button>
            <button class="nnps-pill ${uiState.wbTaskMode === 'opposite' ? 'active' : ''}" data-wbtask="opposite">⚡ 对立</button>
          </div>
        ` : ''}

        ${isAudit ? `
          <div class="nnps-row" style="margin-top:4px;align-items:center;">
            <span class="nnps-muted" style="font-size:12px;">检查模式：</span>
            <button class="nnps-pill ${uiState.auditMode === 'both' ? 'active' : ''}" data-auditmode="both">查矛盾 + 瘦身</button>
            <button class="nnps-pill ${uiState.auditMode === 'check' ? 'active' : ''}" data-auditmode="check">仅查矛盾</button>
            <button class="nnps-pill ${uiState.auditMode === 'compress' ? 'active' : ''}" data-auditmode="compress">仅压缩 Token</button>
          </div>
        ` : ''}
      </div>

      <!-- 2. 进阶选项（统一默认折叠，手机首屏干净利落） -->
      <details class="nnps-card" id="nnps-advanced-details" ${uiState.card2Expanded ? 'open' : ''}>
        <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:700;font-size:13px;user-select:none;">
          <span>⚙️ 进阶选项（体量 / 字数 / 风格参考 / 分步模块 / 好感设定）</span>
          <span class="nnps-muted" style="font-size:11px;font-weight:500;">${escHtml(formatDisplayLabel(store.prefs.format))} · ${escHtml(store.prefs.userPronoun || '{{user}}')}</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        ${!isAudit ? `
          <div class="nnps-row" style="align-items:center;gap:5px;">
            <span class="nnps-muted" style="font-weight:600;">防私设：</span>
            <button type="button" class="nnps-pill ${(store.prefs.headcanonMode || 'strict') === 'strict' ? 'active' : ''}" data-hc="strict" title="只整理你给的内容与问答，严禁AI私自编造家庭/前任/创伤等私设">🔒 严禁私设</button>
            <button type="button" class="nnps-pill ${store.prefs.headcanonMode === 'light' ? 'active' : ''}" data-hc="light" title="仅润色措辞与日常衔接，不加新核心设定">⚖️ 轻度润色</button>
            <button type="button" class="nnps-pill ${store.prefs.headcanonMode === 'free' ? 'active' : ''}" data-hc="free" title="放开脑补自由发挥">🎨 自由扩写</button>
          </div>
          <div class="nnps-row" style="align-items:center;gap:5px;">
            <span class="nnps-muted" style="font-weight:600;">基调多选：</span>
            ${TONE_TAG_OPTIONS.map(t => `
              <button type="button" class="nnps-pill ${(store.prefs.toneTags || []).includes(t.id) ? 'active' : ''}" data-tonetag="${t.id}" style="padding:3px 9px;font-size:11.5px;">${t.label}</button>
            `).join('')}
          </div>

        ` : ''}
        <div class="nnps-row" style="padding:6px 0;border-top:1px dashed var(--nnps-border);border-bottom:1px dashed var(--nnps-border);align-items:center;gap:5px;">
          <span class="nnps-muted" style="font-size:11px;font-weight:600;">⚡ 快捷场景：</span>
          ${(store.scenePresets || []).map(sp => `
            <span style="display:inline-flex;align-items:center;gap:2px;">
              <button type="button" class="nnps-pill" style="padding:3px 9px;font-size:11.5px;" data-applyscene="${escHtml(sp.id)}">${escHtml(sp.name)}</button>
              ${!sp.builtin ? `<button type="button" class="nnps-btn sm danger" style="padding:1px 5px;font-size:10px;border-radius:999px;" data-delscene="${escHtml(sp.id)}" title="删除该自定义场景">✕</button>` : ''}
            </span>
          `).join('')}
          <button type="button" class="nnps-btn sm" id="nnps-save-scene" style="padding:3px 8px;font-size:11px;">+ 存当前配置</button>
        </div>
        ${!isAudit && !isWbOnly && !isSpecialTool ? (() => {
          const allChars = getAllSTCharacters();
          return `
            <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:7px;">
              <div class="nnps-row" style="justify-content:space-between;align-items:center;">
                <button type="button" class="nnps-btn sm" id="nnps-toggle-refchar">
                  📑 风格参考角色卡（只学排版/起名，不抄设定）${uiState.refCharText.trim() ? ` · 已选${uiState.refCharName ? `「${escHtml(uiState.refCharName)}」` : ''}` : ''} ${uiState.refCharOpen ? '▲' : '▼'}
                </button>
                ${uiState.refCharText.trim() ? `<button type="button" class="nnps-btn sm danger" id="nnps-clear-refchar">清空</button>` : ''}
              </div>
              ${uiState.refCharOpen ? `
                ${allChars.length ? `
                  <select class="nnps-select" id="nnps-pick-refchar-sel">
                    <option value="">— 从酒馆已有角色卡中挑一张作排版范本 —</option>
                    ${allChars.map(c => `<option value="${c.idx}" ${uiState.refCharName === c.name ? 'selected' : ''}>${escHtml(c.name)}（约 ${c.tokens} tok）</option>`).join('')}
                  </select>
                ` : ''}
                <textarea class="nnps-textarea" style="min-height:68px;font-size:12px;" id="nnps-refchar-ta" placeholder="或直接粘贴一张你喜欢排版/起名风格的角色卡范本（AI 只学壳，绝不抄内容）...">${escHtml(uiState.refCharText)}</textarea>
              ` : ''}
            </div>
          `;
        })() : ''}
        <div class="nnps-grid-2">
          <div>
            <label class="nnps-label">输出格式（支持模仿原条目/自定义）</label>
            <select class="nnps-select" id="nnps-format-sel">
              <option value="yaml" ${store.prefs.format === 'yaml' ? 'selected' : ''}>纯 YAML 格式</option>
              <option value="hybrid" ${store.prefs.format === 'hybrid' ? 'selected' : ''}>MD + YAML + XML 混排</option>
              <option value="mimic" ${store.prefs.format === 'mimic' ? 'selected' : ''}>🪞 模仿原本条目（1:1 复刻排版）</option>
              <option value="custom" ${store.prefs.format === 'custom' ? 'selected' : ''}>✍️ 自定义格式（规则/范例骨架）</option>
            </select>
          </div>
          <div>
            <label class="nnps-label">🏷️ 标题/栏目命名风格（禁土味“XX的社交圈”）</label>
            <select class="nnps-select" id="nnps-heading-style-sel">
              <option value="auto" ${(store.prefs.headingStyle || 'auto') === 'auto' ? 'selected' : ''}>✨ 随人设自由发挥（去土味）</option>
              <option value="minimal" ${store.prefs.headingStyle === 'minimal' ? 'selected' : ''}>📑 简约直白（家庭背景 / 朋友 / 同学）</option>
              <option value="cute" ${store.prefs.headingStyle === 'cute' ? 'selected' : ''}>🎀 灵动可爱（你要知道我的家庭？/ 对这是我的朋友）</option>
              <option value="wicked" ${store.prefs.headingStyle === 'wicked' ? 'selected' : ''}>😈 恶劣毒舌（带锋芒与暗黑张力）</option>
              <option value="mimic_ref" ${store.prefs.headingStyle === 'mimic_ref' ? 'selected' : ''}>📖 模仿「参考角色卡」起名方式</option>
            </select>
          </div>
          <div>
            <label class="nnps-label">提示词组（一键点选）</label>
            <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
              ${store.prompts.map(p => `
                <button type="button" class="nnps-pill ${store.activePromptId === p.id ? 'active' : ''}" data-pickprompt="${escHtml(p.id)}" style="flex-shrink:0;">
                  ${store.activePromptId === p.id ? '✓ ' : ''}${escHtml(p.name)}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="nnps-label">{{user}} 人称锁定（防 AI 穿皮套）</label>
            <select class="nnps-select" id="nnps-pronoun-sel">
              <option value="{{user}}" ${store.prefs.userPronoun === '{{user}}' ? 'selected' : ''}>{{user}}（推荐默认）</option>
              <option value="你" ${store.prefs.userPronoun === '你' ? 'selected' : ''}>你（第二人称）</option>
              <option value="第三人称" ${store.prefs.userPronoun === '第三人称' ? 'selected' : ''}>第三人称（她/他/本名）</option>
              <option value="第一人称" ${store.prefs.userPronoun === '第一人称' ? 'selected' : ''}>第一人称（我）</option>
            </select>
          </div>
          ${(isCharLike || isWorld || isWbOnly || isAutoPlan) ? `
            <div>
              <label class="nnps-label">角色指代模式（多人卡防串台）</label>
              <select class="nnps-select" id="nnps-charref-sel">
                <option value="single" ${store.prefs.charRefMode === 'single' ? 'selected' : ''}>单人卡（可用 {{char}} 或本名）</option>
                <option value="multi" ${store.prefs.charRefMode === 'multi' ? 'selected' : ''}>多人卡/模拟器（禁用 {{char}}，全用本名）</option>
              </select>
            </div>
            <div>
              <label class="nnps-label">Char 与 {{user}} 关系边界</label>
              <select class="nnps-select" id="nnps-boundary-sel">
                <option value="no_bond" ${(store.prefs.userBoundary || 'no_bond') === 'no_bond' ? 'selected' : ''}>🚫 不认识 {{user}}（无羁绊 / 严禁预设）</option>
                <option value="with_bond" ${store.prefs.userBoundary === 'with_bond' ? 'selected' : ''}>💞 认识 {{user}}（有羁绊 / 仅依我方设定）</option>
                <option value="allow_create" ${store.prefs.userBoundary === 'allow_create' ? 'selected' : ''}>🎭 自由共创 {{user}} 身份（强剧本/AU）</option>
              </select>
            </div>
          ` : isUser ? `
            <div>
              <label class="nnps-label">{{user}} 通用模板</label>
              <select class="nnps-select" id="nnps-usertpl-sel">
                <option value="user_detailed_yaml" ${uiState.selectedUserTemplate === 'user_detailed_yaml' ? 'selected' : ''}>通用详尽模板（含状态逻辑/社媒/红线）</option>
                <option value="user_compact_yaml" ${uiState.selectedUserTemplate === 'user_compact_yaml' ? 'selected' : ''}>通用精简模板（低 Token 轻量版）</option>
                <option value="user_extension" ${uiState.selectedUserTemplate === 'user_extension' ? 'selected' : ''}>专项扩展世界书条目</option>
                ${store.customTemplates.map(t => `<option value="${escHtml(t.id)}" ${uiState.selectedUserTemplate === t.id ? 'selected' : ''}>自定义 · ${escHtml(t.name)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
          ${!isAudit ? `
            ${isCharLike ? `
              <div>
                <label class="nnps-label">{{char}} 默认性别</label>
                <select class="nnps-select" id="nnps-char-gender-sel">
                  <option value="" ${!store.prefs.defaultCharGender ? 'selected' : ''}>不限定（按灵感/随机）</option>
                  <option value="男" ${store.prefs.defaultCharGender === '男' ? 'selected' : ''}>♂ 男性</option>
                  <option value="女" ${store.prefs.defaultCharGender === '女' ? 'selected' : ''}>♀ 女性</option>
                  <option value="无性别" ${store.prefs.defaultCharGender === '无性别' ? 'selected' : ''}>⚧ 无性别/中性</option>
                </select>
              </div>
            ` : ''}
            <div>
              <label class="nnps-label">世界书灯色（默认均配触发词）</label>
              <select class="nnps-select" id="nnps-wblight-pref-sel">
                <option value="auto" ${(store.prefs.wbLightPref || 'auto') === 'auto' ? 'selected' : ''}>🤖 AI 自动判断（仍配触发词）</option>
                <option value="blue" ${store.prefs.wbLightPref === 'blue' ? 'selected' : ''}>🔵 蓝灯常驻（仍配触发词）</option>
                <option value="green" ${store.prefs.wbLightPref === 'green' ? 'selected' : ''}>🟢 绿灯关键词触发</option>
              </select>
            </div>
          ` : ''}
        </div>
        ${store.prefs.format === 'mimic' ? `
          <div class="nnps-muted" style="padding:7px 10px;border-radius:8px;background:var(--nnps-input-bg);border:1px dashed var(--nnps-accent);font-size:11.5px;">
            🪞 <b>模仿模式已开启</b>：AI 将 1:1 复刻你填入的原文、参考 {{user}} 人设或所选世界书条目的排版结构、缩进与标签；若未带任何参考原文则自动回退纯 YAML。
          </div>
        ` : ''}
        ${store.prefs.format === 'custom' ? `
          <div style="padding:9px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-row" style="justify-content:space-between;">
              <label class="nnps-label" style="margin:0;">✍️ 自定义输出格式（写要求或直接贴范例骨架）</label>
              <div class="nnps-row" style="gap:4px;">
                <button type="button" class="nnps-btn sm" id="nnps-new-fmt" style="padding:2px 7px;font-size:11px;">+ 存为格式模板</button>
                ${store.activeCustomFormatId ? `<button type="button" class="nnps-btn sm danger" id="nnps-del-fmt" style="padding:2px 7px;font-size:11px;">删除</button>` : ''}
              </div>
            </div>
            ${(store.customFormats || []).length ? `
              <select class="nnps-select" id="nnps-custom-fmt-sel" style="padding:4px 8px;font-size:12px;">
                <option value="">— 临时编辑 / 选择已存自定义格式 —</option>
                ${store.customFormats.map(cf => `<option value="${escHtml(cf.id)}" ${store.activeCustomFormatId === cf.id ? 'selected' : ''}>${escHtml(cf.name)}</option>`).join('')}
              </select>
            ` : ''}
            <textarea class="nnps-textarea" id="nnps-custom-format-ta" style="min-height:70px;font-size:12px;" placeholder="例如：使用纯中文短句分点，每项以【模块名】开头，不要英文键名；或直接粘贴一段你喜欢的格式骨架...">${escHtml(store.prefs.customFormatText || '')}</textarea>
          </div>
        ` : ''}
        ${!isAudit ? `
          <label class="nnps-row" style="cursor:pointer;font-size:12px;">
            <input type="checkbox" id="nnps-wb-autoplace-chk" ${store.prefs.wbAutoPlacement !== false ? 'checked' : ''} />
            <span>🧭 由 AI 自动决定深度/顺序（{{user}} 相关设定自动绑定用户侧 @D·user）</span>
          </label>
        ` : ''}

        ${isCharLike ? `
          <div class="nnps-grid-2">
            <div>
              <label class="nnps-label">角色卡详略体量</label>
              <select class="nnps-select" id="nnps-chardepth-sel">
                <option value="detailed" ${store.prefs.charDepth === 'detailed' ? 'selected' : ''}>完整详细版</option>
                <option value="moderate" ${store.prefs.charDepth === 'moderate' ? 'selected' : ''}>适中标准版</option>
                <option value="concise" ${store.prefs.charDepth === 'concise' ? 'selected' : ''}>精简紧凑版</option>
              </select>
            </div>
            <div>
              <label class="nnps-label">目标字数 / Token（选填）</label>
              <input class="nnps-input" id="nnps-target-tokens" placeholder="留空按体量自动，例如 1500" value="${escHtml(store.prefs.targetTokens || '')}" />
            </div>
            <div>
              <label class="nnps-label">💘 攻略难度 & 分阶段好感（选填）</label>
              <select class="nnps-select" id="nnps-conquest-sel">
                <option value="" ${!store.prefs.conquestDifficulty ? 'selected' : ''}>不指定（按需勾选下方好感模块）</option>
                <option value="简单（易心动/直球好哄）" ${store.prefs.conquestDifficulty === '简单（易心动/直球好哄）' ? 'selected' : ''}>💚 简单（易心动 / 直球好哄）</option>
                <option value="中等（慢热拉扯/需要真心）" ${store.prefs.conquestDifficulty === '中等（慢热拉扯/需要真心）' ? 'selected' : ''}>💛 中等（慢热拉扯 / 需要真心）</option>
                <option value="困难（高防备/嘴硬心软）" ${store.prefs.conquestDifficulty === '困难（高防备/嘴硬心软）' ? 'selected' : ''}>❤️ 困难（高防备 / 嘴硬心软）</option>
                <option value="地狱（极难攻克/高冷偏执）" ${store.prefs.conquestDifficulty === '地狱（极难攻克/高冷偏执）' ? 'selected' : ''}>🖤 地狱（极难攻克 / 高冷偏执）</option>
              </select>
            </div>
          </div>
          <div>
            <label class="nnps-label">需要生成的模块（先出主卡，再一键分步扩展世界书模块）</label>
            <div class="nnps-row">
              ${CHAR_MODULES.map(m => `
                <button class="nnps-pill ${uiState.selectedCharModules.includes(m.id) ? 'active' : ''}" data-charmod="${m.id}">${escHtml(m.label)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${isWorld ? `
          <div>
            <label class="nnps-label">大世界模块（先生成 &lt;核心&gt;，再一键逐个生成所选模块）</label>
            <div class="nnps-row">
              ${WORLD_MODULES.map(m => `
                <button class="nnps-pill ${uiState.selectedWorldModules.includes(m.id) ? 'active' : ''}" data-worldmod="${m.id}">${escHtml(m.label)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${!isAudit ? `
          <div>
            <label class="nnps-label">风味 / 虐 Char 基调（可多选或留空）</label>
            <div class="nnps-row">
              ${FLAVOR_OPTIONS.map(f => `
                <button class="nnps-pill ${uiState.selectedFlavors.includes(f.id) ? 'active' : ''}" data-flavor="${f.id}">${escHtml(f.label)}</button>
              `).join('')}
              <input class="nnps-input" id="nnps-custom-flavor" style="max-width:190px;padding:5px 10px;" placeholder="自填风味，如：纯爱 / 青梅竹马" value="${escHtml(uiState.customFlavor)}" />
            </div>
          </div>
          <div class="nnps-row" style="justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);gap:8px;">
            <span style="font-size:12px;color:var(--nnps-text);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🚫 当前生效禁词：「<b>${escHtml((store.bannedSets.find(b => b.id === store.activeBannedSetId) || store.bannedSets[0] || {}).name || '默认禁词')}</b>」</span>
            <button type="button" class="nnps-btn sm" id="nnps-go-banned-tab" style="padding:3px 9px;font-size:11.5px;flex-shrink:0;">去编辑 →</button>
          </div>
        ` : ''}
        </div>
      </details>

      <!-- 3. 设定输入、旧卡导入回炉与世界书选择器 -->
      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>✍️ 想法与设定输入</span>
          <div class="nnps-row">
            <input type="file" id="nnps-import-card-input" accept=".json,.png,application/json,image/png" style="display:none;" />
            <button class="nnps-btn sm" id="nnps-import-card-btn">📂 导入旧卡 (.json/.png)</button>
            ${(uiState.actionMode === 'optimize' || isAudit) ? `<button class="nnps-btn sm" id="nnps-load-cur-char">载入当前 Char</button>` : ''}
          </div>
        </div>

        ${isCameo ? (() => {
          const allChars = getAllSTCharacters();
          return `
            <div style="padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
              <div class="nnps-muted" style="font-size:12px;">🪪 将整张角色卡浓缩成 <b>🟢 绿灯客串/配角世界书条目</b>，平时不占主卡上下文，剧情提到他时精准触发！</div>
              ${allChars.length ? `
                <div>
                  <label class="nnps-label">选择要浓缩的酒馆角色卡（或直接在下方粘贴）</label>
                  <select class="nnps-select" id="nnps-cameo-pick-sel">
                    <option value="">— 选择一张酒馆角色卡 —</option>
                    ${allChars.map(c => `<option value="${c.idx}" ${uiState.cameoSourceName === c.name ? 'selected' : ''}>${escHtml(c.name)}（约 ${c.tokens} tok）</option>`).join('')}
                  </select>
                </div>
              ` : ''}
              <div>
                <label class="nnps-label">待浓缩的角色卡设定原文</label>
                <textarea class="nnps-textarea" style="min-height:84px;" id="nnps-cameo-src" placeholder="选择上方角色卡自动填入，或手动粘贴整张人设卡...">${escHtml(uiState.cameoSourceText)}</textarea>
              </div>
              <div class="nnps-grid-2">
                <div>
                  <label class="nnps-label">🔗 与当前 {{char}} / {{user}} 的关系锚点</label>
                  <input class="nnps-input" id="nnps-cameo-rel" placeholder="例：{{char}} 的嘴毒发小兼情敌；对 {{user}} 礼貌疏离" value="${escHtml(uiState.cameoRelation)}" />
                </div>
                <div>
                  <label class="nnps-label">目标浓缩体量</label>
                  <select class="nnps-select" id="nnps-cameo-tok">
                    <option value="180" ${uiState.cameoTargetTokens === '180' ? 'selected' : ''}>极简配角（约 180 tok）</option>
                    <option value="240" ${(uiState.cameoTargetTokens || '240') === '240' ? 'selected' : ''}>标准客串（约 240 tok，推荐）</option>
                    <option value="340" ${uiState.cameoTargetTokens === '340' ? 'selected' : ''}>重要配角（约 340 tok）</option>
                  </select>
                </div>
              </div>
            </div>
          `;
        })() : ''}

        ${isMultiAnchor ? `
          <div style="padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
            <div class="nnps-muted" style="font-size:12px;line-height:1.5;">
              👥 专为 <b>xx模拟器 / 多人角色卡</b> 设计：提取所有核心角色的 <b>5 项硬锚点</b>（每人仅 60–100 tok），彻底防止男主们口癖、外貌和对女 {{user}} 的称呼串戏！
            </div>
            <div class="nnps-row" style="gap:6px;">
              <button type="button" class="nnps-btn sm primary" id="nnps-ma-load-char">📥 一键读取当前多人卡</button>
              <span class="nnps-muted" style="font-size:11px;">当前输入约 ${estimateTokens(uiState.multiAnchorSourceText || '')} tok</span>
            </div>
            <textarea class="nnps-textarea" style="min-height:96px;" id="nnps-ma-src" placeholder="点上方一键读取当前酒馆多人卡（含已开启世界书），或直接粘贴多人设定文本...">${escHtml(uiState.multiAnchorSourceText)}</textarea>
            <div class="nnps-row" style="gap:6px;align-items:center;">
              <span class="nnps-muted" style="font-size:11.5px;">世界书拆法：</span>
              <button type="button" class="nnps-pill ${uiState.multiAnchorMode !== 'blue_all' ? 'active' : ''}" data-mamode="split_green">🟢 每人 1 条绿灯（仅含本名/昵称）</button>
              <button type="button" class="nnps-pill ${uiState.multiAnchorMode === 'blue_all' ? 'active' : ''}" data-mamode="blue_all">🔵 1 条总锚点蓝灯</button>
            </div>
            ${uiState.outputText && uiState.outputText.trim() ? `
              <div class="nnps-row" style="gap:6px;border-top:1px dashed var(--nnps-border);padding-top:7px;">
                <button type="button" class="nnps-btn sm primary" id="nnps-ma-write-wb">📚 写入绑定世界书</button>
                <button type="button" class="nnps-btn sm" id="nnps-ma-copy-cot">📋 复制给预设 CoT/召回</button>
                <button type="button" class="nnps-btn sm" id="nnps-ma-to-bubble">🫧 发去泡泡微调</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${isChatMem ? `
          <div style="padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
            <div class="nnps-muted" style="font-size:12px;line-height:1.5;">
              📝 自动读取当前酒馆聊天记录（自动剔除 <code>&lt;think&gt;</code> 与状态栏 HTML），浓缩成 <b>150–300 tok</b> 防失忆世界书条目，记住约定、情感节点与女 {{user}} 的明确态度！
            </div>
            <div class="nnps-row" style="gap:5px;">
              <button type="button" class="nnps-pill ${uiState.chatMemRangeMode === 'last10' ? 'active' : ''}" data-cmrange="last10">最近 10 楼</button>
              <button type="button" class="nnps-pill ${(uiState.chatMemRangeMode || 'last20') === 'last20' ? 'active' : ''}" data-cmrange="last20">最近 20 楼</button>
              <button type="button" class="nnps-pill ${uiState.chatMemRangeMode === 'last30' ? 'active' : ''}" data-cmrange="last30">最近 30 楼</button>
              <button type="button" class="nnps-pill ${uiState.chatMemRangeMode === 'custom' ? 'active' : ''}" data-cmrange="custom">自定义楼层</button>
              <button type="button" class="nnps-btn sm primary" id="nnps-cm-read-btn">📖 读取当前聊天</button>
            </div>
            ${uiState.chatMemRangeMode === 'custom' ? `
              <div class="nnps-row" style="gap:6px;align-items:center;">
                <span class="nnps-muted" style="font-size:12px;">从第</span>
                <input type="number" min="1" class="nnps-input" id="nnps-cm-from" value="${escHtml(String(uiState.chatMemFrom || 1))}" style="width:74px;padding:4px 8px;" />
                <span class="nnps-muted" style="font-size:12px;">楼 到 第</span>
                <input type="number" min="1" class="nnps-input" id="nnps-cm-to" value="${escHtml(String(uiState.chatMemTo || 20))}" style="width:74px;padding:4px 8px;" />
                <span class="nnps-muted" style="font-size:12px;">楼（共 ${uiState.chatMemTotalFloors || '?'} 楼）</span>
              </div>
            ` : ''}
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <span class="nnps-muted" style="font-size:11.5px;">已清洗剧情正文预览（约 <b>${uiState.chatMemTokens || 0}</b> tok${uiState.chatMemTotalFloors ? ` · 当前聊天共 ${uiState.chatMemTotalFloors} 楼` : ''}）：</span>
            </div>
            <textarea class="nnps-textarea" style="min-height:86px;font-size:12px;" id="nnps-cm-preview" placeholder="点上方「📖 读取当前聊天」自动载入已过滤状态栏与思维链的纯净剧情...">${escHtml(uiState.chatMemPreviewText)}</textarea>
            ${uiState.outputText && uiState.outputText.trim() ? `
              <div class="nnps-row" style="gap:6px;border-top:1px dashed var(--nnps-border);padding-top:7px;">
                <button type="button" class="nnps-btn sm primary" id="nnps-cm-write-wb">📚 存入当前角色绑定世界书</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${uiState.actionMode === 'interview' && !isAudit && !isWbOnly && !isSpecialTool ? `
          <div style="padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-accent);display:flex;flex-direction:column;gap:8px;">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
              <b style="font-size:12.5px;">🫧 灵感泡泡 · 自由共创聊天室</b>
              <div class="nnps-row" style="gap:5px;">
                <button type="button" class="nnps-btn sm primary" id="nnps-open-chatroom">🫧 打开灵感泡泡聊天室</button>
                ${uiState.interviewHistory.length ? `<button type="button" class="nnps-btn sm danger" id="nnps-interview-clear">🗑️ 清空</button>` : ''}
              </div>
            </div>
            ${uiState.interviewHistory.length ? `
              <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:9px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);">
                ${uiState.interviewHistory.map(m => `
                  <div style="padding:7px 9px;border-radius:9px;font-size:12px;line-height:1.5;white-space:pre-wrap;background:${m.role === 'ai' ? 'var(--nnps-surface)' : 'var(--nnps-accent-bg)'};border:1px solid var(--nnps-border);">
                    <div style="font-weight:700;font-size:11px;margin-bottom:2px;color:${m.role === 'ai' ? 'var(--nnps-muted)' : 'var(--nnps-accent)'};">${m.role === 'ai' ? '🤖 AI 提问' : '🎀 你的回复'}</div>
                    ${escHtml(m.text)}
                  </div>
                `).join('')}
              </div>
              <textarea class="nnps-textarea" style="min-height:60px;" id="nnps-interview-reply" placeholder="像聊天一样回复 AI 的问题（例如：1B 2嘴硬心软 3不要童年创伤）...">${escHtml(uiState.interviewReplyText)}</textarea>
              <div class="nnps-row" style="gap:6px;">
                <button type="button" class="nnps-btn sm" id="nnps-interview-ask" ${uiState.isGenerating ? 'disabled' : ''}>🔄 提交回复并追问一轮</button>
                <button type="button" class="nnps-btn sm primary" id="nnps-interview-finalize" ${uiState.isGenerating ? 'disabled' : ''}>✨ 按当前问答定稿生成</button>
              </div>
            ` : `
              <div class="nnps-muted" style="font-size:12px;">先在下方输入框丢几个灵感词或大方向，点按钮让 AI 给你出 4–6 个带选项的短问题～</div>
              <div class="nnps-row">
                <button type="button" class="nnps-btn sm primary" id="nnps-interview-ask" ${uiState.isGenerating ? 'disabled' : ''}>🎙️ 第 1 步：让 AI 向我提问</button>
              </div>
            `}
          </div>
        ` : ''}

        ${isBatchRewrite ? `
          <div style="padding:9px 11px;border-radius:11px;background:var(--nnps-accent-bg);border:1px solid var(--nnps-accent);font-size:12px;display:flex;flex-direction:column;gap:4px;">
            <b>🫧 批量逐条去八股改写模式（已选 ${uiState.selectedWbEntries.length} 条世界书）</b>
            <span class="nnps-muted" style="font-size:11.5px;">工坊会逐条发给 AI 按「去AI味 & 活人感 + 标点规范」精修，100% 保留每条原触发词/蓝绿灯/深度/顺序，改完可一键 <b>♻️ 原位覆盖写回原世界书</b>！${uiState.batchRewriteProgress ? ` · <b>${escHtml(uiState.batchRewriteProgress)}</b>` : ''}</span>
          </div>
        ` : ''}

        ${uiState.targetType === 'custom_char' ? `
          <div>
            <label class="nnps-label">选择你的 {{user}} 人设作为锚点（或直接下方粘贴）</label>
            <select class="nnps-select" id="nnps-anchor-persona">
              <option value="">— 手动粘贴或选择已有 {{user}} 人设 —</option>
              ${personas.map(p => `<option value="${escHtml(p.key)}" ${uiState.anchorPersonaKey === p.key ? 'selected' : ''}>${escHtml(formatPersonaLabel(p))}（约 ${p.tokens} tok）</option>`).join('')}
            </select>
          </div>
          ${!uiState.anchorPersonaKey ? `<textarea class="nnps-textarea" id="nnps-opt-source" placeholder="粘贴你的 {{user}} 人设...">${escHtml(uiState.optimizeSourceText)}</textarea>` : ''}
        ` : ''}

        ${isUser && personas.length ? `
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
            <div class="nnps-row" style="justify-content:space-between;">
              <button class="nnps-btn sm" id="nnps-toggle-uref">
                👤 参考已有 {{user}} 人设（可多选 · 已选 ${uiState.selectedRefPersonaKeys.length} 份）${uiState.userRefOpen ? '▲' : '▼'}
              </button>
              ${uiState.selectedRefPersonaKeys.length ? `<button class="nnps-btn sm danger" id="nnps-clear-uref">清空</button>` : ''}
            </div>
            ${(uiState.userRefOpen || uiState.selectedRefPersonaKeys.length > 0) ? `
              <div class="nnps-row">
                <span class="nnps-muted">参考方式：</span>
                <button class="nnps-pill ${uiState.userRefMode === 'reference' ? 'active' : ''}" data-urefmode="reference">📖 普通参考/融合</button>
                <button class="nnps-pill ${uiState.userRefMode === 'corresponding' ? 'active' : ''}" data-urefmode="corresponding">🔗 对应/平行版</button>
                <button class="nnps-pill ${uiState.userRefMode === 'opposite' ? 'active' : ''}" data-urefmode="opposite">⚡ 写相反/反转</button>
              </div>
              <div>
                <div class="nnps-row" style="justify-content:space-between;margin-bottom:4px;">
                  <label class="nnps-label" style="margin:0;">🔒 必须原样保留（绝不篡改，如改性格时锁死生日/外貌）</label>
                </div>
                <div class="nnps-row" style="margin-bottom:5px;">
                  ${['生日', '小名', '外貌', '身高/体型', '忌口/雷点'].map(tag => `
                    <button class="nnps-pill" style="padding:3px 8px;font-size:11px;" data-keepquick="${tag}">+ ${tag}</button>
                  `).join('')}
                </div>
                <input class="nnps-input" id="nnps-must-keep-in" placeholder="逗号分隔，默认：生日, 小名（可自由增删）" value="${escHtml(store.prefs.mustKeepFields || '')}" />
              </div>
            ` : ''}
            ${uiState.userRefOpen ? `
              <input class="nnps-input" id="nnps-uref-search" style="padding:6px 9px;font-size:12px;" placeholder="🔍 搜索人设名称或 ST 备注..." value="${escHtml(uiState.userRefSearch)}" />
              <div class="nnps-wb-list" id="nnps-uref-list" style="max-height:150px;">
                ${renderUserRefItemsHtml(personas)}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${(uiState.actionMode === 'optimize' && !isWbOnly && !isAutoPlan && uiState.targetType !== 'custom_char' && !isAudit) ? `
          ${isUser && personas.length ? `
            <div>
              <label class="nnps-label">或快速载入单份 {{user}} 原文到下方编辑框</label>
              <select class="nnps-select" id="nnps-load-user-sel">
                <option value="">— 选择一个 {{user}} 填入下方 —</option>
                ${personas.map(p => `<option value="${escHtml(p.key)}">${escHtml(formatPersonaLabel(p))}（约 ${p.tokens} tok）</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div>
            <label class="nnps-label">待优化的设定原文</label>
            <textarea class="nnps-textarea" id="nnps-opt-source" placeholder="粘贴现有设定，或从上方一键载入/导入旧卡...">${escHtml(uiState.optimizeSourceText)}</textarea>
          </div>
        ` : ''}

        ${(uiState.actionMode === 'optimize' || isWbOnly) && !isAudit && !isSpecialTool && !isAutoPlan ? `
          <div>
            <label class="nnps-label">✂️ 局部微调（选填：只改你填的这一块，其他原样保留不跑偏）</label>
            <input class="nnps-input" id="nnps-partial-scope" placeholder="留空=整体优化；例如：只重写外貌描写 / 只补充互动红线" value="${escHtml(uiState.partialEditScope)}" />
          </div>
        ` : ''}

        ${isWbOnly ? `
          <div>
            <label class="nnps-label">手动粘贴世界书条目（选填，也可直接在下方勾选世界书条目）</label>
            <textarea class="nnps-textarea" style="min-height:66px;" id="nnps-opt-source" placeholder="如果已经在下方勾选了世界书条目，这里可以留空...">${escHtml(uiState.optimizeSourceText)}</textarea>
          </div>
        ` : ''}

        ${isAudit ? `
          ${personas.length ? `
            <div>
              <label class="nnps-label">快速载入 {{user}} 人设进行排查/瘦身</label>
              <select class="nnps-select" id="nnps-load-audit-user">
                <option value="">— 选择一个 {{user}} 填入下方 —</option>
                ${personas.map(p => `<option value="${escHtml(p.key)}">${escHtml(formatPersonaLabel(p))}（约 ${p.tokens} tok）</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div>
            <label class="nnps-label">待排查/瘦身的设定原文（也可在下方勾选多条世界书一起查）</label>
            <textarea class="nnps-textarea" id="nnps-audit-source" placeholder="粘贴需要检查时间线/年龄/红线冲突或去重瘦身的设定文本...">${escHtml(uiState.auditSourceText)}</textarea>
          </div>
        ` : ''}

        ${(uiState.actionMode === 'random' && !isAudit && !isWbOnly && !isSpecialTool && !isAutoPlan && uiState.targetType !== 'custom_char') ? `
          <div class="nnps-grid-2">
            ${!isUser ? `
              <div>
                <label class="nnps-label">角色性别倾向（留空=纯盲盒）</label>
                <input class="nnps-input" id="nnps-rand-gender" placeholder="如：男 / 女 / 无性别" value="${escHtml(uiState.randomGender)}" />
              </div>
            ` : ''}
            <div>
              <label class="nnps-label">时代 / 世界观（留空=随机）</label>
              <input class="nnps-input" id="nnps-rand-era" placeholder="如：现代都市 / 西幻 / 校园 / 无限流" value="${escHtml(uiState.randomEra)}" />
            </div>
          </div>
        ` : ''}

        <div>
          <label class="nnps-label">${isAutoPlan ? '🧩 丢进你的一大串零散想法（支持同时混写 {{user}} / {{char}} / NPC / 背景 / 关系）' : isWbOnly ? '对所选世界书条目的调整/衍生要求' : isAudit ? '补充排查重点（选填）' : uiState.targetType === 'custom_char' ? '想定制的 Char 脑洞 / 职业 / 关系补充（选填）' : '关键词 / 灵感段落 / 优化要求'}</label>
          <textarea class="nnps-textarea" id="nnps-user-input" ${isAutoPlan ? 'style="min-height:110px;"' : ''} placeholder="${isAutoPlan ? '把你脑子里一大串零散想法直接丢进来！比如：{{user}} 是什么样、男主是什么性格、有哪些闺蜜/NPC、背景设定、两人怎么认识……AI 会自动帮你规划哪些写成主设定/人设、哪些拆成几条独立世界书并配好蓝绿灯与触发词～' : isWbOnly ? '例如：把互动氛围改得更纯爱甜宠一点，或者生成一个立场相反的镜像阵营...' : '输入几句灵感、性格关键词、雷点或想补充的方向...'}">${escHtml(uiState.userInputText)}</textarea>
          <div class="nnps-row" style="margin-top:6px;gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-items:center;">
            <button type="button" class="nnps-btn sm" id="nnps-open-phrases-btn" style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="管理自定义常用句子">🔖 常用句 (${(store.customPhrases || []).length})</button>
            <button type="button" class="nnps-btn sm" id="nnps-save-cur-phrase-btn" style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="把当前输入框内容一键存为常用句">＋ 存当前句</button>
            ${(store.customPhrases || []).map(cp => `
              <button type="button" class="nnps-pill" data-insert-phrase="${escHtml(cp.id)}" style="padding:2px 9px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="${escHtml(cp.text)}">${escHtml(cp.title)}</button>
            `).join('')}
          </div>
        </div>

        <!-- 世界书选择器（独立世界书模式下默认展开，且支持点👁️预览条目正文） -->
        <div>
          <div class="nnps-row" style="justify-content:space-between;">
            <button class="nnps-btn sm" id="nnps-toggle-wb">
              📚 ${isWbOnly ? '选择要调整/参考的世界书条目' : '参考世界书条目'}（已选 ${uiState.selectedWbEntries.length} 条 · 约 ${totalWbTokens} tok）${(uiState.wbOpen || isWbOnly) ? '▲' : '▼'}
            </button>
            ${uiState.selectedWbEntries.length ? `<button class="nnps-btn sm danger" id="nnps-clear-wb">清空已选</button>` : ''}
          </div>
          ${!isAudit && !isWbOnly && (uiState.wbOpen || uiState.selectedWbEntries.length > 0) ? `
            <div class="nnps-row" style="margin-top:8px;">
              <span class="nnps-muted">参考关系：</span>
              <button class="nnps-pill ${wbRel === 'context' ? 'active' : ''}" data-wbrel="context">📖 普通背景参考</button>
              <button class="nnps-pill ${wbRel === 'corresponding' ? 'active' : ''}" data-wbrel="corresponding">🔗 生成对应/配套条目</button>
              <button class="nnps-pill ${wbRel === 'opposite' ? 'active' : ''}" data-wbrel="opposite">⚡ 生成相反/对立条目</button>
            </div>
          ` : ''}
          ${(uiState.wbOpen || isWbOnly) ? renderWbPicker() : ''}
        </div>
      </div>
      ` : ''}

      <!-- 4. 生成控制、角色卡元数据（含一键生成开场白）与结果区 -->
      <div class="nnps-card">
        ${!isAudit && !isBatchRewrite && !isSpecialTool && !isAutoPlan ? `
          <div class="nnps-row" style="align-items:center;gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;">
            <span class="nnps-muted" style="font-weight:600;font-size:11.5px;white-space:nowrap;flex-shrink:0;">输出条数：</span>
            <button type="button" class="nnps-pill ${isAutoBatchPref ? 'active' : ''}" data-batchquick="auto" style="flex-shrink:0;white-space:nowrap;padding:3px 9px;font-size:11.5px;" title="由 AI 根据你的输入信息量自主决定合理拆分数">🤖 AI 自动</button>
            ${[1, 2, 3].map(n => `
              <button type="button" class="nnps-pill ${batchCount === n ? 'active' : ''}" data-batchquick="${n}" style="flex-shrink:0;white-space:nowrap;padding:3px 9px;font-size:11.5px;">${n}条</button>
            `).join('')}
            <button type="button" class="nnps-pill ${(!isAutoBatchPref && typeof batchCount === 'number' && batchCount > 3) || uiState.batchCustomOpen ? 'active' : ''}" id="nnps-batch-custom-toggle" style="flex-shrink:0;white-space:nowrap;padding:3px 9px;font-size:11.5px;">自定义</button>
            ${uiState.batchCustomOpen || (!isAutoBatchPref && typeof batchCount === 'number' && batchCount > 3) ? `
              <input type="number" min="1" max="10" class="nnps-input" id="nnps-batch-custom" style="width:54px;padding:3px 6px;font-size:11.5px;text-align:center;flex-shrink:0;" placeholder="1~10" value="${isAutoBatchPref ? '' : batchCount}" />
            ` : ''}
          </div>
          ${typeof batchCount === 'number' && batchCount >= 6 ? `<div class="nnps-muted" style="font-size:11px;color:var(--nnps-warn);">💡 提示：一次输出 ${batchCount} 条时文本较长，若模型 max_tokens 偏小可能末尾截断，建议 2~6 条最稳。</div>` : ''}
        ` : ''}
        <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:4px;">
          <div class="nnps-muted" style="font-size:11px;font-weight:600;">🔌 快捷切 API 通道（一键直切）：</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:6px;max-height:112px;overflow-y:auto;">
            <button type="button" class="nnps-btn sm" data-quickapi="main" style="flex-shrink:0;justify-content:space-between;text-align:left;padding:6px 9px;border-radius:10px;border-color:${store.apiMode === 'main' ? 'var(--nnps-accent)' : 'var(--nnps-border)'};background:${store.apiMode === 'main' ? 'var(--nnps-accent-bg)' : 'var(--nnps-surface-2)'};color:${store.apiMode === 'main' ? 'var(--nnps-accent)' : 'var(--nnps-text)'};">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>酒馆主 API</b> <span class="nnps-muted" style="font-size:10.5px;">TavernHelper</span></span>
              <span style="flex-shrink:0;font-weight:700;">${store.apiMode === 'main' ? '✓' : ''}</span>
            </button>
            ${store.customApis.map(p => {
              const isAct = store.apiMode === 'custom' && store.activeCustomApiId === p.id;
              return `
                <button type="button" class="nnps-btn sm" data-quickapi="custom:${escHtml(p.id)}" style="flex-shrink:0;justify-content:space-between;text-align:left;padding:6px 9px;border-radius:10px;border-color:${isAct ? 'var(--nnps-accent)' : 'var(--nnps-border)'};background:${isAct ? 'var(--nnps-accent-bg)' : 'var(--nnps-surface-2)'};color:${isAct ? 'var(--nnps-accent)' : 'var(--nnps-text)'};">
                  <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>${escHtml(p.name || '未命名')}</b> <span class="nnps-muted" style="font-size:10.5px;">${escHtml(p.model || '')}</span></span>
                  <span style="flex-shrink:0;font-weight:700;">${isAct ? '✓' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="nnps-row" style="justify-content:flex-end;">
          <div class="nnps-row">
            <button class="nnps-btn sm" id="nnps-toggle-focus">${uiState.focusOutput ? '🔼 展开设置' : '📖 专注输出'}</button>
            ${uiState.isGenerating
              ? `<button class="nnps-btn danger" id="nnps-stop-btn">⏹ 停止</button>`
              : `<button class="nnps-btn primary" id="nnps-gen-btn">${
                isBatchRewrite ? `🫧 逐条去八股改写 (${uiState.selectedWbEntries.length}条)`
                : isCameo ? '🪪 浓缩为客串条目'
            : isMultiAnchor ? '👥 提取多人防串戏锚点'
            : isChatMem ? '📝 提炼防失忆记忆条目'
                : isAutoPlan ? '🧩 自动规划并分条拆写'
                : (uiState.actionMode === 'interview' && !uiState.interviewHistory.length && !isAudit && !isWbOnly) ? '🎙️ 让 AI 先提问'
                : (isAutoBatchPref && !isAudit ? '✨ 自动分条生成' : (typeof batchCount === 'number' && batchCount > 1 && !isAudit ? `✨ 一次生成 ${batchCount} 条` : '✨ 开始生成'))
              }</button>`
            }
          </div>
        </div>
        <div class="nnps-row" style="justify-content:space-between;align-items:center;">
          ${renderPromptTokenBadgeHtml()}
          <span class="nnps-muted" style="font-size:11px;">仅预估本次输入，实际以模型分词为准</span>
        </div>

        <!-- 角色卡元数据 + 一键生成开场白（含多备选） -->
        <div>
          <button class="nnps-btn sm" id="nnps-toggle-meta">
            🏷️ 角色卡信息 & 开场白生成${uiState.cardMetaOpen ? '▲' : '▼'}
          </button>
          ${uiState.cardMetaOpen ? `
            <div style="margin-top:8px;padding:10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
              <div class="nnps-grid-2">
                <div>
                  <label class="nnps-label">角色名</label>
                  <input class="nnps-input" id="nnps-meta-name" placeholder="导出 JSON/PNG 的角色名称" value="${escHtml(uiState.cardMeta.name)}" />
                </div>
                <div>
                  <label class="nnps-label">作者名</label>
                  <input class="nnps-input" id="nnps-meta-creator" placeholder="作者署名（选填）" value="${escHtml(uiState.cardMeta.creator)}" />
                </div>
                <div>
                  <label class="nnps-label">版本号</label>
                  <input class="nnps-input" id="nnps-meta-ver" placeholder="如 1.0" value="${escHtml(uiState.cardMeta.version)}" />
                </div>
                <div>
                  <label class="nnps-label">标签（逗号分隔）</label>
                  <input class="nnps-input" id="nnps-meta-tags" placeholder="如：原创, 现代, 纯爱, 青梅竹马" value="${escHtml(uiState.cardMeta.tags)}" />
                </div>
              </div>
              <div>
                <label class="nnps-label">作者注释 (Creator Notes)</label>
                <textarea class="nnps-textarea" style="min-height:52px;" id="nnps-meta-notes" placeholder="食用指南、排雷或版本说明（选填）">${escHtml(uiState.cardMeta.creatorNotes)}</textarea>
              </div>
              <div style="padding:8px;border-radius:8px;background:var(--nnps-surface);display:flex;flex-direction:column;gap:6px;">
                <div class="nnps-row" style="justify-content:space-between;">
                  <span class="nnps-label" style="margin:0;">✨ 一键按当前设定生成开场白</span>
                  <label class="nnps-row" style="font-size:11.5px;cursor:pointer;">
                    <input type="checkbox" id="nnps-chk-altgreet" ${uiState.genAltGreetings ? 'checked' : ''} />
                    <span>顺便出 2 个备选开场白</span>
                  </label>
                </div>
                <div>
                  <label class="nnps-label">开场白对 {{user}} 的称呼/视角（与主卡人称分开，默认第二人称强代入）</label>
                  <select class="nnps-select" id="nnps-greet-pov-sel" style="padding:5px 8px;font-size:12px;">
                    <option value="你" ${(store.prefs.greetingUserPov || '你') === '你' ? 'selected' : ''}>你（第二人称 · 推荐默认，强代入）</option>
                    <option value="{{user}}" ${store.prefs.greetingUserPov === '{{user}}' ? 'selected' : ''}>{{user}}（宏占位符）</option>
                    <option value="我" ${store.prefs.greetingUserPov === '我' ? 'selected' : ''}>我（第一人称视角）</option>
                    <option value="第三人称" ${store.prefs.greetingUserPov === '第三人称' ? 'selected' : ''}>第三人称（她/他/称呼）</option>
                  </select>
                </div>
                <div class="nnps-row" style="flex-wrap:nowrap;">
                  <input class="nnps-input" id="nnps-greet-hint" placeholder="开场场景提示（选填，如：雨夜重逢/便利店偶遇）" value="${escHtml(uiState.greetingSceneHint)}" />
                  <button class="nnps-btn sm primary" id="nnps-gen-greet-btn" ${uiState.isGenerating ? 'disabled' : ''}>生成开场白</button>
                </div>
              </div>
              <div>
                <label class="nnps-label">主开场白 (first_mes)</label>
                <textarea class="nnps-textarea" style="min-height:80px;" id="nnps-meta-first" placeholder="可手动填写或点上方一键生成">${escHtml(uiState.cardMeta.firstMes)}</textarea>
              </div>
              ${uiState.cardMeta.alternateGreetings.length ? `
                <div>
                  <label class="nnps-label">备选开场白 (alternate_greetings · 共 ${uiState.cardMeta.alternateGreetings.length} 个，导出 V3 卡自动写入)</label>
                  ${uiState.cardMeta.alternateGreetings.map((g, idx) => `
                    <textarea class="nnps-textarea" style="min-height:60px;margin-bottom:6px;font-size:12px;" data-altgreet="${idx}">${escHtml(g)}</textarea>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <!-- 专属角色状态栏 & 对应酒馆正则制作 -->
        <div>
          <button class="nnps-btn sm" id="nnps-toggle-status">
            📊 适配角色状态栏 & 对应正则制作${uiState.statusPanelOpen ? '▲' : '▼'}
          </button>
          ${uiState.statusPanelOpen ? `
            <div style="margin-top:8px;padding:10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;min-width:0;max-width:100%;">
              <div class="nnps-muted">自动根据当前角色/世界观生成一整套：① 世界书状态栏指令（教 AI 固定格式吐数据）+ ② 配套 SillyTavern 美化正则（支持直接导出 JSON 导入酒馆正则插件）。</div>
              <div class="nnps-grid-2">
                <div>
                  <label class="nnps-label">状态栏视觉风格</label>
                  <select class="nnps-select" id="nnps-status-style">
                    <option value="auto" ${uiState.statusStyle === 'auto' ? 'selected' : ''}>✨ 自动贴合角色气质</option>
                    <option value="glass" ${uiState.statusStyle === 'glass' ? 'selected' : ''}>🫧 现代极简毛玻璃</option>
                    <option value="parchment" ${uiState.statusStyle === 'parchment' ? 'selected' : ''}>📜 复古羊皮纸 / 信笺</option>
                    <option value="cyber" ${uiState.statusStyle === 'cyber' ? 'selected' : ''}>💻 赛博 / 档案终端</option>
                    <option value="diary" ${uiState.statusStyle === 'diary' ? 'selected' : ''}>🎀 温柔手账 / 甜系卡片</option>
                    <option value="gothic" ${uiState.statusStyle === 'gothic' ? 'selected' : ''}>🖤 暗黑哥特 / 病娇档案</option>
                  </select>
                </div>
                <div>
                  <label class="nnps-label">想要显示的字段（选填，留空自动定制）</label>
                  <input class="nnps-input" id="nnps-status-fields" placeholder="如：时间地点、好感度、心情、内心OS、穿着" value="${escHtml(uiState.statusFieldsHint)}" />
                </div>
              </div>
              <div class="nnps-row">
                <button class="nnps-btn sm primary" id="nnps-gen-status-btn" ${uiState.isGenerating ? 'disabled' : ''}>✨ 一键生成状态栏 + 正则</button>
                ${uiState.statusResult.findRegex ? `<button class="nnps-btn sm primary" id="nnps-export-regex-json">📥 导出酒馆正则 JSON</button>` : ''}
                ${uiState.statusResult.promptRule ? `<button class="nnps-btn sm" id="nnps-write-status-wb">📚 写入状态栏指令到世界书</button>` : ''}
              </div>
              ${uiState.statusResult.promptRule || uiState.statusResult.findRegex ? `
                ${uiState.statusResult.samplePreviewHtml ? `
                  <div style="padding:8px;border-radius:10px;background:var(--nnps-surface);border:1px dashed var(--nnps-border);overflow-x:auto;">
                    <div class="nnps-label" style="margin-bottom:6px;">👁️ 状态栏样式实时预览（沙箱安全隔离）</div>
                    <iframe sandbox="" referrerpolicy="no-referrer" style="width:100%;min-height:180px;border:none;border-radius:8px;background:transparent;" srcdoc="${escHtml(uiState.statusResult.samplePreviewHtml)}"></iframe>
                  </div>
                ` : ''}
                <div>
                  <div class="nnps-row" style="justify-content:space-between;margin-bottom:4px;">
                    <label class="nnps-label" style="margin:0;">① 状态栏输出指令（放进世界书 / 预设）</label>
                    <button class="nnps-btn sm" id="nnps-copy-status-prompt" style="padding:2px 8px;font-size:11px;">📋 复制</button>
                  </div>
                  <textarea class="nnps-textarea code" style="min-height:86px;font-size:11.5px;" id="nnps-status-prompt-ta">${escHtml(uiState.statusResult.promptRule)}</textarea>
                </div>
                <div>
                  <div class="nnps-row" style="justify-content:space-between;margin-bottom:4px;">
                    <label class="nnps-label" style="margin:0;">② 查找正则 (findRegex)</label>
                    <button class="nnps-btn sm" id="nnps-copy-status-regex" style="padding:2px 8px;font-size:11px;">📋 复制</button>
                  </div>
                  <input class="nnps-input" style="font-family:monospace;font-size:12px;" id="nnps-status-regex-in" value="${escHtml(uiState.statusResult.findRegex)}" />
                </div>
                <div>
                  <div class="nnps-row" style="justify-content:space-between;margin-bottom:4px;">
                    <label class="nnps-label" style="margin:0;">③ 替换为美化 HTML/CSS (replaceString)</label>
                    <button class="nnps-btn sm" id="nnps-copy-status-html" style="padding:2px 8px;font-size:11px;">📋 复制</button>
                  </div>
                  <textarea class="nnps-textarea code" style="min-height:96px;font-size:11.5px;" id="nnps-status-html-ta">${escHtml(uiState.statusResult.replaceString)}</textarea>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        ${uiState.retryStatus ? `
          <div style="padding:8px 10px;border-radius:10px;background:rgba(246,185,59,0.14);border:1px solid rgba(246,185,59,0.45);font-size:12px;color:var(--nnps-text);">
            🔄 ${escHtml(uiState.retryStatus)}
          </div>
        ` : ''}

        ${uiState.lastError ? `
          <div style="padding:10px;border-radius:10px;background:rgba(255,107,129,0.12);border:1px solid rgba(255,107,129,0.45);display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%;">
            <div class="nnps-row" style="justify-content:space-between;align-items:flex-start;">
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:13px;color:var(--nnps-danger);">⚠️ ${escHtml(uiState.lastError.summary)}</div>
                <div class="nnps-muted" style="margin-top:2px;">${escHtml(uiState.lastError.hint)}</div>
              </div>
              <div class="nnps-row" style="flex-shrink:0;">
                <button class="nnps-btn sm" id="nnps-copy-err-btn">📋 复制报错</button>
                <button class="nnps-btn sm" id="nnps-dismiss-err-btn">✕</button>
              </div>
            </div>
            <details style="font-size:11.5px;color:var(--nnps-muted);">
              <summary style="cursor:pointer;">查看原始报错详情（API Key 已自动打码）</summary>
              <pre class="nnps-pre" style="margin-top:4px;max-height:110px;font-size:11px;">${escHtml(uiState.lastError.rawDetail)}</pre>
            </details>
          </div>
        ` : ''}

        ${(isCharLike || isWorld) && uiState.generatedPack.length > 0 ? renderStepPackBar() : ''}
        ${uiState.batchEntries.length > 0 ? renderBatchCardsSection() : ''}

        ${!uiState.batchEntries.length && uiState.singleWbMeta ? `
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-row" style="justify-content:space-between;">
              <span class="nnps-label" style="margin:0;">🧭 AI 推荐世界书参数（写入世界书时自动带入）</span>
              <span class="nnps-badge accent">${uiState.singleWbMeta.light === 'green' ? '🟢 绿灯' : '🔵 蓝灯'} · ${escHtml(wbPosLabel(uiState.singleWbMeta.position, uiState.singleWbMeta.role, uiState.singleWbMeta.depth))} · 顺序 ${uiState.singleWbMeta.order}</span>
            </div>
            <div class="nnps-muted" style="word-break:break-word;">
              <b>标题：</b>${escHtml(uiState.singleWbMeta.title || '新建设定条目')} ｜ <b>触发词：</b>${escHtml(uiState.singleWbMeta.keys || '（无）')}
            </div>
            ${uiState.singleWbMeta.keysCleaned && uiState.singleWbMeta.keysCleaned.length ? `
              <div class="nnps-muted" style="font-size:11px;color:var(--nnps-warn);">🛡️ 已自动拦截绿灯常驻泛词：${escHtml(uiState.singleWbMeta.keysCleaned.join('、'))}</div>
            ` : ''}
          </div>
        ` : ''}

        <div>
          <div class="nnps-card-title" style="margin-bottom:6px;">
            <span>${uiState.batchEntries.length > 0 ? '原始完整输出（已自动拆分为上方独立条目）' : '生成结果（可直接编辑）'}</span>
            <div class="nnps-row">
              ${hitBanned.length ? `
                <span class="nnps-badge" style="background:rgba(255,107,129,0.2);color:var(--nnps-danger);">⚠️ 命中：${escHtml(hitBanned.slice(0, 4).join('、'))}${hitBanned.length > 4 ? '…' : ''}</span>
              ` : ''}
              ${uiState.outputText.trim() ? (() => {
                const _bagu = scanBaguCliches(uiState.outputText, store.prefs.bannedWords || '');
                const _cls = _bagu.totalHits === 0 ? '' : (_bagu.totalHits <= 5 ? '' : 'danger');
                return `<button type="button" class="nnps-btn sm ${_cls}" id="nnps-bagu-scan-btn" title="本地零 Token 体检：检查 7 大类 AI 八股味、伪精确数字与标点堆砌">🩺 八股体检 (${_bagu.totalHits}处)</button>`;
              })() : ''}
              ${uiState.outputText.trim() && String(store.prefs.bannedWords || '').trim() ? `
                <button type="button" class="nnps-btn sm ${hitBanned.length ? 'danger' : ''}" id="nnps-clean-banned-btn" ${uiState.isGenerating ? 'disabled' : ''}>🧼 按负面规则重洗</button>
              ` : ''}
              ${uiState.outputUndoStack.length > 0 ? `
                <button type="button" class="nnps-btn sm" id="nnps-undo-output-btn" ${uiState.isGenerating ? 'disabled' : ''} title="撤回上一次追改/重洗/生成前的结果">↩️ 撤回上一版 (${uiState.outputUndoStack.length})</button>
              ` : ''}
              ${getDiffBaselineText() && uiState.outputText.trim() ? `
                <button type="button" class="nnps-btn sm ${uiState.showOutputDiff ? 'primary' : ''}" id="nnps-toggle-diff">${uiState.showOutputDiff ? '📝 切回编辑' : '🔍 改前/改后对比'}</button>
              ` : ''}
              <span class="nnps-badge accent">
                约 ${estimateTokens(uiState.outputText)} tok
                ${isAudit && uiState.auditBeforeTokens > 0 ? `（原 ${uiState.auditBeforeTokens} tok）` : ''}
              </span>
            </div>
          </div>
          ${uiState.showOutputDiff && getDiffBaselineText() && uiState.outputText.trim() ? `
            <div style="border-radius:10px;border:1px solid var(--nnps-border);background:var(--nnps-input-bg);padding:8px;max-height:42dvh;overflow:auto;">
              <div class="nnps-muted" style="font-size:11px;margin-bottom:6px;">🔍 绿色为新增/改写，红色为原文移除（确认无误后可切回编辑或直接写回）</div>
              ${renderLineDiffHtml(getDiffBaselineText(), uiState.outputText)}
            </div>
          ` : `
            <textarea class="nnps-textarea code" style="${uiState.focusOutput ? 'min-height:46dvh;' : ''}" id="nnps-output" placeholder="生成的设定将实时显示在这里...">${escHtml(uiState.outputText)}</textarea>
          `}
          ${uiState.outputText.trim() ? `
            <div style="margin-top:8px;padding:8px 9px;border-radius:10px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
              <div class="nnps-row" style="gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;align-items:center;">
                <span class="nnps-muted" style="font-size:11px;white-space:nowrap;flex-shrink:0;">🪄 一键追改：</span>
                ${QUICK_TWEAK_PRESETS.map(p => `
                  <button type="button" class="nnps-pill" data-qtweak="${escHtml(p.id)}" ${uiState.isGenerating ? 'disabled' : ''} style="padding:2px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="${escHtml(p.prompt)}">${escHtml(p.label)}</button>
                `).join('')}
                <button type="button" class="nnps-btn sm" id="nnps-tweak-phrases-btn" style="padding:2px 7px;font-size:11px;white-space:nowrap;flex-shrink:0;" title="从自定义常用句插入追改指令">🔖 常用句</button>
              </div>
              <div class="nnps-row" style="gap:6px;flex-wrap:nowrap;align-items:center;">
                <input class="nnps-input" id="nnps-tweak-input" style="flex:1;min-width:0;padding:6px 9px;font-size:12px;" placeholder="输入局部追改要求（如：外貌改清冷一点、删掉某段），改完可红绿对比或一键撤回..." value="${escHtml(uiState.quickTweakText)}" />
                <button type="button" class="nnps-btn sm primary" id="nnps-tweak-run" ${uiState.isGenerating ? 'disabled' : ''} style="white-space:nowrap;flex-shrink:0;">🪄 追改</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="nnps-row">
          <button class="nnps-btn sm" id="nnps-big-preview">🪟 大窗精修</button>
          <button class="nnps-btn sm" id="nnps-copy-out">📋 复制全文</button>
          <button class="nnps-btn sm" id="nnps-write-user">✍️ 写回 {{user}}</button>
          <button class="nnps-btn sm" id="nnps-write-char">🎭 写回当前角色</button>
          <button class="nnps-btn sm" id="nnps-write-wb">📚 写入世界书</button>
          <button class="nnps-btn sm" id="nnps-export-txt">📄 精选导出 TXT</button>
          <button class="nnps-btn sm" id="nnps-export-json">📦 导出 V3 JSON</button>
          <button class="nnps-btn sm" id="nnps-export-png">🖼️ 合成 PNG 卡</button>
          <button class="nnps-btn sm" id="nnps-save-his">💾 存历史</button>
        </div>
      </div>
      <div class="nnps-mobile-sticky-bar">
        ${renderPromptTokenBadgeHtml()}
        ${uiState.isGenerating
          ? `<button type="button" class="nnps-btn sm danger" id="nnps-sticky-stop-btn" style="flex-shrink:0;">⏹ 停止生成</button>`
          : `<button type="button" class="nnps-btn sm primary" id="nnps-sticky-gen-btn" style="flex-shrink:0;">✨ 开始生成</button>`
        }
      </div>
    `;
  }

  function getDiffBaselineText() {
    if (uiState.lastTweakBeforeText && uiState.lastTweakBeforeText.trim() && uiState.lastTweakBeforeText.trim() !== String(uiState.outputText || '').trim()) {
      return uiState.lastTweakBeforeText.trim();
    }
    if (uiState.targetType === 'audit' && uiState.auditSourceText.trim()) return uiState.auditSourceText.trim();
    if (uiState.optimizeSourceText.trim()) return uiState.optimizeSourceText.trim();
    if (uiState.selectedWbEntries.length) {
      return uiState.selectedWbEntries.map(e => e.content || '').filter(Boolean).join('\n\n');
    }
    return '';
  }

  function getBatchDestMeta(dest) {
    const d = dest || 'worldbook';
    if (d === 'user_persona') return { dest: d, badge: '👤 {{user}} 人设', shortBtn: '✍️ 写 {{user}}', fullBtn: '✍️ 写入 {{user}} 人设' };
    if (d === 'char_card') return { dest: d, badge: '🎭 {{char}} 角色卡', shortBtn: '🎭 写角色卡', fullBtn: '🎭 写回角色卡' };
    return { dest: 'worldbook', badge: '📚 世界书', shortBtn: '📚 写世界书', fullBtn: '📚 写入世界书' };
  }

  function renderBatchCardsSection() {
    const selCount = uiState.batchEntries.filter(e => e.selected).length;
    const wbSelCount = uiState.batchEntries.filter(e => e.selected && (e.dest || 'worldbook') === 'worldbook').length;
    const allExpanded = uiState.batchEntries.length > 0 && uiState.batchEntries.every(e => e.expanded);
    const hasOverwriteTargets = uiState.batchEntries.some(e => e.selected && e.sourceBook && e.sourceUid != null);
    return `
      <div style="display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-accent);">
        <div class="nnps-card-title">
          <span>✨ 批量生成条目（共 ${uiState.batchEntries.length} 条，已勾选 ${selCount} 条）</span>
          <div class="nnps-row">
            <button type="button" class="nnps-btn sm" id="nnps-batch-expand-all">${allExpanded ? '▲ 全部折叠' : '▼ 全部展开'}</button>
            <button type="button" class="nnps-btn sm" id="nnps-batch-toggle-all">${selCount === uiState.batchEntries.length ? '全不选' : '全选'}</button>
            <button type="button" class="nnps-btn sm" id="nnps-batch-copy-sel">📋 复制已选</button>
            ${hasOverwriteTargets ? `<button type="button" class="nnps-btn sm primary" id="nnps-batch-overwrite-sel">♻️ 一键原位覆盖写回 (${selCount})</button>` : ''}
            <button type="button" class="nnps-btn sm ${hasOverwriteTargets ? '' : 'primary'}" id="nnps-batch-write-sel">📚 批量写入世界书 (${wbSelCount})</button>
          </div>
        </div>
        ${uiState.batchEntries.map((entry, idx) => {
          const dm = getBatchDestMeta(entry.dest);
          const isWbCard = dm.dest === 'worldbook';
          return `
          <div class="nnps-batch-card">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
              <label class="nnps-row" style="cursor:pointer;flex:1;min-width:0;gap:6px;">
                <input type="checkbox" data-bchk="${idx}" ${entry.selected ? 'checked' : ''} />
                <span style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">#${idx + 1} ${escHtml(entry.title || '未命名条目')}</span>
              </label>
              <div class="nnps-row" style="gap:4px;flex-shrink:0;">
                <span class="nnps-badge accent">${dm.badge}</span>
                ${isWbCard ? `<span class="nnps-badge">${entry.light === 'green' ? '🟢 绿灯' : '🔵 蓝灯'}</span>` : ''}
                <span class="nnps-badge">${estimateTokens(entry.content)}t</span>
                <button type="button" class="nnps-btn sm" data-btoggle="${idx}" style="padding:2px 8px;font-size:11px;">${entry.expanded ? '▲ 收起' : '▼ 展开'}</button>
              </div>
            </div>
            <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
              <div class="nnps-muted" style="font-size:11px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                ${isWbCard
                  ? `🔑 ${escHtml(entry.keys || '（无触发词）')} · ${escHtml(wbPosLabel(entry.position, entry.role, entry.depth))}`
                  : (dm.dest === 'user_persona' ? '可一键覆盖或新建为酒馆 {{user}} 人设（展开可改派归属）' : '可一键写回当前打开的 {{char}} 角色卡主设定（展开可改派归属）')
                }
              </div>
              ${!entry.expanded ? `<button type="button" class="nnps-btn sm primary" data-bwrite="${idx}" style="padding:2px 8px;font-size:11px;flex-shrink:0;">${dm.shortBtn}</button>` : ''}
            </div>
            ${isWbCard && entry.keysCleaned && entry.keysCleaned.length ? `
              <div class="nnps-muted" style="font-size:11px;color:var(--nnps-warn);">🛡️ 已自动拦截绿灯常驻泛词：${escHtml(entry.keysCleaned.join('、'))}</div>
            ` : ''}
            ${entry.expanded ? `
              <div class="nnps-grid-2">
                <div>
                  <label class="nnps-label">归属去向（随时改派）</label>
                  <select class="nnps-select" style="padding:4px 8px;" data-bdest="${idx}">
                    <option value="worldbook" ${dm.dest === 'worldbook' ? 'selected' : ''}>📚 世界书条目</option>
                    <option value="user_persona" ${dm.dest === 'user_persona' ? 'selected' : ''}>👤 {{user}} 人设</option>
                    <option value="char_card" ${dm.dest === 'char_card' ? 'selected' : ''}>🎭 {{char}} 角色卡主设</option>
                  </select>
                </div>
                <div>
                  <label class="nnps-label">条目标题</label>
                  <input class="nnps-input" style="padding:4px 8px;" data-btitle="${idx}" value="${escHtml(entry.title)}" placeholder="条目标题" />
                </div>
              </div>
              ${isWbCard ? `
              <div class="nnps-grid-2">
                <input class="nnps-input" style="padding:4px 8px;" data-bkeys="${idx}" value="${escHtml(entry.keys)}" placeholder="触发关键词（绿灯严禁填 {{user}}/{{char}}）" />
                <select class="nnps-select" style="padding:4px 8px;" data-blight="${idx}">
                  <option value="blue" ${entry.light !== 'green' ? 'selected' : ''}>🔵 蓝灯（常驻）</option>
                  <option value="green" ${entry.light === 'green' ? 'selected' : ''}>🟢 绿灯（关键词触发）</option>
                </select>
              </div>
              <div class="nnps-row" style="gap:6px;">
                <select class="nnps-select" style="padding:4px 8px;flex:1;min-width:130px;font-size:12px;" data-bpos="${idx}">
                  <option value="before_char" ${wbPosToUiVal(entry.position, entry.role) === 'before_char' ? 'selected' : ''}>角色定义前</option>
                  <option value="after_char" ${wbPosToUiVal(entry.position, entry.role) === 'after_char' ? 'selected' : ''}>角色定义后</option>
                  <option value="at_depth:user" ${wbPosToUiVal(entry.position, entry.role) === 'at_depth:user' ? 'selected' : ''}>👤 @D 用户侧 (user)</option>
                  <option value="at_depth:system" ${wbPosToUiVal(entry.position, entry.role) === 'at_depth:system' ? 'selected' : ''}>⚙️ @D 系统 (system)</option>
                  <option value="at_depth:assistant" ${wbPosToUiVal(entry.position, entry.role) === 'at_depth:assistant' ? 'selected' : ''}>🤖 @D AI侧 (assistant)</option>
                </select>
                <input class="nnps-input" type="number" min="0" max="99" style="width:74px;padding:4px 6px;font-size:12px;" data-bdepth="${idx}" value="${Number.isFinite(Number(entry.depth)) ? Number(entry.depth) : 4}" title="插入深度 @D" placeholder="深度" />
                <input class="nnps-input" type="number" min="0" max="9999" style="width:82px;padding:4px 6px;font-size:12px;" data-border="${idx}" value="${Number.isFinite(Number(entry.order)) ? Number(entry.order) : 100}" title="顺序 Order" placeholder="顺序" />
              </div>
              ` : ''}
              ${entry.origContent && entry.showDiff ? `
                <div class="nnps-diff-box" style="max-height:200px;overflow:auto;font-size:11.5px;">${renderLineDiffHtml(entry.origContent, entry.content || '')}</div>
              ` : `
                <textarea class="nnps-textarea" style="min-height:96px;font-size:12px;" data-bcontent="${idx}">${escHtml(entry.content)}</textarea>
              `}
              <div class="nnps-row">
                ${entry.origContent ? `<button type="button" class="nnps-btn sm" data-bdiff="${idx}">${entry.showDiff ? '✏️ 返回编辑' : '🔍 改前/改后对比'}</button>` : ''}
                <button type="button" class="nnps-btn sm" data-bcopy="${idx}">📋 复制</button>
                <button type="button" class="nnps-btn sm" data-bregen="${idx}" ${uiState.isGenerating ? 'disabled' : ''}>🔄 仅重生此条</button>
                <button type="button" class="nnps-btn sm primary" data-bwrite="${idx}">${dm.fullBtn}</button>
              </div>
            ` : ''}
          </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderUserRefItemsHtml(personas) {
    const kw = String(uiState.userRefSearch || '').trim().toLowerCase();
    const list = kw
      ? (personas || []).filter(p => p.name.toLowerCase().includes(kw) || (p.title || '').toLowerCase().includes(kw) || (p.description || '').toLowerCase().includes(kw))
      : (personas || []);
    if (!list.length) return '<div class="nnps-muted" style="padding:8px;">没有匹配的 {{user}} 人设</div>';
    return list.map(p => {
      const checked = uiState.selectedRefPersonaKeys.includes(p.key);
      return `
        <label class="nnps-wb-item ${checked ? 'active' : ''}">
          <span style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;overflow:hidden;">
            <input type="checkbox" style="flex-shrink:0;" data-urefchk="${escHtml(p.key)}" ${checked ? 'checked' : ''} />
            <span class="nnps-wb-item-title">${escHtml(formatPersonaLabel(p))}</span>
          </span>
          <span class="nnps-wb-item-right">
            ${p.isDefault ? '<span class="nnps-badge accent">当前</span>' : ''}
            <span class="nnps-badge">${p.tokens}t</span>
          </span>
        </label>
      `;
    }).join('');
  }

  function filterWorldbooksByState(list, searchStr, folderId) {
    const kw = String(searchStr || '').trim().toLowerCase();
    return (list || []).filter(b => {
      if (kw && !b.name.toLowerCase().includes(kw)) return false;
      if (folderId === 'fav') return !!b.isFav;
      if (folderId === 'uncategorized') return !b.folderIds || b.folderIds.length === 0;
      if (folderId && folderId !== 'all') return Array.isArray(b.folderIds) && b.folderIds.includes(folderId);
      return true;
    });
  }

  function renderWbBookItemsHtml(filteredBooks) {
    if (!filteredBooks.length) {
      return '<div class="nnps-muted" style="padding:8px;">没有匹配的世界书（可点刷新或切换文件夹）</div>';
    }
    return filteredBooks.map(b => {
      const badgeCls = b.sourceType === 'char' ? 'accent' : (b.sourceType === 'global' ? '' : '');
      const badgeStyle = b.sourceType === 'global'
        ? 'background:rgba(245,158,11,0.16);color:#f59e0b;border:1px solid rgba(245,158,11,0.35);'
        : (b.sourceType === 'other' ? 'opacity:0.78;' : '');
      return `
      <div class="nnps-wb-item ${uiState.wbActiveBook === b.name ? 'active' : ''}" data-pickbook="${escHtml(b.name)}">
        <span class="nnps-wb-item-title">${escHtml(b.name)}</span>
        <span class="nnps-wb-item-right">${b.badges.slice(0, 1).map(bg => `<span class="nnps-badge ${badgeCls}" style="flex-shrink:0;white-space:nowrap;${badgeStyle}">${escHtml(bg)}</span>`).join('')}</span>
      </div>
    `;
    }).join('');
  }

  function renderWbEntryItemsHtml() {
    if (!uiState.wbActiveBook) return '<div class="nnps-muted" style="padding:8px;">请先选一本世界书</div>';
    const allEntries = uiState.wbEntriesCache[uiState.wbActiveBook] || [];
    const kw = String(uiState.wbEntrySearch || '').trim().toLowerCase();
    const activeEntries = kw
      ? allEntries.filter(en => (en.name || '').toLowerCase().includes(kw) || (en.content || '').toLowerCase().includes(kw))
      : allEntries;
    if (!activeEntries.length) return '<div class="nnps-muted" style="padding:8px;">没有匹配的条目</div>';
    return activeEntries.map(en => {
      const checked = uiState.selectedWbEntries.some(x => x.book === uiState.wbActiveBook && String(x.uid) === String(en.uid));
      const tok = estimateTokens(en.content || '');
      const previewing = uiState.wbPreviewUid === `${uiState.wbActiveBook}::${en.uid}`;
      return `
        <div style="min-width:0;max-width:100%;">
          <div class="nnps-wb-item ${checked ? 'active' : ''}">
            <label style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;overflow:hidden;">
              <input type="checkbox" style="flex-shrink:0;" data-wbentry="${escHtml(en.uid)}" ${checked ? 'checked' : ''} />
              <span class="nnps-wb-item-title">${escHtml(en.name || `条目#${en.uid}`)}</span>
            </label>
            <div class="nnps-wb-item-right">
              <button class="nnps-btn sm" style="padding:2px 6px;font-size:11px;" data-wbprev="${escHtml(en.uid)}" title="预览正文">👁️</button>
              <span class="nnps-badge">${tok}t</span>
            </div>
          </div>
          ${previewing ? `<pre class="nnps-pre" style="max-height:130px;margin:4px 0 6px;font-size:11.5px;">${escHtml(en.content || '（空条目）')}</pre>` : ''}
        </div>
      `;
    }).join('');
  }

  function renderWbPicker() {
    const filteredBooks = filterWorldbooksByState(uiState.wbList, uiState.wbSearch, uiState.wbActiveFolder);
    const hasFolders = uiState.hasNingWb && (uiState.wbFolders.length > 0 || uiState.wbList.some(b => b.isFav));

    return `
      <div style="margin-top:8px;display:flex;flex-direction:column;gap:8px;min-width:0;max-width:100%;">
        ${hasFolders ? `
          <div class="nnps-folder-bar">
            <button class="nnps-pill ${uiState.wbActiveFolder === 'all' ? 'active' : ''}" data-wbfolder="all">📂 全部 (${uiState.wbList.length})</button>
            <button class="nnps-pill ${uiState.wbActiveFolder === 'fav' ? 'active' : ''}" data-wbfolder="fav">★ 收藏</button>
            ${uiState.wbFolders.map(f => `
              <button class="nnps-pill ${uiState.wbActiveFolder === f.id ? 'active' : ''}" data-wbfolder="${escHtml(f.id)}">📁 ${escHtml(f.name)} (${f.books.size})</button>
            `).join('')}
            <button class="nnps-pill ${uiState.wbActiveFolder === 'uncategorized' ? 'active' : ''}" data-wbfolder="uncategorized">未分类</button>
          </div>
        ` : ''}
        <div class="nnps-row" style="flex-wrap:nowrap;">
          <input class="nnps-input" id="nnps-wb-search" style="flex:1;min-width:0;" placeholder="🔍 搜索世界书名称..." value="${escHtml(uiState.wbSearch)}" />
          <button class="nnps-btn sm" id="nnps-wb-refresh">🔄 刷新</button>
        </div>
        <div class="nnps-grid-2">
          <div>
            <div class="nnps-label">世界书列表（${hasFolders ? '已联动世界书管理文件夹' : '优先当前角色/人设'}）</div>
            <div class="nnps-wb-list" id="nnps-wb-book-list" data-scroll-key="wb-books">${renderWbBookItemsHtml(filteredBooks)}</div>
          </div>
          <div>
            <div class="nnps-label" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${uiState.wbActiveBook ? `条目：${escHtml(uiState.wbActiveBook)}` : '点击世界书查看条目'}</div>
            ${uiState.wbActiveBook ? `<input class="nnps-input" id="nnps-wb-entry-search" style="margin-bottom:6px;padding:6px 9px;font-size:12px;" placeholder="🔍 搜索条目标题或正文..." value="${escHtml(uiState.wbEntrySearch)}" />` : ''}
            <div class="nnps-wb-list" id="nnps-wb-entry-list" data-scroll-key="wb-entries">${renderWbEntryItemsHtml()}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderStepPackBar() {
    const modDefs = uiState.targetType === 'world' ? WORLD_MODULES : CHAR_MODULES;
    const chosenIds = uiState.targetType === 'world' ? uiState.selectedWorldModules : uiState.selectedCharModules;
    const pendingMods = modDefs.filter(m =>
      chosenIds.includes(m.id) && m.id !== 'main' && m.id !== 'core' && !uiState.generatedPack.some(p => p.id === m.id)
    );
    return `
      <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
        <div class="nnps-row" style="justify-content:space-between;">
          <span class="nnps-label" style="margin:0;">📦 已生成模块包（导出 JSON/PNG 自动打包进角色世界书）</span>
          <button class="nnps-btn sm" id="nnps-clear-pack">清空</button>
        </div>
        <div class="nnps-row">
          ${uiState.generatedPack.map((p, idx) => `
            <button class="nnps-pill ${uiState.activePackIdx === idx ? 'active' : ''}" data-packidx="${idx}">
              ${idx === 0 ? '⭐ ' : '📄 '}${escHtml(p.title)}
            </button>
          `).join('')}
        </div>
        ${pendingMods.length ? `
          <div class="nnps-row">
            <span class="nnps-muted">继续分步生成：</span>
            ${pendingMods.map(m => `<button class="nnps-btn sm" data-genmod="${m.id}" ${uiState.isGenerating ? 'disabled' : ''}>+ ${escHtml(m.label)}</button>`).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== Tab 2: 人设一览、红绿 Diff 与历史缓存 ====================

  function renderPersonasTab() {
    const allPersonas = getUserPersonas(true);
    const ghostCount = allPersonas.filter(p => p.isGhost).length;
    const personas = store.prefs.hideGhostPersonas !== false ? allPersonas.filter(p => !p.isGhost) : allPersonas;
    return `
      <div class="nnps-row">
        <button class="nnps-pill ${uiState.personaSubTab === 'list' ? 'active' : ''}" data-psub="list">👤 {{user}} 人设 (${personas.length})</button>
        <button class="nnps-pill ${uiState.personaSubTab === 'diff' ? 'active' : ''}" data-psub="diff">🔍 红绿 Diff</button>
        <button class="nnps-pill ${uiState.personaSubTab === 'history' ? 'active' : ''}" data-psub="history">🕒 历史缓存 (${historyList.length})</button>
      </div>
      ${uiState.personaSubTab === 'list' ? `
        <div class="nnps-card">
          <div class="nnps-card-title">
            <span>点击展开查看人设详情</span>
            <div class="nnps-row">
              <label class="nnps-row" style="font-size:11.5px;cursor:pointer;font-weight:400;">
                <input type="checkbox" id="nnps-chk-show-ghosts" ${store.prefs.hideGhostPersonas === false ? 'checked' : ''} />
                <span>显示幽灵/0tok残影${ghostCount ? ` (${ghostCount})` : ''}</span>
              </label>
              <button class="nnps-btn sm" id="nnps-refresh-personas">🔄 刷新</button>
            </div>
          </div>
          <input class="nnps-input" id="nnps-persona-search" placeholder="🔍 搜索 {{user}} 人设名称、ST 备注或内容..." value="${escHtml(uiState.personaSearch)}" />
          <div id="nnps-persona-list-wrap" style="display:flex;flex-direction:column;gap:8px;">
          ${(() => {
            const pkw = uiState.personaSearch.trim().toLowerCase();
            const shown = pkw ? personas.filter(p => p.name.toLowerCase().includes(pkw) || (p.title || '').toLowerCase().includes(pkw) || (p.description || '').toLowerCase().includes(pkw)) : personas;
            if (!shown.length) return '<div class="nnps-muted">未找到匹配的 {{user}} 人设。</div>';
            return shown.map(p => {
            const expanded = uiState.expandedPersonaKey === p.key;
            const preview = (p.description || '').replace(/\s+/g, ' ').slice(0, 56);
            return `
              <div class="nnps-persona-item">
                <div class="nnps-persona-head" data-expandp="${escHtml(p.key)}">
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:13.5px;display:flex;flex-wrap:wrap;align-items:center;gap:5px;">
                      <span>${escHtml(p.name)}</span>
                      ${p.title ? `<span class="nnps-badge" style="background:rgba(130,170,255,0.18);color:var(--nnps-text);">📝 ${escHtml(p.title)}</span>` : ''}
                      ${p.isDefault ? '<span class="nnps-badge accent">当前使用</span>' : ''}
                      ${p.isGhost ? '<span class="nnps-badge" style="background:rgba(255,107,129,0.18);color:var(--nnps-danger);">👻 残影</span>' : ''}
                      <span class="nnps-badge">约 ${p.tokens} tok</span>
                    </div>
                    ${!expanded ? `<div class="nnps-muted" style="margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(preview || '（空白人设）')}</div>` : ''}
                  </div>
                  <span class="nnps-muted">${expanded ? '▲' : '▼'}</span>
                </div>
                ${expanded ? `
                  <div class="nnps-persona-body">
                    <pre class="nnps-pre">${escHtml(p.description || '（空白）')}</pre>
                    <div class="nnps-row">
                      <button class="nnps-btn sm primary" data-p-act="optimize" data-pkey="${escHtml(p.key)}">🛠️ 送去优化</button>
                      <button class="nnps-btn sm" data-p-act="custom_char" data-pkey="${escHtml(p.key)}">💘 按此定制 Char</button>
                      <button class="nnps-btn sm" data-p-act="audit" data-pkey="${escHtml(p.key)}">🩺 查矛盾/瘦身</button>
                      <button class="nnps-btn sm" data-p-act="copy" data-pkey="${escHtml(p.key)}">📋 复制</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('');
          })()}
          </div>
        </div>
      ` : uiState.personaSubTab === 'diff' ? renderDiffSubTab(personas) : renderHistorySubTab()}
    `;
  }

  function renderDiffSubTab(personas) {
    const pA = personas.find(p => p.key === uiState.diffKeyA);
    const pB = personas.find(p => p.key === uiState.diffKeyB);
    return `
      <div class="nnps-card">
        <div class="nnps-card-title"><span>纯本地行级红绿差异对比（零 API 消耗）</span></div>
        <div class="nnps-grid-2">
          <div>
            <label class="nnps-label">基准人设 A（红色为 A 独有）</label>
            <select class="nnps-select" id="nnps-diff-a">
              <option value="">— 请选择人设 A —</option>
              ${personas.map(p => `<option value="${escHtml(p.key)}" ${uiState.diffKeyA === p.key ? 'selected' : ''}>${escHtml(formatPersonaLabel(p))}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="nnps-label">对比人设 B（绿色为 B 新增）</label>
            <select class="nnps-select" id="nnps-diff-b">
              <option value="">— 请选择人设 B —</option>
              ${personas.map(p => `<option value="${escHtml(p.key)}" ${uiState.diffKeyB === p.key ? 'selected' : ''}>${escHtml(formatPersonaLabel(p))}</option>`).join('')}
            </select>
          </div>
        </div>
        ${pA && pB ? `<div class="nnps-diff-box">${renderLineDiffHtml(pA.description, pB.description)}</div>`
          : '<div class="nnps-muted">请选择两份 {{user}} 人设，立即高亮展示差异文本。</div>'}
      </div>
    `;
  }

  function renderHistorySubTab() {
    const canDiff = historyList.length >= 2;
    const hA = canDiff ? (historyList.find(x => x.id === uiState.historyDiffIdA) || historyList[1]) : null;
    const hB = canDiff ? (historyList.find(x => x.id === uiState.historyDiffIdB) || historyList[0]) : null;
    return `
      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>本地历史缓存（自动保留最近 ${MAX_HISTORY} 条 + 置顶项）</span>
          <div class="nnps-row" style="gap:5px;flex-wrap:wrap;">
            ${canDiff ? `<button class="nnps-btn sm ${uiState.historyDiffOpen ? 'primary' : ''}" id="nnps-toggle-hdiff">⚖️ 双版本对比</button>` : ''}
            ${historyList.length ? `<button class="nnps-btn sm" id="nnps-clear-his">清理非置顶</button>` : ''}
            ${historyList.length ? `<button class="nnps-btn sm danger" id="nnps-clear-all-his" style="font-weight:700;">🗑️ 清空全部历史</button>` : ''}
          </div>
        </div>
        ${canDiff && uiState.historyDiffOpen ? `
          <div style="padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:8px;">
            <div class="nnps-grid-2">
              <div>
                <label class="nnps-label">旧版本 A（基准）</label>
                <select class="nnps-select" id="nnps-hdiff-a">
                  ${historyList.map(h => `<option value="${escHtml(h.id)}" ${hA && hA.id === h.id ? 'selected' : ''}>${escHtml((h.title || '未命名').slice(0, 26))} (${formatTime(h.createdAt)})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="nnps-label">新版本 B（对比）</label>
                <select class="nnps-select" id="nnps-hdiff-b">
                  ${historyList.map(h => `<option value="${escHtml(h.id)}" ${hB && hB.id === h.id ? 'selected' : ''}>${escHtml((h.title || '未命名').slice(0, 26))} (${formatTime(h.createdAt)})</option>`).join('')}
                </select>
              </div>
            </div>
            ${hA && hB ? `
              <div class="nnps-row" style="justify-content:space-between;align-items:center;">
                <span class="nnps-muted" style="font-size:11.5px;">A：约 ${estimateTokens(hA.content)} tok → B：约 ${estimateTokens(hB.content)} tok</span>
                <button type="button" class="nnps-btn sm" id="nnps-hdiff-big">🪟 大窗看对比</button>
              </div>
              <div class="nnps-diff-box" style="max-height:34dvh;overflow:auto;">${renderLineDiffHtml(hA.content || '', hB.content || '')}</div>
            ` : ''}
          </div>
        ` : ''}
        <input class="nnps-input" id="nnps-history-search" placeholder="🔍 搜索历史标题或正文..." value="${escHtml(uiState.historySearch)}" />
        ${(() => {
          const hkw = uiState.historySearch.trim().toLowerCase();
          const shown = hkw ? historyList.filter(h => (h.title || '').toLowerCase().includes(hkw) || (h.content || '').toLowerCase().includes(hkw)) : historyList;
          if (!shown.length) return '<div class="nnps-muted">暂无匹配的历史记录～</div>';
          return shown.map(h => {
            const snippet = (h.content || '').replace(/\s+/g, ' ').slice(0, 70);
            return `
              <div class="nnps-persona-item">
                <div class="nnps-persona-head" style="cursor:default;">
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:13px;">
                      ${h.pinned ? '📌 ' : ''}${escHtml(h.title)}
                      <span class="nnps-badge">${formatTime(h.createdAt)}</span>
                      <span class="nnps-badge accent">约 ${estimateTokens(h.content)} tok</span>
                      ${h.batchEntries && h.batchEntries.length ? `<span class="nnps-badge">批量 ${h.batchEntries.length} 条</span>` : ''}
                      ${h.modules && h.modules.length > 1 ? `<span class="nnps-badge">含 ${h.modules.length} 模块</span>` : ''}
                    </div>
                    <div class="nnps-muted" style="margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(snippet)}</div>
                  </div>
                </div>
                <div class="nnps-row" style="padding:0 12px 10px;">
                  <button class="nnps-btn sm primary" data-his-load="${escHtml(h.id)}">↩️ 载入编辑器</button>
                  <button class="nnps-btn sm" data-his-copy="${escHtml(h.id)}">📋 复制</button>
                  <button class="nnps-btn sm" data-his-pin="${escHtml(h.id)}">${h.pinned ? '取消置顶' : '📌 置顶'}</button>
                  <button class="nnps-btn sm danger" data-his-del="${escHtml(h.id)}">删除</button>
                </div>
              </div>
            `;
          }).join('');
        })()}
      </div>
    `;
  }

  // ==================== Tab 3: 模板、API、外观与备份 ====================

  function renderBannedTab() {
    const sets = Array.isArray(store.bannedSets) ? store.bannedSets : [];
    const curB = sets.find(b => b.id === store.activeBannedSetId) || sets[0] || null;
    const words = String(store.prefs.bannedWords || '');
    const lineCount = words.trim() ? words.split(/\r?\n/).filter(l => l.trim()).length : 0;
    const syncOn = store.syncSharedBanned !== false;
    return `
      <div class="nnps-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="nnps-card-title" style="flex-wrap:wrap;gap:6px;">
          <span>🚫 共享禁词库</span>
          <div class="nnps-row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" class="nnps-btn sm" id="nnps-new-banset" style="padding:3px 9px;font-size:11.5px;">+ 新建版本</button>
            <button type="button" class="nnps-btn sm" id="nnps-rename-banset" style="padding:3px 9px;font-size:11.5px;">✏️ 改名</button>
            ${curB && !curB.builtin
              ? '<button type="button" class="nnps-btn sm danger" id="nnps-del-banset" style="padding:3px 9px;font-size:11.5px;">🗑️ 删除</button>'
              : '<button type="button" class="nnps-btn sm" id="nnps-reset-banset" style="padding:3px 9px;font-size:11.5px;">↩️ 恢复默认</button>'}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${sets.map(b => `
            <button type="button" class="nnps-pill ${curB && curB.id === b.id ? 'active' : ''}" data-bantab-pick="${escHtml(b.id)}" style="padding:5px 11px;font-size:12px;">
              ${escHtml(b.name)}${b.builtin ? '' : ''}
            </button>
          `).join('')}
        </div>
        <textarea class="nnps-textarea" id="nnps-banned-words" style="min-height:260px;font-size:12.5px;line-height:1.55;resize:vertical;" placeholder="在此粘贴整段 <写作禁令> 或每行一条负面禁用提示词/禁词，修改自动保存并同步到当前版本...">${escHtml(words)}</textarea>
        <div class="nnps-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="nnps-btn sm" id="nnps-add-cliche-ban" style="padding:4px 10px;font-size:12px;">+ 常用AI味规则</button>
            <button type="button" class="nnps-btn sm" id="nnps-copy-banset" style="padding:4px 10px;font-size:12px;">📋 复制全文</button>
            <button type="button" class="nnps-btn sm danger" id="nnps-clear-ban" style="padding:4px 10px;font-size:12px;">🧹 清空</button>
          </div>
          <span class="nnps-muted" id="nnps-ban-count" style="font-size:11.5px;">${words.length} 字 · ${lineCount} 行</span>
        </div>
        <div id="nnps-ban-sync-status" style="font-size:11.5px;color:var(--nnps-muted);padding:7px 10px;border-radius:8px;background:var(--nnps-input-bg);border:1px solid var(--nnps-border);">
          ${syncOn
            ? '🟢 已开启全家桶实时同步：修改自动保存并推送至共享禁词库（可在「⚙️ 设置」中开关）'
            : '⚪ 仅本地保存：当前已关闭全家桶同步（可在「⚙️ 设置」中重新开启）'}
        </div>
      </div>
    `;
  }

  function renderSettingsTab() {
    return `
      <div class="nnps-row">
        <button class="nnps-pill ${uiState.settingsSubTab === 'api' ? 'active' : ''}" data-ssub="api">🔌 主/副 API</button>
        <button class="nnps-pill ${uiState.settingsSubTab === 'prompts' ? 'active' : ''}" data-ssub="prompts">📝 提示词与模板</button>
        <button class="nnps-pill ${uiState.settingsSubTab === 'appearance' ? 'active' : ''}" data-ssub="appearance">🎨 外观与悬浮球</button>
        <button class="nnps-pill ${uiState.settingsSubTab === 'backup' ? 'active' : ''}" data-ssub="backup">💾 导入与导出</button>
      </div>
      ${uiState.settingsSubTab === 'api' ? renderApiSettings()
        : uiState.settingsSubTab === 'prompts' ? renderPromptSettings()
        : uiState.settingsSubTab === 'appearance' ? renderAppearanceSettings()
        : renderBackupSettings()}
    `;
  }

  function renderApiSettings() {
    const editing = store.customApis.find(a => a.id === uiState.editingApiId) || {
      id: '', name: '', baseUrl: '', apiKey: '', model: '', temperature: '0.85', maxTokens: '4096'
    };
    return `
      <div class="nnps-card">
        <div class="nnps-card-title"><span>生成引擎与自动重试</span></div>
        <label class="nnps-row" style="cursor:pointer;">
          <input type="checkbox" id="nnps-stream-chk" ${store.streamEnabled ? 'checked' : ''} />
          <span>启用流式输出（边生成边显示）</span>
        </label>
        <div>
          <label class="nnps-label">网络波动 / 429 限流 / 空回复时自动重试次数（401/404 配置错不会盲目重试）</label>
          <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
            ${[
              [2, '2 次（推荐·防断连）'],
              [1, '1 次'],
              [0, '关闭重试']
            ].map(([n, lbl]) => `
              <button type="button" class="nnps-pill ${Number(store.prefs.autoRetryCount ?? 2) === n ? 'active' : ''}" data-setretry="${n}" style="flex-shrink:0;">
                ${Number(store.prefs.autoRetryCount ?? 2) === n ? '✓ ' : ''}${lbl}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="nnps-muted">酒馆主 API 通过 TavernHelper.generateRaw 静默调用，不污染当前聊天记录；也可以下方添加多个 OpenAI 兼容副 API 随时切换。</div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>已保存的自定义副 API (${store.customApis.length})</span>
          <div class="nnps-row" style="gap:5px;">
            <button class="nnps-btn sm" id="nnps-sync-shared-apis-now" title="从宁宁全家桶公共 API 池拉取最新配置">🔄 同步全家桶</button>
            <button class="nnps-btn sm" id="nnps-new-api-btn">+ 新建配置</button>
          </div>
        </div>
        <label class="nnps-row" style="cursor:pointer;font-size:12px;padding:6px 8px;border-radius:9px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);">
          <input type="checkbox" id="nnps-chk-sync-shared-apis" ${store.syncSharedApis !== false ? 'checked' : ''} />
          <span>🔗 全家桶共享副 API 池（配一次，人设工坊 / 世界书 / 预设助手通用；导出备份默认自动剥离 API Key）</span>
        </label>
        <button type="button" class="nnps-wb-item ${store.apiMode === 'main' ? 'active' : ''}" id="nnps-use-main-api" style="width:100%;flex-shrink:0;text-align:left;cursor:pointer;border:1px solid ${store.apiMode === 'main' ? 'var(--nnps-accent)' : 'var(--nnps-border)'};background:${store.apiMode === 'main' ? 'var(--nnps-accent-bg)' : 'var(--nnps-surface-2)'};color:var(--nnps-text);">
          <div style="min-width:0;flex:1;">
            <div style="font-weight:700;">${store.apiMode === 'main' ? '✓ ' : ''}酒馆主 API <span class="nnps-badge">TavernHelper</span></div>
            <div class="nnps-muted">直接静默调用当前酒馆连接，不污染聊天记录</div>
          </div>
          <span class="nnps-badge" style="flex-shrink:0;">${store.apiMode === 'main' ? '当前启用' : '点击切换'}</span>
        </button>
        ${store.customApis.length ? store.customApis.map(p => {
          const isAct = store.activeCustomApiId === p.id && store.apiMode === 'custom';
          return `
          <div class="nnps-wb-item ${isAct ? 'active' : ''}" style="flex-shrink:0;border:1px solid ${isAct ? 'var(--nnps-accent)' : 'var(--nnps-border)'};background:${isAct ? 'var(--nnps-accent-bg)' : ''};">
            <div style="min-width:0;flex:1;cursor:pointer;" data-api-use="${escHtml(p.id)}">
              <div style="font-weight:700;">${isAct ? '✓ ' : ''}${escHtml(p.name || '未命名 API')} <span class="nnps-badge">${escHtml(p.model)}</span></div>
              <div class="nnps-muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(p.baseUrl)}</div>
            </div>
            <div class="nnps-row" style="flex-shrink:0;">
              <button class="nnps-btn sm ${isAct ? 'primary' : ''}" data-api-use="${escHtml(p.id)}">${isAct ? '✓ 已启用' : '使用'}</button>
              <button class="nnps-btn sm" data-api-edit="${escHtml(p.id)}">编辑</button>
              <button class="nnps-btn sm danger" data-api-del="${escHtml(p.id)}">删除</button>
            </div>
          </div>
        `;
        }).join('') : '<div class="nnps-muted">暂无副 API，可在下方添加。</div>'}
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>${editing.id ? '编辑副 API' : '添加副 API（OpenAI 兼容）'}</span></div>
        <div class="nnps-grid-2">
          <div><label class="nnps-label">配置名称</label><input class="nnps-input" id="nnps-api-name" placeholder="例如：主力反代" value="${escHtml(editing.name)}" /></div>
          <div><label class="nnps-label">Base URL（含 /v1）</label><input class="nnps-input" id="nnps-api-url" placeholder="https://api.example.com/v1" value="${escHtml(editing.baseUrl)}" /></div>
          <div><label class="nnps-label">API Key</label><input class="nnps-input" type="password" id="nnps-api-key" autocomplete="off" placeholder="${editing.id && editing.apiKey ? '已保存 Key，留空则保持不变' : 'sk-...'}" value="" /></div>
          <div>
            <label class="nnps-label">模型名称</label>
            <div class="nnps-row" style="flex-wrap:nowrap;">
              <input class="nnps-input" id="nnps-api-model" placeholder="手动填写或点拉取" value="${escHtml(editing.model)}" />
              <button class="nnps-btn sm" id="nnps-fetch-models">拉取</button>
            </div>
          </div>
          <div><label class="nnps-label">Temperature</label><input class="nnps-input" id="nnps-api-temp" value="${escHtml(editing.temperature ?? '0.85')}" /></div>
          <div><label class="nnps-label">Max Tokens</label><input class="nnps-input" id="nnps-api-maxtok" value="${escHtml(editing.maxTokens ?? '4096')}" /></div>
        </div>
        <div id="nnps-model-picker-wrap"></div>
        <div class="nnps-row"><button class="nnps-btn primary" id="nnps-save-api-btn">💾 保存副 API</button></div>
      </div>
    `;
  }

  function renderPromptSettings() {
    const curPrompt = store.prompts.find(p => p.id === uiState.editingPromptId) || store.prompts[0];
    const tplMap = [
      { key: 'user_detailed_yaml', label: '{{user}} 通用详尽模板' },
      { key: 'user_compact_yaml', label: '{{user}} 通用精简模板' },
      { key: 'char_card_yaml', label: '{{char}} 角色卡模板' },
      { key: 'grand_world_xml', label: '大世界 <核心> 模板' },
      { key: 'hybrid_guide', label: 'MD+YAML+XML 混排规则' }
    ];
    const isCustomTpl = store.customTemplates.some(t => t.id === uiState.editingTemplateKey);
    const curTplObj = isCustomTpl ? store.customTemplates.find(t => t.id === uiState.editingTemplateKey) : null;
    const curTplContent = isCustomTpl ? (curTplObj?.content || '') : (store.templates[uiState.editingTemplateKey] || '');

    const xmlTags = store.prefs.xmlTags || {};
    return `
      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>🏷️ 自定义 XML 标签头（留空用默认，自动记住）</span>
        </div>
        <div class="nnps-muted">填写固定标签名（如 <code>user_profile</code>）或带 <code>xx</code> 的动态模板（如 <code>{{user}}xx设定</code>、<code>char的xx设定</code>），AI 会自动把 <code>xx</code> 替换成具体模块主题并去掉说明括号。</div>
        <div class="nnps-grid-2">
          <div>
            <label class="nnps-label">{{user}} 外层标签名</label>
            <input class="nnps-input" id="nnps-xmltag-user" placeholder="如：user_persona 或 主角人设" value="${escHtml(xmlTags.user || '')}" />
          </div>
          <div>
            <label class="nnps-label">{{char}} 外层标签名</label>
            <input class="nnps-input" id="nnps-xmltag-char" placeholder="如：char_profile 或 角色设定" value="${escHtml(xmlTags.char || '')}" />
          </div>
          <div>
            <label class="nnps-label">世界书 / 大世界外层标签名</label>
            <input class="nnps-input" id="nnps-xmltag-wb" placeholder="如：world_info 或 核心" value="${escHtml(xmlTags.worldbook || '')}" />
          </div>
        </div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>🫧 灵感泡泡专属提示词（防过度扩写 / 多套预设可自由编辑）</span>
          <button class="nnps-btn sm primary" id="nnps-open-bp-editor">✏️ 编辑 / 新建泡泡提示词</button>
        </div>
        <div class="nnps-muted">当前启用：<b>${escHtml(getActiveBubblePromptObj().name)}</b>（内置 4 套防过度扩写与世界书精修预设，也可在泡泡顶栏随时切换或编辑）。</div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>提示词组管理（支持多组保存 + 一键恢复默认）</span>
          <button class="nnps-btn sm" id="nnps-new-prompt-btn">+ 新建提示词组</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div>
            <label class="nnps-label">选择要编辑的提示词组（一键点选）</label>
            <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
              ${store.prompts.map(p => `
                <button type="button" class="nnps-pill ${curPrompt && p.id === curPrompt.id ? 'active' : ''}" data-editprompt="${escHtml(p.id)}" style="flex-shrink:0;">
                  ${curPrompt && p.id === curPrompt.id ? '✓ ' : ''}${escHtml(p.name)}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="nnps-label">提示词组名称</label>
            <input class="nnps-input" id="nnps-edit-prompt-name" value="${escHtml(curPrompt ? curPrompt.name : '')}" />
          </div>
        </div>
        <textarea class="nnps-textarea code" style="min-height:150px;" id="nnps-edit-prompt-body">${escHtml(curPrompt ? curPrompt.systemPrompt : '')}</textarea>
        <div class="nnps-row">
          <button class="nnps-btn primary sm" id="nnps-save-prompt-btn">💾 保存提示词</button>
          <button class="nnps-btn sm" id="nnps-reset-prompt-btn">↩️ 恢复默认提示词</button>
          ${curPrompt && !curPrompt.builtin ? `<button class="nnps-btn sm danger" id="nnps-del-prompt-btn">删除此组</button>` : ''}
        </div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title">
          <span>通用人设模板编辑器（内置可改 + 可新增自定义模板）</span>
          <button class="nnps-btn sm" id="nnps-new-tpl-btn">+ 新建自定义模板</button>
        </div>
        <div class="nnps-grid-2">
          <div>
            <label class="nnps-label">选择模板</label>
            <select class="nnps-select" id="nnps-edit-tpl-sel">
              ${tplMap.map(t => `<option value="${t.key}" ${uiState.editingTemplateKey === t.key ? 'selected' : ''}>${escHtml(t.label)}</option>`).join('')}
              ${store.customTemplates.map(t => `<option value="${escHtml(t.id)}" ${uiState.editingTemplateKey === t.id ? 'selected' : ''}>自定义 · ${escHtml(t.name)}</option>`).join('')}
            </select>
          </div>
          ${isCustomTpl
            ? `<div><label class="nnps-label">自定义模板名称</label><input class="nnps-input" id="nnps-edit-tpl-name" value="${escHtml(curTplObj?.name || '')}" /></div>`
            : '<div class="nnps-muted" style="align-self:end;padding-bottom:8px;">内置模板全部为纯净通用字段，修改后可随时恢复默认。</div>'}
        </div>
        <textarea class="nnps-textarea code" style="min-height:170px;" id="nnps-edit-tpl-body">${escHtml(curTplContent)}</textarea>
        <div class="nnps-row">
          <button class="nnps-btn primary sm" id="nnps-save-tpl-btn">💾 保存模板</button>
          ${!isCustomTpl ? `<button class="nnps-btn sm" id="nnps-reset-tpl-btn">↩️ 恢复该模板默认</button>`
            : `<button class="nnps-btn sm danger" id="nnps-del-tpl-btn">删除此模板</button>`}
        </div>
      </div>
    `;
  }

  function renderAppearanceSettings() {
    const skins = Array.isArray(store.customCssSkins) ? store.customCssSkins : [];
    return `
      <div class="nnps-card">
        <div class="nnps-card-title"><span>🔗 宁宁全家桶共享中枢</span></div>
        <div class="nnps-muted" style="font-size:11.5px;">开启后，在任意宁宁系列插件中修改主题、皮肤、字号或禁词库都会实时同步到全套插件；关闭某项即可单独自定义。</div>
        <label class="nnps-row" style="cursor:pointer;font-size:12px;">
          <input type="checkbox" id="nnps-chk-sync-shared-appearance" ${store.syncSharedAppearance !== false ? 'checked' : ''} />
          <span>🎨 全家桶同步主题、毛玻璃参数、字号与自定义 CSS 皮肤</span>
        </label>
        <label class="nnps-row" style="cursor:pointer;font-size:12px;">
          <input type="checkbox" id="nnps-chk-sync-shared-banned" ${store.syncSharedBanned !== false ? 'checked' : ''} />
          <span>🫧 全家桶同步负面禁词补丁库（含去 AI 味禁词补丁）</span>
        </label>
        <label class="nnps-row" style="cursor:pointer;font-size:12px;">
          <input type="checkbox" id="nnps-chk-sync-fab-stagger" ${store.syncFabAutoStagger !== false ? 'checked' : ''} />
          <span>🧲 全家桶悬浮球防重叠自动错开（同侧停靠自动保持 ≥ 56px 间距）</span>
        </label>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>护眼主题与液态毛玻璃</span></div>
        <div class="nnps-row" style="gap:6px;">
          <button class="nnps-pill ${store.theme === 'glass-dark' ? 'active' : ''}" data-settheme="glass-dark">🫧 夜间液态玻璃</button>
          <button class="nnps-pill ${store.theme === 'glass-ice' ? 'active' : ''}" data-settheme="glass-ice">🧊 冰川淡蓝玻璃</button>
          <button class="nnps-pill ${store.theme === 'glass-ios26' ? 'active' : ''}" data-settheme="glass-ios26">🍏 仿 iOS 26 玻璃</button>
          <button class="nnps-pill ${store.theme === 'dark' ? 'active' : ''}" data-settheme="dark">🌙 纯黑夜间</button>
          <button class="nnps-pill ${store.theme === 'light' ? 'active' : ''}" data-settheme="light">☀️ 纸书日间</button>
        </div>
        ${GLASS_THEMES.includes(store.theme) ? `
          <div class="nnps-grid-2">
            <div>
              <label class="nnps-label">毛玻璃不透明度：<span id="nnps-op-val">${Math.round((store.glassOpacity ?? 0.72) * 100)}%</span></label>
              <input type="range" id="nnps-op-range" min="0.15" max="0.90" step="0.01" value="${store.glassOpacity ?? 0.72}" style="width:100%;" />
            </div>
            <div>
              <label class="nnps-label">毛玻璃模糊度：<span id="nnps-blur-val">${store.glassBlur ?? 18}px</span></label>
              <input type="range" id="nnps-blur-range" min="4" max="36" step="1" value="${store.glassBlur ?? 18}" style="width:100%;" />
            </div>
          </div>
        ` : ''}
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>🧭 界面与交互偏好</span></div>
        <div>
          <label class="nnps-label">精选导出 / 条目预览方式：</label>
          <div class="nnps-row" style="gap:6px;">
            <button class="nnps-pill ${(store.entryPreviewMode || 'modal') === 'modal' ? 'active' : ''}" data-prevmode="modal">🪟 居中大弹窗（视野更大）</button>
            <button class="nnps-pill ${store.entryPreviewMode === 'inline' ? 'active' : ''}" data-prevmode="inline">📝 列表原地展开</button>
          </div>
        </div>
        <label class="nnps-row" style="cursor:pointer;">
          <input type="checkbox" id="nnps-chk-remember-tab" ${store.rememberLastView ? 'checked' : ''} />
          <span>🔄 记住上次停留的标签页（关闭重开自动回到原位）</span>
        </label>
        <div style="border-top:1px dashed var(--nnps-border);padding-top:8px;display:flex;flex-direction:column;gap:7px;">
          <label class="nnps-row" style="cursor:pointer;">
            <input type="checkbox" id="nnps-chk-autodetect-char" ${store.autoDetectChar !== false ? 'checked' : ''} />
            <span>🎭 打开工坊时自动识别当前角色卡与绑定世界书</span>
          </label>
          <label class="nnps-row" style="cursor:pointer;">
            <input type="checkbox" id="nnps-chk-autoload-char" ${store.autoLoadCharOnOpen ? 'checked' : ''} />
            <span>⚡ 输入框为空时自动载入（仅限非黑名单角色，不覆盖已有草稿）</span>
          </label>
          <div>
            <label class="nnps-label">🚫 角色卡自动识别黑名单（命中关键词则跳过）：</label>
            <div class="nnps-row" style="gap:5px;margin-bottom:6px;">
              ${(store.charAutoBlacklist || []).map((name, idx) => `
                <span class="nnps-row" style="gap:3px;padding:2px 7px;border-radius:999px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);font-size:11.5px;">
                  <span>${escHtml(name)}</span>
                  <button type="button" class="nnps-btn sm" data-delbl="${idx}" style="border:none;background:transparent;padding:0 3px;color:var(--nnps-danger);" title="移出黑名单">✕</button>
                </span>
              `).join('') || '<span class="nnps-muted">暂无黑名单角色</span>'}
            </div>
            <div class="nnps-row" style="gap:6px;">
              <input class="nnps-input" id="nnps-bl-add-in" placeholder="输入不想被识别的角色名（如：酒馆助手）" style="flex:1;" />
              <button type="button" class="nnps-btn sm primary" id="nnps-bl-add-btn">➕ 加入</button>
              <button type="button" class="nnps-btn sm" id="nnps-bl-reset-btn">恢复默认</button>
            </div>
          </div>
        </div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>✍️ 字体美化与字号</span></div>
        <div class="nnps-row" style="gap:6px;">
          ${[
            ['default', '系统默认'],
            ['serif', '📖 优雅衬线'],
            ['round', '🫧 柔和圆体'],
            ['mono', '⌨️ 等宽对齐'],
            ['custom', '🌐 URL 导入'],
            ['local', '📂 公共字体库']
          ].map(([v, lbl]) => `<button class="nnps-pill ${(store.fontPreset || 'default') === v ? 'active' : ''}" data-fontpreset="${v}">${lbl}</button>`).join('')}
        </div>
        ${store.fontPreset === 'custom' ? `
          <div style="display:flex;flex-direction:column;gap:6px;">
            <input class="nnps-input" id="nnps-custom-font-url" placeholder="粘贴字体 CSS 链接或 .woff2 / .ttf / .otf 直链..." value="${escHtml(store.customFontUrl || '')}" />
            <div class="nnps-row" style="gap:6px;">
              <input class="nnps-input" id="nnps-custom-font-name" placeholder="字体名（如 LXGW WenKai，直链可留空）" value="${escHtml(store.customFontName || '')}" style="flex:1;" />
              <button class="nnps-btn sm primary" id="nnps-apply-custom-font">应用字体</button>
            </div>
          </div>
        ` : ''}
        ${store.fontPreset === 'local' ? `
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px;padding:9px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);">
            <div class="nnps-row" style="gap:6px;">
              <button type="button" class="nnps-btn sm primary" id="nnps-pick-local-font-dir" title="电脑端直接选整个字体文件夹">📂 导入字体文件夹</button>
              <button type="button" class="nnps-btn sm primary" id="nnps-pick-local-font" title="手机/电脑均可一次多选多个字体文件">📁 批量选字体</button>
              <button type="button" class="nnps-btn sm" id="nnps-refresh-shared-fonts" title="同步其他宁宁插件刚导入的字体">🔄 刷新</button>
              ${uiState.sharedFonts.length ? `<button type="button" class="nnps-btn sm danger" id="nnps-clear-local-font">🗑️ 清空</button>` : ''}
              <input type="file" id="nnps-local-font-dir" webkitdirectory directory multiple style="display:none;" />
              <input type="file" id="nnps-local-font-file" accept=".ttf,.otf,.woff2,.woff,.ttc,font/ttf,font/otf,font/woff2,font/woff" multiple style="display:none;" />
            </div>
            <label class="nnps-row" style="cursor:pointer;font-size:12px;">
              <input type="checkbox" id="nnps-chk-sync-shared-font" ${store.syncSharedFont === true ? 'checked' : ''} />
              <span>🔗 全家桶同步当前字体（关闭时本插件独立选字体、不被其他插件干扰；开启后才会跟随其他开启同步的插件一起切字体，公共字体库始终共用）</span>
            </label>
            ${uiState.sharedFonts.length ? `
              <div style="display:flex;flex-wrap:wrap;gap:6px;max-height:160px;overflow-y:auto;">
                ${uiState.sharedFonts.map(f => {
                  const isAct = store.localFontId === f.id;
                  const kb = f.size ? (f.size >= 1024 * 1024 ? (f.size / 1024 / 1024).toFixed(1) + 'MB' : Math.round(f.size / 1024) + 'KB') : '';
                  return `
                    <div class="nnps-row" style="gap:3px;padding:2px 7px;border-radius:999px;border:1px solid ${isAct ? 'var(--nnps-accent)' : 'var(--nnps-border)'};background:${isAct ? 'var(--nnps-accent-bg)' : 'var(--nnps-surface)'};">
                      <button type="button" class="nnps-btn sm" data-picksharedfont="${escHtml(f.id)}" style="border:none;background:transparent;padding:1px 4px;font-weight:${isAct ? '700' : '500'};color:${isAct ? 'var(--nnps-accent)' : 'inherit'};">
                        ${isAct ? '✓ ' : ''}${escHtml(f.displayName)}${kb ? ` <span class="nnps-muted" style="font-size:10.5px;">(${kb})</span>` : ''}
                      </button>
                      <button type="button" class="nnps-btn sm" data-delsharedfont="${escHtml(f.id)}" style="border:none;background:transparent;padding:1px 3px;color:var(--nnps-danger);" title="从公共字体库删除">✕</button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `<div class="nnps-muted" style="font-size:11.5px;">公共字体库暂空（与世界书管理、预设助手共享 <code>ning_shared_fonts_db</code>，导入一次全部插件通用）。</div>`}
          </div>
        ` : ''}
        <div>
          <label class="nnps-label">界面与正文字号：<span id="nnps-fontsize-val">${store.fontSize ?? 13}px</span></label>
          <input type="range" id="nnps-fontsize-range" min="12" max="18" step="1" value="${store.fontSize ?? 13}" style="width:100%;" />
        </div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>🎨 自定义 CSS 主题美化 & 多皮肤槽位</span></div>
        <div class="nnps-muted">可一键导出规范 .md 发给任意 AI 帮你设计整套主题（含主面板、小弹窗与悬浮球），再把纯 CSS 粘回下方并保存为皮肤槽位随时切换。</div>
        <div class="nnps-row" style="gap:6px;">
          <button class="nnps-btn sm" id="nnps-copy-ai-md">📋 复制 AI 美化需求.md</button>
          <button class="nnps-btn sm" id="nnps-export-ai-md">⬇ 导出 AI 美化需求.md</button>
        </div>
        <textarea class="nnps-textarea code" id="nnps-custom-css-ta" style="min-height:105px;font-size:12px;" placeholder="#nnps-overlay { --nnps-accent: #ff85a2; } ...">${escHtml(store.customCss || '')}</textarea>
        <div class="nnps-row" style="gap:6px;">
          <input class="nnps-input" id="nnps-css-skin-name" placeholder="皮肤名称（如：奶油樱花粉）" style="flex:1;" />
          <button class="nnps-btn sm" id="nnps-save-css-skin">💾 存为皮肤</button>
          <button class="nnps-btn sm" id="nnps-reset-custom-css">恢复默认</button>
          <button class="nnps-btn sm primary" id="nnps-apply-custom-css">✨ 应用 CSS</button>
        </div>
        ${skins.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:4px;border-top:1px dashed var(--nnps-border);">
            ${skins.map(sk => `
              <div class="nnps-row" style="gap:3px;padding:2px 6px;border:1px solid var(--nnps-border);border-radius:999px;background:var(--nnps-surface-2);">
                <button type="button" class="nnps-btn sm" data-applyskin="${escHtml(sk.id)}" style="border:none;background:transparent;padding:1px 4px;">🎨 ${escHtml(sk.name)}</button>
                <button type="button" class="nnps-btn sm" data-delskin="${escHtml(sk.id)}" style="border:none;background:transparent;padding:1px 4px;color:var(--nnps-danger);" title="删除此皮肤">✕</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>🫧 悬浮球与入口设置</span></div>
        <label class="nnps-row" style="cursor:pointer;"><input type="checkbox" id="nnps-chk-fab" ${store.showFab ? 'checked' : ''} /><span>显示可拖拽贴边悬浮球</span></label>
        <label class="nnps-row" style="cursor:pointer;"><input type="checkbox" id="nnps-chk-ext" ${store.showExtMenu ? 'checked' : ''} /><span>在酒馆扩展菜单中显示入口</span></label>
        ${store.showFab ? `
          <div style="border-top:1px dashed var(--nnps-border);padding-top:8px;display:flex;flex-direction:column;gap:8px;">
            <div>
              <label class="nnps-label">悬浮球图标（点击速选或自定义 Emoji）：</label>
              <div class="nnps-row" style="gap:5px;align-items:center;">
                ${['✨', '🎀', '🌙', '🫧', '🦋', '🌸'].map(ic => `
                  <button class="nnps-btn sm ${(store.floatingIcon || '✨') === ic ? 'primary' : ''}" data-fabicon="${ic}">${ic}</button>
                `).join('')}
                <input class="nnps-input" id="nnps-fab-icon-in" value="${escHtml(store.floatingIcon || '✨')}" style="width:62px;padding:4px 8px;font-size:12px;" />
              </div>
            </div>
            <div class="nnps-grid-2">
              <div>
                <label class="nnps-label">悬浮球大小：<span id="nnps-fab-size-val">${store.floatingSize ?? 44}px</span></label>
                <input type="range" id="nnps-fab-size" min="28" max="64" step="1" value="${store.floatingSize ?? 44}" style="width:100%;" />
              </div>
              <div>
                <label class="nnps-label">贴边闲置透明度：<span id="nnps-fab-idle-val">${store.floatingIdleOpacity ?? 35}%</span></label>
                <input type="range" id="nnps-fab-idle" min="10" max="85" step="1" value="${store.floatingIdleOpacity ?? 35}" style="width:100%;" />
              </div>
            </div>
            <div>
              <label class="nnps-label">贴边藏匿深度：<span id="nnps-fab-tuck-val">${store.floatingTuckDepth ?? 55}%</span>（越高缩进屏幕边缘越多）</label>
              <input type="range" id="nnps-fab-tuck" min="0" max="80" step="5" value="${store.floatingTuckDepth ?? 55}" style="width:100%;" />
            </div>
            <div class="nnps-row" style="gap:6px;">
              <button class="nnps-btn sm" data-fabcorner="tl">左上</button>
              <button class="nnps-btn sm" data-fabcorner="tr">右上</button>
              <button class="nnps-btn sm" data-fabcorner="bl">左下</button>
              <button class="nnps-btn sm" data-fabcorner="br">右下</button>
              <button class="nnps-btn sm" id="nnps-reset-fab">重置位置</button>
            </div>
          </div>
        ` : ''}
      </div>

      ${(() => {
        const ufo = readSharedUfoConfig();
        return `
      <div class="nnps-card">
        <div class="nnps-card-title"><span>🛸 外星飞船总控舱（全家桶统一协议）</span></div>
        <div class="nnps-muted" style="font-size:11.5px;line-height:1.5;">与世界书 / 预设 / 聊天管家 / 自设管家 / 摸鱼小窗共享同一颗总悬浮球，可随时一键关闭退回各自独立悬浮球。</div>
        <label class="nnps-row" style="cursor:pointer;"><input type="checkbox" id="nnps-ufo-enabled" ${ufo.enabled ? 'checked' : ''} /><span>🛸 启用「外星飞船」全家桶 6 件套总悬浮球</span></label>
        <label class="nnps-row" style="cursor:pointer;"><input type="checkbox" id="nnps-ufo-header-btn" ${ufo.showHeaderUfoBtn ? 'checked' : ''} /><span>显示顶栏 🛸 外星传送按钮（关闭可彻底隐藏传送科技）</span></label>
        <label class="nnps-row" style="cursor:pointer;"><input type="checkbox" id="nnps-ufo-hide-single" ${ufo.hideSingleFabs ? 'checked' : ''} /><span>开启飞船时自动隐藏本插件独立悬浮球</span></label>
        ${ufo.enabled ? `
          <div style="border-top:1px dashed var(--nnps-border);padding-top:8px;display:flex;flex-direction:column;gap:8px;">
            <div>
              <label class="nnps-label">悬浮球形态（全家桶同步）：</label>
              <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
                <button type="button" class="nnps-pill ${ufo.fabStyle === 'ufo' ? 'active' : ''}" data-ufostyle="ufo" style="flex-shrink:0;">🛸 半透明飞船</button>
                <button type="button" class="nnps-pill ${ufo.fabStyle === 'strip' ? 'active' : ''}" data-ufostyle="strip" style="flex-shrink:0;">▍ 极细边条（7px×48px 零遮挡）</button>
              </div>
            </div>
            <div>
              <label class="nnps-label">单击飞船行为：</label>
              <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
                <button type="button" class="nnps-pill ${ufo.clickMode === 'menu' ? 'active' : ''}" data-ufomode="menu" style="flex-shrink:0;">🛸 完整总控舱</button>
                <button type="button" class="nnps-pill ${ufo.clickMode === 'mini' ? 'active' : ''}" data-ufomode="mini" style="flex-shrink:0;">🧩 极简 6 格快开</button>
                <button type="button" class="nnps-pill ${ufo.clickMode === 'quick' ? 'active' : ''}" data-ufomode="quick" style="flex-shrink:0;">⚡ 直达常用插件</button>
              </div>
            </div>
            ${ufo.clickMode === 'quick' ? `
              <div>
                <label class="nnps-label">单击默认打开插件（长按 0.45 秒仍可展开总控舱）：</label>
                <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnwb' ? 'active' : ''}" data-ufotarget="nnwb" style="flex-shrink:0;">📚 世界书</button>
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnpr' ? 'active' : ''}" data-ufotarget="nnpr" style="flex-shrink:0;">🧩 预设</button>
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnps' ? 'active' : ''}" data-ufotarget="nnps" style="flex-shrink:0;">✨ 人设工坊</button>
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnch' ? 'active' : ''}" data-ufotarget="nnch" style="flex-shrink:0;">💬 聊天管家</button>
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnus' ? 'active' : ''}" data-ufotarget="nnus" style="flex-shrink:0;">🪪 自设管家</button>
                  <button type="button" class="nnps-pill ${ufo.quickTarget === 'nnbx' ? 'active' : ''}" data-ufotarget="nnbx" style="flex-shrink:0;">💭 摸鱼小窗</button>
                </div>
              </div>
            ` : ''}
            <div class="nnps-grid-2">
              <div>
                <label class="nnps-label">飞船大小：<span id="nnps-ufo-size-val">${ufo.size}px</span></label>
                <input type="range" id="nnps-ufo-size" min="34" max="62" step="1" value="${ufo.size}" style="width:100%;" />
              </div>
              <div>
                <label class="nnps-label">闲置透明度：<span id="nnps-ufo-idle-val">${ufo.idleOpacity}%</span></label>
                <input type="range" id="nnps-ufo-idle" min="15" max="85" step="1" value="${ufo.idleOpacity}" style="width:100%;" />
              </div>
            </div>
            <div>
              <label class="nnps-label">贴边藏匿深度：<span id="nnps-ufo-tuck-val">${ufo.tuckDepth}%</span></label>
              <input type="range" id="nnps-ufo-tuck" min="0" max="80" step="5" value="${ufo.tuckDepth}" style="width:100%;" />
            </div>
          </div>
        ` : ''}
      </div>`;
      })()}
    `;
  }

  function renderBackupSettings() {
    return `
      <div class="nnps-card">
        <div class="nnps-card-title"><span>导出配置、模板与禁词库（支持手机端文本备份）</span></div>
        <div style="padding:8px 10px;border-radius:10px;border:1px solid ${uiState.includeApiKeyInBackup ? 'var(--nnps-danger)' : 'var(--nnps-warn)'};background:${uiState.includeApiKeyInBackup ? 'rgba(255,107,129,0.16)' : 'rgba(245,185,66,0.12)'};font-size:12px;line-height:1.5;color:${uiState.includeApiKeyInBackup ? 'var(--nnps-danger)' : 'inherit'};">
          🚨 <b>隐私安全强提醒：</b>默认导出已 100% 自动剥离 API Key。切勿将含 Key 的配置文件或文本发给任何人、截图或上传到公开群/网盘，否则 API 额度会被盗刷！
        </div>
        <label class="nnps-row" style="cursor:pointer;">
          <input type="checkbox" id="nnps-chk-export-key" ${uiState.includeApiKeyInBackup ? 'checked' : ''} />
          <span style="${uiState.includeApiKeyInBackup ? 'color:var(--nnps-danger);font-weight:700;' : ''}">导出时包含副 API Key（仅限本人私密换机备份，导出后自动复位）</span>
        </label>
        <div class="nnps-row">
          <button class="nnps-btn ${uiState.includeApiKeyInBackup ? 'danger' : 'primary'} sm" id="nnps-export-cfg-file">${uiState.includeApiKeyInBackup ? '⚠️ 导出含明文 Key 私密配置（切勿外传）' : '📥 导出安全配置 JSON'}</button>
          <button class="nnps-btn ${uiState.includeApiKeyInBackup ? 'danger' : ''} sm" id="nnps-export-cfg-copy">${uiState.includeApiKeyInBackup ? '⚠️ 复制含 Key 文本（切勿外传）' : '📋 复制安全配置文本（手机推荐）'}</button>
        </div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>导入配置与模板</span></div>
        <div class="nnps-row">
          <input type="file" id="nnps-import-cfg-file" accept=".json,application/json,text/plain" style="display:none;" />
          <button class="nnps-btn sm" id="nnps-import-cfg-btn">📤 选择 JSON 文件导入</button>
        </div>
        <div>
          <label class="nnps-label">或直接粘贴配置 JSON 文本：</label>
          <textarea class="nnps-textarea" id="nnps-import-cfg-text" placeholder="粘贴之前导出的配置 JSON 文本..."></textarea>
        </div>
        <div class="nnps-row"><button class="nnps-btn primary sm" id="nnps-import-cfg-apply">✅ 应用粘贴的配置</button></div>
      </div>

      <div class="nnps-card">
        <div class="nnps-card-title"><span>📦 全家桶一键合体安全大备份（ning-suite-bundle-v2）</span></div>
        <div class="nnps-muted" style="font-size:12px;line-height:1.5;">
          一次性打包 <b>世界书管理 + 预设助手 + 人设工坊 + 聊天管家</b> 全部配置、常用语、气泡/线团会话、外观、禁词、飞船与场景卡。<b>100% 强制清空全部 API Key</b>，导入时自动保留本地已有 Key 并实时同步全套插件！
        </div>
        <div class="nnps-row" style="gap:6px;">
          <button type="button" class="nnps-btn primary sm" id="nnps-suite-bundle-export">📦 导出全家桶合体安全备份</button>
          <input type="file" id="nnps-suite-bundle-file" accept=".json,application/json" style="display:none;" />
          <button type="button" class="nnps-btn sm" id="nnps-suite-bundle-import">📤 导入合体备份</button>
        </div>
      </div>
    `;
  }

  // ==================== 子弹窗：写回 {{user}} / 写入世界书 / 导出 V3 卡 ====================


  function openWriteCharCardDialog(customText) {
    const text = (typeof customText === 'string' && customText.trim() ? customText : (uiState.outputText || '')).trim();
    if (!text) return showToast('当前没有可写入的设定内容', 'error');
    const ch = getCurrentCharacterInfo();
    if (!ch) return showToast('当前酒馆未打开任何角色卡，可先导出 PNG / JSON', 'error');
    const isBl = isCharBlacklisted(ch.name);
    const hasFirstMes = Boolean((uiState.cardMeta.firstMes || '').trim());
    const hasAlt = Array.isArray(uiState.cardMeta.alternateGreetings) && uiState.cardMeta.alternateGreetings.length > 0;
    const hasMeta = Boolean((uiState.cardMeta.creatorNotes || '').trim() || (uiState.cardMeta.tags || '').trim());

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(540px,94vw);">
        <div class="nnps-row" style="justify-content:space-between;">
          <b style="font-size:14.5px;">🎭 写回当前酒馆角色卡</b>
          <button class="nnps-btn sm" id="nnps-wc-close">✕</button>
        </div>
        ${isBl ? `
          <div style="padding:8px 10px;border-radius:10px;border:1px solid var(--nnps-danger);background:rgba(244,67,54,0.12);font-size:12px;color:var(--nnps-danger);">
            ⚠️ 注意：当前打开的是黑名单角色「<b>${escHtml(ch.name)}</b>」，请确认不要误覆写默认助手卡！
          </div>
        ` : ''}
        <div class="nnps-muted" style="font-size:12px;">
          目标角色：<b>${escHtml(ch.name)}</b> · 原主设定约 ${estimateTokens(ch.description)} tok → 新内容约 ${estimateTokens(text)} tok
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;padding:10px;border-radius:12px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);">
          <label class="nnps-row" style="cursor:pointer;">
            <input type="checkbox" id="nnps-wc-desc" checked />
            <span>📝 覆盖角色主设定（Description）</span>
          </label>
          <label class="nnps-row" style="cursor:pointer;${hasFirstMes ? '' : 'opacity:0.55;'}">
            <input type="checkbox" id="nnps-wc-first" ${hasFirstMes ? '' : 'disabled'} />
            <span>💬 同步覆盖首条开场白（${hasFirstMes ? `已准备约 ${estimateTokens(uiState.cardMeta.firstMes)} tok` : '未生成开场白'}）</span>
          </label>
          <label class="nnps-row" style="cursor:pointer;${hasAlt ? '' : 'opacity:0.55;'}">
            <input type="checkbox" id="nnps-wc-alt" ${hasAlt ? '' : 'disabled'} />
            <span>📚 同步覆盖备选开场白（${hasAlt ? `共 ${uiState.cardMeta.alternateGreetings.length} 条` : '未生成备选开场白'}）</span>
          </label>
          <label class="nnps-row" style="cursor:pointer;${hasMeta ? '' : 'opacity:0.55;'}">
            <input type="checkbox" id="nnps-wc-meta" ${hasMeta ? '' : 'disabled'} />
            <span>🏷️ 同步更新作者备注与标签</span>
          </label>
        </div>
        <div class="nnps-row" style="justify-content:flex-end;">
          <button class="nnps-btn sm" id="nnps-wc-cancel">取消</button>
          <button class="nnps-btn primary" id="nnps-wc-confirm">✅ 确认写回「${escHtml(ch.name)}」</button>
        </div>
      </div>
    `;
    const host = overlayEl || DOC.body;
    host.appendChild(mask);
    const close = () => mask.remove();
    mask.onclick = (e) => { if (e.target === mask) close(); };
    mask.querySelector('#nnps-wc-close').onclick = close;
    mask.querySelector('#nnps-wc-cancel').onclick = close;
    const confirmBtn = mask.querySelector('#nnps-wc-confirm');
    let wcBusy = false;
    confirmBtn.onclick = async () => {
      if (wcBusy) return;
      const writeDesc = mask.querySelector('#nnps-wc-desc').checked;
      const writeFirstMes = mask.querySelector('#nnps-wc-first').checked;
      const writeAltGreetings = mask.querySelector('#nnps-wc-alt').checked;
      const writeMeta = mask.querySelector('#nnps-wc-meta').checked;
      if (!writeDesc && !writeFirstMes && !writeAltGreetings && !writeMeta) {
        return showToast('请至少勾选一项要写入的内容', 'error');
      }
      const origLabel = confirmBtn.textContent;
      wcBusy = true;
      confirmBtn.disabled = true;
      confirmBtn.textContent = '⏳ 写回并校验中...';
      try {
        const tagsArr = (uiState.cardMeta.tags || '').split(/[,，]/).map(s => s.trim()).filter(Boolean);
        const r = await writeToCurrentCharacterCard({
          writeDesc,
          description: text,
          writeFirstMes,
          firstMes: uiState.cardMeta.firstMes || '',
          writeAltGreetings,
          alternateGreetings: uiState.cardMeta.alternateGreetings || [],
          writeMeta,
          creatorNotes: uiState.cardMeta.creatorNotes || '',
          tags: tagsArr
        });
        close();
        showToast(`已写回角色「${r.name}」并即时生效（无需刷新）`, 'success');
        renderModal();
      } catch (err) {
        wcBusy = false;
        confirmBtn.disabled = false;
        confirmBtn.textContent = origLabel;
        showToast(`写回失败：${err.message || err}`, 'error');
      }
    };
  }

  function openHistoryBigDiffModal(hA, hB) {
    if (!hA || !hB) return;
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(760px,96vw);">
        <div class="nnps-row" style="justify-content:space-between;">
          <b style="font-size:14.5px;">⚖️ 历史版本大窗对比</b>
          <button class="nnps-btn sm" id="nnps-hbd-close">✕</button>
        </div>
        <div class="nnps-muted" style="font-size:12px;">
          旧版 A：<b>${escHtml(hA.title)}</b>（${formatTime(hA.createdAt)}，约 ${estimateTokens(hA.content)} tok）
          → 新版 B：<b>${escHtml(hB.title)}</b>（${formatTime(hB.createdAt)}，约 ${estimateTokens(hB.content)} tok）
        </div>
        <div class="nnps-diff-box" style="max-height:66dvh;overflow:auto;">${renderLineDiffHtml(hA.content || '', hB.content || '')}</div>
      </div>
    `;
    const host = overlayEl || DOC.body;
    host.appendChild(mask);
    mask.onclick = (e) => { if (e.target === mask) mask.remove(); };
    mask.querySelector('#nnps-hbd-close').onclick = () => mask.remove();
  }

  function openWriteUserPersonaDialog(customText, suggestedTitle) {
    const textToWrite = (typeof customText === 'string' && customText.trim() ? customText : (uiState.outputText || '')).trim();
    if (!textToWrite) return showToast('当前还没有可写回的人设内容', 'error');
    const personas = getUserPersonas();

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    const defP = personas.find(p => p.isDefault) || personas[0];
    let wuMode = personas.length ? 'overwrite' : 'create';
    let newName = (typeof suggestedTitle === 'string' && suggestedTitle.trim()) ? suggestedTitle.trim().slice(0, 32) : '';
    let newTitle = '';
    let selectedAvatarFile = null;
    let selectedAvatarUrl = '';
    let wuBusy = false;

    const renderWu = () => {
      const prevMaskTop = mask.scrollTop || 0;
      const prevDlgTop = mask.querySelector('.nnps-subdialog')?.scrollTop || 0;
      mask.innerHTML = `
        <div class="nnps-subdialog">
          <div class="nnps-card-title">
            <span>✍️ 写入酒馆 {{user}} 人设</span>
            <button class="nnps-btn sm" id="nnps-wu-close">✕</button>
          </div>
          <div class="nnps-row">
            ${personas.length ? `<button class="nnps-pill ${wuMode === 'overwrite' ? 'active' : ''}" data-wumode="overwrite">🔄 覆盖已有 {{user}}</button>` : ''}
            <button class="nnps-pill ${wuMode === 'create' ? 'active' : ''}" data-wumode="create">➕ 直接新建 {{user}}</button>
          </div>
          ${wuMode === 'overwrite' ? `
            <div class="nnps-muted">覆盖前会自动把原人设备份一份存进「历史缓存」，随时可找回，不怕手滑。</div>
            <div>
              <label class="nnps-label">选择要覆盖的目标 {{user}} 人设（显示 ST 备注）</label>
              <select class="nnps-select" id="nnps-wu-sel">
                ${personas.map(p => `<option value="${escHtml(p.key)}" ${defP && p.key === defP.key ? 'selected' : ''}>${escHtml(formatPersonaLabel(p))}${p.isDefault ? '（当前使用）' : ''} · 约 ${p.tokens} tok</option>`).join('')}
              </select>
            </div>
          ` : `
            <div class="nnps-muted">可直接从手机相册导入头像；不选图片则自动使用 SillyTavern 自带的默认头像（不再生成粉色头像）。</div>
            <div class="nnps-grid-2">
              <div>
                <label class="nnps-label">新人设名称（必填）</label>
                <input class="nnps-input" id="nnps-wu-newname" placeholder="填写 {{user}} 名字" value="${escHtml(newName)}" />
              </div>
              <div>
                <label class="nnps-label">ST 备注 / Title（选填，区分同名）</label>
                <input class="nnps-input" id="nnps-wu-newtitle" placeholder="例如：校园纯爱版 / 现代版" value="${escHtml(newTitle)}" />
              </div>
            </div>
            <div>
              <label class="nnps-label">🖼️ 从相册导入头像（选填，留空用酒馆默认头像）</label>
              <div class="nnps-row" style="align-items:center;gap:8px;">
                <input type="file" id="nnps-wu-newavatar" accept="image/*" style="display:none;" />
                <button type="button" class="nnps-btn sm" id="nnps-wu-pick-avatar">🖼️ 从相册选择图片</button>
                ${selectedAvatarFile ? `
                  <img id="nnps-wu-avatar-prev" src="${selectedAvatarUrl}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;border:1px solid var(--nnps-border);flex-shrink:0;" />
                  <span class="nnps-muted" style="font-size:11px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(selectedAvatarFile.name)}</span>
                  <button type="button" class="nnps-btn sm danger" id="nnps-wu-clear-avatar">清除</button>
                ` : `<span class="nnps-muted" style="font-size:11px;">未选择（将使用酒馆默认头像）</span>`}
              </div>
            </div>
          `}
          <div class="nnps-row" style="justify-content:flex-end;">
            <button class="nnps-btn sm" id="nnps-wu-cancel">取消</button>
            <button class="nnps-btn sm primary" id="nnps-wu-ok">${wuMode === 'create' ? '✨ 确认新建' : '确认写回'}</button>
          </div>
        </div>
      `;
      const restoreWuScroll = () => {
        mask.scrollTop = prevMaskTop;
        const dEl = mask.querySelector('.nnps-subdialog');
        if (dEl) dEl.scrollTop = prevDlgTop;
      };
      restoreWuScroll();
      WIN.requestAnimationFrame?.(restoreWuScroll);
      mask.querySelector('#nnps-wu-close').onclick = () => mask.remove();
      mask.querySelector('#nnps-wu-cancel').onclick = () => mask.remove();
      mask.querySelectorAll('[data-wumode]').forEach(btn => {
        btn.onclick = () => { wuMode = btn.getAttribute('data-wumode'); renderWu(); };
      });
      const nIn = mask.querySelector('#nnps-wu-newname');
      if (nIn) nIn.oninput = () => { newName = nIn.value; };
      const tIn = mask.querySelector('#nnps-wu-newtitle');
      if (tIn) tIn.oninput = () => { newTitle = tIn.value; };
      const avIn = mask.querySelector('#nnps-wu-newavatar');
      const pickAvBtn = mask.querySelector('#nnps-wu-pick-avatar');
      const clearAvBtn = mask.querySelector('#nnps-wu-clear-avatar');
      if (pickAvBtn && avIn) pickAvBtn.onclick = () => { avIn.value = ''; avIn.click(); };
      if (clearAvBtn) clearAvBtn.onclick = () => {
        selectedAvatarFile = null;
        selectedAvatarUrl = '';
        renderWu();
      };
      if (avIn) avIn.onchange = () => {
        const f = avIn.files && avIn.files[0];
        if (f) {
          selectedAvatarFile = f;
          selectedAvatarUrl = WIN.URL.createObjectURL(f);
          renderWu();
        }
      };
      mask.querySelector('#nnps-wu-ok').onclick = async () => {
        if (wuBusy) return;
        const okBtn = mask.querySelector('#nnps-wu-ok');
        wuBusy = true;
        okBtn.disabled = true;
        okBtn.textContent = wuMode === 'create' ? '创建中...' : '写回中...';
        try {
          if (wuMode === 'create') {
            const avatarFile = selectedAvatarFile || null;
            const created = await createNewUserPersona({ name: newName, title: newTitle, description: textToWrite, avatarFile });
            showToast(created.instant ? `已即时写入并生效：「${created.title ? created.name + ' [' + created.title + ']' : created.name}」` : `已新建「${created.title ? created.name + ' [' + created.title + ']' : created.name}」（若原生人设栏未自动显示，稍后刷新即可同步）`, 'success');
          } else {
            const key = mask.querySelector('#nnps-wu-sel').value;
            const pName = writeBackUserPersona(key, textToWrite);
            showToast(`已写回「${pName}」，原内容已自动备份至历史`, 'success');
          }
          mask.remove();
          renderModal();
        } catch (err) {
          wuBusy = false;
          okBtn.disabled = false;
          okBtn.textContent = wuMode === 'create' ? '✨ 确认新建' : '确认写回';
          showToast(err.message || '写入失败', 'error');
        }
      };
    };
    overlayEl.appendChild(mask);
    renderWu();
  }

  async function openWriteWorldbookDialog(customItems) {
    const isBulk = Array.isArray(customItems) && customItems.length > 1;
    const singleOverride = Array.isArray(customItems) && customItems.length === 1 ? customItems[0] : null;
    if (!customItems && !uiState.outputText.trim()) return showToast('当前还没有可写入的设定内容', 'error');
    if (!uiState.wbLoaded) { uiState.wbList = await listWorldbooksPrioritized(); uiState.wbLoaded = true; }
    if (!uiState.wbList.length) return showToast('未读取到世界书列表（需启用酒馆助手）', 'error');

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    let boundPrimaryBook = '';
    try {
      const boundInfo = await getCurrentCharBoundWorldbooks();
      if (boundInfo && boundInfo.all && boundInfo.all.length) boundPrimaryBook = boundInfo.primary || boundInfo.all[0];
    } catch (_) {}
    const defaultBook = (boundPrimaryBook && uiState.wbList.some(b => b.name === boundPrimaryBook) ? boundPrimaryBook : '')
      || uiState.selectedWbEntries[0]?.book
      || uiState.wbList[0]?.name;
    const selectedBooks = new Set(defaultBook ? [defaultBook] : []);
    let dlgSearch = '';
    let dlgFolder = 'all';
    let writeMode = 'create';
    let targetUid = uiState.selectedWbEntries[0]?.uid ?? '';
    let firstBookEntries = [];

    const loadFirstEntries = async () => {
      const first = [...selectedBooks][0];
      firstBookEntries = first ? await fetchWorldbookEntries(first) : [];
    };
    await loadFirstEntries();

    const sMeta = singleOverride || uiState.singleWbMeta || {};
    let dlgTitle = sMeta.title
      || (uiState.generatedPack[uiState.activePackIdx]?.title) || uiState.selectedWbEntries[0]?.name || '新建设定条目';
    let dlgLight = sMeta.light || (store.prefs.wbLightPref === 'green' ? 'green' : 'blue');
    let dlgKeys = sMeta.keys || '';
    const defaultPosNorm = normalizeWbPosition(sMeta.position, sMeta.role, uiState.targetType === 'user');
    let dlgPosUi = wbPosToUiVal(defaultPosNorm.position, defaultPosNorm.role);
    let dlgDepth = Number.isFinite(Number(sMeta.depth)) ? Number(sMeta.depth) : (defaultPosNorm.role === 'user' ? 2 : 4);
    let dlgOrder = Number.isFinite(Number(sMeta.order)) ? Number(sMeta.order) : 100;
    let dlgNnwbFolder = '';
    let isAutoMeta = false;
    const singleContent = singleOverride ? singleOverride.content : uiState.outputText;

    const renderDlg = () => {
      const prevMaskTop = mask.scrollTop || 0;
      const prevDlgTop = mask.querySelector('.nnps-subdialog')?.scrollTop || 0;
      const prevListTop = mask.querySelector('#nnps-dlg-wb-list')?.scrollTop || 0;
      mask.innerHTML = `
        <div class="nnps-subdialog">
          <div class="nnps-card-title">
            <span>📚 ${isBulk ? `批量写入 ${customItems.length} 个条目到多本世界书` : '写入世界书（支持同时写入多本）'}</span>
            <button class="nnps-btn sm" id="nnps-dlg-close">✕</button>
          </div>
          <div>
            <label class="nnps-label">勾选目标世界书（可多选，支持搜索与文件夹筛选）</label>
            ${uiState.hasNingWb && (uiState.wbFolders.length > 0 || uiState.wbList.some(b => b.isFav)) ? `
              <div class="nnps-folder-bar" style="margin-bottom:6px;">
                <button class="nnps-pill ${dlgFolder === 'all' ? 'active' : ''}" data-dlgfolder="all">📂 全部</button>
                <button class="nnps-pill ${dlgFolder === 'fav' ? 'active' : ''}" data-dlgfolder="fav">★ 收藏</button>
                ${uiState.wbFolders.map(f => `<button class="nnps-pill ${dlgFolder === f.id ? 'active' : ''}" data-dlgfolder="${escHtml(f.id)}">📁 ${escHtml(f.name)}</button>`).join('')}
                <button class="nnps-pill ${dlgFolder === 'uncategorized' ? 'active' : ''}" data-dlgfolder="uncategorized">未分类</button>
              </div>
            ` : ''}
            <input class="nnps-input" id="nnps-dlg-wb-search" style="margin-bottom:6px;padding:6px 9px;font-size:12px;" placeholder="🔍 搜索目标世界书..." value="${escHtml(dlgSearch)}" />
            <div class="nnps-wb-list" id="nnps-dlg-wb-list" style="max-height:150px;">
              ${filterWorldbooksByState(uiState.wbList, dlgSearch, dlgFolder).map(b => `
                <label class="nnps-wb-item ${selectedBooks.has(b.name) ? 'active' : ''}">
                  <span style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;overflow:hidden;">
                    <input type="checkbox" style="flex-shrink:0;" data-dlgbook="${escHtml(b.name)}" ${selectedBooks.has(b.name) ? 'checked' : ''} />
                    <span class="nnps-wb-item-title">${escHtml(b.name)}</span>
                  </span>
                  <span class="nnps-wb-item-right">${b.badges.slice(0, 1).map(bg => `<span class="nnps-badge accent">${escHtml(bg)}</span>`).join('')}</span>
                </label>
              `).join('')}
            </div>
          </div>
          ${isBulk ? `
            <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
              <div class="nnps-muted" style="flex:1;">即将把已勾选的 <b>${customItems.length}</b> 个条目一次性新建到所选的 <b>${selectedBooks.size}</b> 本世界书中。</div>
              <button type="button" class="nnps-btn sm" id="nnps-dlg-ai-meta" ${isAutoMeta ? 'disabled' : ''}>${isAutoMeta ? '⏳ 正在补全...' : '✨ AI一键补全全部元数据'}</button>
            </div>
            <div style="max-height:130px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:6px;border:1px solid var(--nnps-border);border-radius:8px;background:var(--nnps-surface);">
              ${customItems.map((it, i) => `
                <div style="font-size:11px;line-height:1.45;display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
                  <span class="nnps-badge">${it.light === 'green' ? '🟢绿灯' : '🔵蓝灯'}</span>
                  <b>${escHtml(it.title || `条目${i + 1}`)}</b>
                  <span class="nnps-muted" style="font-size:10.5px;">词：${escHtml(it.keys || '（空）')}</span>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
              <div class="nnps-row" style="gap:5px;flex-wrap:wrap;">
                <button class="nnps-pill ${writeMode === 'create' ? 'active' : ''}" data-dlgmode="create">➕ 新建</button>
                <button class="nnps-pill ${writeMode === 'append' ? 'active' : ''}" data-dlgmode="append">📎 追加到既有条目</button>
                <button class="nnps-pill ${writeMode === 'update' ? 'active' : ''}" data-dlgmode="update">🔄 覆盖更新</button>
              </div>
              <button type="button" class="nnps-btn sm" id="nnps-dlg-ai-meta" ${isAutoMeta ? 'disabled' : ''} title="根据当前正文让AI一键补全标题、蓝绿灯和触发词">${isAutoMeta ? '⏳ 正在补全...' : '✨ AI一键补全'}</button>
            </div>
            ${(writeMode === 'update' || writeMode === 'append') ? `
              <div>
                <label class="nnps-label">${writeMode === 'append' ? '选择要追加内容的既有记忆/设定条目（仅首本）' : '选择要覆盖的条目（仅首本）'}</label>
                <select class="nnps-select" id="nnps-dlg-uid">
                  ${firstBookEntries.map(e => `<option value="${escHtml(e.uid)}" ${String(targetUid) === String(e.uid) ? 'selected' : ''}>${escHtml(e.name || `条目#${e.uid}`)}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <div class="nnps-grid-2">
              <div><label class="nnps-label">条目标题</label><input class="nnps-input" id="nnps-dlg-title" value="${escHtml(dlgTitle)}" /></div>
              <div>
                <label class="nnps-label">触发方式</label>
                <select class="nnps-select" id="nnps-dlg-light">
                  <option value="blue" ${dlgLight !== 'green' ? 'selected' : ''}>🔵 蓝灯（常驻生效）</option>
                  <option value="green" ${dlgLight === 'green' ? 'selected' : ''}>🟢 绿灯（关键词触发）</option>
                </select>
              </div>
            </div>
            <div><label class="nnps-label">触发关键词（逗号分隔，蓝灯也会保留方便随时切绿灯）</label><input class="nnps-input" id="nnps-dlg-keys" value="${escHtml(dlgKeys)}" placeholder="例如：角色名, 昵称" /></div>
            <div class="nnps-grid-2">
              <div>
                <label class="nnps-label">插入位置与角色侧</label>
                <select class="nnps-select" id="nnps-dlg-pos">
                  <option value="before_char" ${dlgPosUi === 'before_char' ? 'selected' : ''}>角色定义前</option>
                  <option value="after_char" ${dlgPosUi === 'after_char' ? 'selected' : ''}>角色定义后</option>
                  <option value="at_depth:user" ${dlgPosUi === 'at_depth:user' ? 'selected' : ''}>👤 @D 用户侧 (user)</option>
                  <option value="at_depth:system" ${dlgPosUi === 'at_depth:system' ? 'selected' : ''}>⚙️ @D 系统 (system)</option>
                  <option value="at_depth:assistant" ${dlgPosUi === 'at_depth:assistant' ? 'selected' : ''}>🤖 @D AI侧 (assistant)</option>
                </select>
              </div>
              <div class="nnps-row" style="gap:6px;align-items:flex-end;">
                <div style="flex:1;min-width:0;">
                  <label class="nnps-label">深度 @D</label>
                  <input class="nnps-input" type="number" min="0" max="99" id="nnps-dlg-depth" value="${escHtml(String(dlgDepth))}" />
                </div>
                <div style="flex:1;min-width:0;">
                  <label class="nnps-label">顺序 Order</label>
                  <input class="nnps-input" type="number" min="0" max="9999" id="nnps-dlg-order" value="${escHtml(String(dlgOrder))}" />
                </div>
              </div>
            </div>
          `}
          ${WIN.__NNWB_BRIDGE__ ? `
            <div style="border-top:1px dashed var(--nnps-border);padding-top:8px;display:flex;flex-direction:column;gap:6px;">
              <label class="nnps-label" style="margin:0;">🔗 联动世界书管理：写入后自动归入新文件夹（选填）</label>
              <input class="nnps-input" id="nnps-dlg-nnwb-folder" value="${escHtml(dlgNnwbFolder)}" placeholder="留空不建文件夹，例如：工坊新设定 / NPC人设..." />
            </div>
          ` : ''}
          <div class="nnps-row" style="justify-content:space-between;align-items:center;">
            ${WIN.__NNWB_BRIDGE__ ? `<button class="nnps-btn sm" id="nnps-dlg-open-nnwb">📖 去世界书管理</button>` : '<span></span>'}
            <div class="nnps-row" style="gap:6px;">
              <button class="nnps-btn sm" id="nnps-dlg-cancel">取消</button>
              <button class="nnps-btn sm primary" id="nnps-dlg-ok">确认写入 (${selectedBooks.size} 本)</button>
            </div>
          </div>
        </div>
      `;
      const restoreWbDlgScroll = () => {
        mask.scrollTop = prevMaskTop;
        const dEl = mask.querySelector('.nnps-subdialog');
        if (dEl) dEl.scrollTop = prevDlgTop;
        const lEl = mask.querySelector('#nnps-dlg-wb-list');
        if (lEl) lEl.scrollTop = prevListTop;
      };
      restoreWbDlgScroll();
      WIN.requestAnimationFrame?.(restoreWbDlgScroll);
      mask.querySelector('#nnps-dlg-close').onclick = () => mask.remove();
      mask.querySelector('#nnps-dlg-cancel').onclick = () => mask.remove();
      mask.querySelectorAll('[data-dlgfolder]').forEach(btn => {
        btn.onclick = () => { dlgFolder = btn.getAttribute('data-dlgfolder'); renderDlg(); };
      });
      const dlgTitleIn = mask.querySelector('#nnps-dlg-title');
      if (dlgTitleIn) dlgTitleIn.oninput = () => { dlgTitle = dlgTitleIn.value; };
      const dlgLightSel = mask.querySelector('#nnps-dlg-light');
      if (dlgLightSel) dlgLightSel.onchange = () => { dlgLight = dlgLightSel.value; };
      const dlgKeysIn = mask.querySelector('#nnps-dlg-keys');
      if (dlgKeysIn) dlgKeysIn.oninput = () => { dlgKeys = dlgKeysIn.value; };
      const dlgPosSel = mask.querySelector('#nnps-dlg-pos');
      if (dlgPosSel) dlgPosSel.onchange = () => { dlgPosUi = dlgPosSel.value; };
      const dlgDepthIn = mask.querySelector('#nnps-dlg-depth');
      if (dlgDepthIn) dlgDepthIn.oninput = () => { dlgDepth = dlgDepthIn.value; };
      const dlgOrderIn = mask.querySelector('#nnps-dlg-order');
      if (dlgOrderIn) dlgOrderIn.oninput = () => { dlgOrder = dlgOrderIn.value; };
      const dlgFolderIn = mask.querySelector('#nnps-dlg-nnwb-folder');
      if (dlgFolderIn) dlgFolderIn.oninput = () => { dlgNnwbFolder = dlgFolderIn.value; };
      const dlgSearchIn = mask.querySelector('#nnps-dlg-wb-search');
      if (dlgSearchIn) {
        let composing = false;
        const applyDlgSearch = () => {
          dlgSearch = dlgSearchIn.value;
          const pos = dlgSearchIn.selectionStart;
          renderDlg();
          const nextIn = mask.querySelector('#nnps-dlg-wb-search');
          if (nextIn) { nextIn.focus(); try { nextIn.setSelectionRange(pos, pos); } catch (_) {} }
        };
        dlgSearchIn.addEventListener('compositionstart', () => { composing = true; });
        dlgSearchIn.addEventListener('compositionend', () => { composing = false; applyDlgSearch(); });
        dlgSearchIn.oninput = () => { if (!composing) applyDlgSearch(); };
      }
      mask.querySelectorAll('[data-dlgbook]').forEach(chk => {
        chk.onchange = async () => {
          const bn = chk.getAttribute('data-dlgbook');
          if (chk.checked) selectedBooks.add(bn); else selectedBooks.delete(bn);
          await loadFirstEntries();
          renderDlg();
        };
      });
      mask.querySelectorAll('[data-dlgmode]').forEach(btn => {
        btn.onclick = () => { writeMode = btn.getAttribute('data-dlgmode'); renderDlg(); };
      });
      const aiMetaBtn = mask.querySelector('#nnps-dlg-ai-meta');
      if (aiMetaBtn) {
        aiMetaBtn.onclick = async () => {
          if (uiState.isGenerating) return showToast('正在生成中，请稍候', 'warning');
          if (isAutoMeta) return;
          const defaultUserSide = uiState.targetType === 'user';
          const wbLightPref = store.prefs.wbLightPref || 'auto';
          const lightHint = wbLightPref === 'blue' ? '一律填 blue' : (wbLightPref === 'green' ? '一律填 green' : '核心常驻设定填 blue，按关键词触发填 green');
          isAutoMeta = true;
          renderDlg();
          try {
            if (isBulk) {
              const summaryList = customItems.map((it, idx) => `[条目${idx + 1}] 原标题：${it.title || '未命名'}\n${String(it.content || '').slice(0, 600)}`).join('\n\n');
              const res = await callAI({
                systemPrompt: `你是酒馆世界书元数据助手。请为每个条目补全最贴切的标题、蓝绿灯和精准触发词，不要改写正文。\n每个条目严格按以下块输出（数量与顺序必须和输入一一对应）：\n===ENTRY_START===\nTITLE: <简短有活人感的标题>\nLIGHT: <blue 或 green；${lightHint}>\nKEYS: <3~8个精准触发词，英文逗号分隔；绿灯严禁填 {{user}}/{{char}}/主角本名或“你/我/他/她”泛词>\nPOSITION: <before_char / after_char / at_depth；{{user}}相关填 at_depth>\nROLE: <system / user / assistant；{{user}}相关填 user>\nDEPTH: <整数，如 2 或 4>\nORDER: <整数，如 100>\nCONTENT:\nOK\n===ENTRY_END===`,
                userPrompt: `共 ${customItems.length} 个世界书条目，请逐条生成元数据：\n\n${summaryList}`
              });
              const parsedList = parseBatchEntries(res || '', defaultUserSide);
              if (!parsedList.length) throw new Error('未能解析出批量元数据，请重试');
              for (let i = 0; i < customItems.length; i++) {
                const p = parsedList[i];
                if (!p) continue;
                customItems[i].title = p.title || customItems[i].title;
                customItems[i].light = p.light || customItems[i].light;
                customItems[i].keys = p.keys || customItems[i].keys;
                customItems[i].position = p.position || customItems[i].position;
                customItems[i].role = p.role || customItems[i].role;
                customItems[i].depth = p.depth;
                customItems[i].order = p.order;
              }
              showToast(`已为 ${Math.min(customItems.length, parsedList.length)} 个条目一键补全标题、蓝绿灯与触发词！`, 'success');
            } else {
              const bodyText = String(singleContent || '').trim();
              if (!bodyText) throw new Error('当前没有可供分析的正文内容');
              const res = await callAI({
                systemPrompt: `你是酒馆世界书元数据助手。只输出元数据头，不要复述正文，不要多余解释。\n严格按以下格式输出：\n===WB_META===\nTITLE: <简短有活人感的条目标题>\nLIGHT: <blue 或 green；${lightHint}>\nKEYS: <3~8个精准触发词，英文逗号分隔；绿灯严禁填 {{user}}/{{char}}/主角本名或“你/我/他/她”泛词>\nPOSITION: <before_char / after_char / at_depth；{{user}}相关填 at_depth>\nROLE: <system / user / assistant；{{user}}相关填 user>\nDEPTH: <整数，如 2 或 4>\nORDER: <整数，如 100>\n===WB_CONTENT===`,
                userPrompt: `请根据下面这段世界书条目正文，补全标题、蓝绿灯、触发词和插入位置：\n\n${bodyText.slice(0, 2600)}`
              });
              const rawRes = String(res || '').trim();
              const parsedSingle = parseSingleWbMeta(rawRes, defaultUserSide);
              const meta = parsedSingle.meta || parseMetaFieldsFromHeader(rawRes, dlgTitle || '新建设定条目', 0, defaultUserSide);
              const looseCheck = (!meta.keys && !parsedSingle.meta) ? parseLooseWbMeta(rawRes, dlgTitle, 0, defaultUserSide).meta : null;
              const finalMeta = (looseCheck && looseCheck.keys) ? looseCheck : meta;
              dlgTitle = finalMeta.title || dlgTitle;
              dlgLight = finalMeta.light || dlgLight;
              dlgKeys = finalMeta.keys || dlgKeys;
              dlgPosUi = wbPosToUiVal(finalMeta.position, finalMeta.role);
              dlgDepth = finalMeta.depth;
              dlgOrder = finalMeta.order;
              uiState.singleWbMeta = { ...(uiState.singleWbMeta || {}), ...finalMeta };
              showToast('已一键补全标题、蓝绿灯与触发词！', 'success');
            }
          } catch (err) {
            if (!err || err.name !== 'AbortError') showToast('一键补全失败：' + (err?.message || err), 'error');
          } finally {
            isAutoMeta = false;
            renderDlg();
          }
        };
      }
      const openNnwbBtn = mask.querySelector('#nnps-dlg-open-nnwb');
      if (openNnwbBtn) openNnwbBtn.onclick = () => {
        const firstBook = [...selectedBooks][0] || '';
        mask.remove();
        closeModal(false);
        WIN.__NNWB_BRIDGE__?.openBook?.(firstBook, 'entries');
      };
      const uidSel = mask.querySelector('#nnps-dlg-uid');
      if (uidSel) uidSel.onchange = () => { targetUid = uidSel.value; };
      mask.querySelector('#nnps-dlg-ok').onclick = async () => {
        if (!selectedBooks.size) return showToast('请至少勾选一本世界书', 'error');
        const books = [...selectedBooks];
        try {
          if (isBulk) {
            const payload = customItems.map(it => ({
              mode: 'create',
              title: it.title || '新建设定条目',
              light: it.light || 'blue',
              keys: it.keys || '',
              position: it.position || 'before_character_definition',
              role: it.role || 'system',
              depth: Number.isFinite(Number(it.depth)) ? Number(it.depth) : 4,
              order: Number.isFinite(Number(it.order)) ? Number(it.order) : 100,
              content: it.content || ''
            }));
            const folderName = (mask.querySelector('#nnps-dlg-nnwb-folder')?.value || '').trim();
            for (const bn of books) {
              const uids = await writeEntriesToWorldbook(bn, payload);
              if (folderName && uids.length && typeof WIN.__NNWB_BRIDGE__?.createFolderWithEntries === 'function') {
                WIN.__NNWB_BRIDGE__.createFolderWithEntries(bn, folderName, uids, false);
              }
            }
            WIN.__NNWB_BRIDGE__?.refresh?.();
            showToast(`已将 ${payload.length} 个条目批量写入 ${books.length} 本世界书${folderName ? `并归入「${folderName}」` : ''}！`, 'success');
          } else {
            const folderName = (mask.querySelector('#nnps-dlg-nnwb-folder')?.value || '').trim();
            const title = mask.querySelector('#nnps-dlg-title').value.trim() || '新建设定条目';
            const light = mask.querySelector('#nnps-dlg-light').value;
            const keys = mask.querySelector('#nnps-dlg-keys').value;
            const posParsed = uiValToWbPos(mask.querySelector('#nnps-dlg-pos').value);
            const depth = Number(mask.querySelector('#nnps-dlg-depth').value);
            const order = Number(mask.querySelector('#nnps-dlg-order').value);
            for (let i = 0; i < books.length; i++) {
              const isEditFirst = (writeMode === 'update' || writeMode === 'append') && i === 0;
              const pickedUid = isEditFirst ? (uidSel ? uidSel.value : targetUid) : '';
              let finalContent = singleContent;
              if (writeMode === 'append' && i === 0 && pickedUid !== '') {
                const oldEntry = firstBookEntries.find(e => String(e.uid) === String(pickedUid));
                const oldTxt = (oldEntry && oldEntry.content ? String(oldEntry.content).trim() : '');
                finalContent = oldTxt ? `${oldTxt}\n\n---\n${singleContent}` : singleContent;
              }
              const isAppendFirst = writeMode === 'append' && i === 0;
              const uids = await writeEntriesToWorldbook(books[i], [{
                mode: isEditFirst ? 'update' : 'create',
                targetUid: pickedUid,
                preserveStrategy: isAppendFirst,
                keepOriginalTitle: isAppendFirst,
                mergeKeys: isAppendFirst,
                title, light, keys,
                position: posParsed.position,
                role: posParsed.role,
                depth: Number.isFinite(depth) ? depth : 4,
                order: Number.isFinite(order) ? order : 100,
                content: finalContent
              }]);
              if (folderName && uids.length && typeof WIN.__NNWB_BRIDGE__?.createFolderWithEntries === 'function') {
                WIN.__NNWB_BRIDGE__.createFolderWithEntries(books[i], folderName, uids, false);
              }
            }
            WIN.__NNWB_BRIDGE__?.refresh?.();
            showToast(`已成功写入 ${books.length} 本世界书${folderName ? `并归入「${folderName}」` : ''}`, 'success');
          }
          mask.remove();
        } catch (err) {
          showToast(err.message || '写入失败', 'error');
        }
      };
    };
    overlayEl.appendChild(mask);
    renderDlg();
  }

  async function openSelectiveTxtExportDialog() {
    const studioHasContent = Boolean(
      uiState.outputText.trim() || uiState.generatedPack.length || uiState.batchEntries.length ||
      uiState.cardMeta.firstMes.trim() || (uiState.cardMeta.alternateGreetings || []).length
    );
    const curChar = getCurrentCharacterInfo();

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';

    // 构建两个可选数据源：工坊当前成品 vs 酒馆当前角色卡
    const buildStudioData = () => {
      const mainDesc = uiState.generatedPack.length
        ? uiState.generatedPack[0].content
        : (uiState.batchEntries.length ? uiState.batchEntries[0].content : uiState.outputText);
      let extraMods = [];
      if (uiState.generatedPack.length > 1) extraMods = uiState.generatedPack.slice(1);
      else if (uiState.batchEntries.length > 1) extraMods = uiState.batchEntries.slice(1);
      const greetings = [];
      if (uiState.cardMeta.firstMes && uiState.cardMeta.firstMes.trim()) {
        greetings.push({ id: 'g_main', label: '主开场白 (first_mes)', text: uiState.cardMeta.firstMes.trim(), checked: true, expanded: false });
      }
      (uiState.cardMeta.alternateGreetings || []).forEach((g, i) => {
        if (String(g || '').trim()) {
          greetings.push({ id: 'g_alt_' + i, label: `备选开场白 #${i + 1}`, text: String(g).trim(), checked: true, expanded: false });
        }
      });
      return {
        name: uiState.cardMeta.name || '未命名角色',
        creator: uiState.cardMeta.creator || '',
        version: uiState.cardMeta.version || '1.0',
        tags: uiState.cardMeta.tags || '',
        creatorNotes: uiState.cardMeta.creatorNotes || '',
        description: mainDesc || '',
        greetings,
        studioWbItems: extraMods.map((m, i) => ({
          uid: 'studio_' + i,
          name: m.title || m.name || `条目 ${i + 1}`,
          content: m.content || '',
          light: m.light || (m.constant === false ? 'green' : 'blue'),
          keys: m.keys || '',
          position: m.position || '',
          role: m.role || '',
          depth: m.depth ?? 4,
          enabled: true
        }))
      };
    };

    const buildCharData = () => {
      if (!curChar) return null;
      const descParts = [curChar.description];
      if (curChar.personality) descParts.push(`# 性格\n${curChar.personality}`);
      if (curChar.scenario) descParts.push(`# 场景\n${curChar.scenario}`);
      const greetings = [];
      if (curChar.first_mes && String(curChar.first_mes).trim()) {
        greetings.push({ id: 'g_main', label: '主开场白 (first_mes)', text: String(curChar.first_mes).trim(), checked: true, expanded: false });
      }
      (curChar.alternate_greetings || []).forEach((g, i) => {
        if (String(g || '').trim()) {
          greetings.push({ id: 'g_alt_' + i, label: `备选开场白 #${i + 1}`, text: String(g).trim(), checked: true, expanded: false });
        }
      });
      return {
        name: curChar.name || '当前角色',
        creator: curChar.creator || '',
        version: curChar.character_version || '1.0',
        tags: curChar.tags || '',
        creatorNotes: curChar.creator_notes || '',
        description: descParts.filter(Boolean).join('\n\n'),
        greetings,
        studioWbItems: []
      };
    };

    const st = {
      sourceMode: studioHasContent ? 'studio' : (curChar ? 'st_char' : 'studio'),
      card: null,
      fields: { name: true, creator: false, versionTags: true, creatorNotes: false, description: true },
      greetingsOpen: true,
      wbSource: '__studio__', // '__studio__' | '<bookName>' | '__none__'
      wbBooks: [],
      wbLoading: false,
      wbEntries: [],
      wbSelectedUids: new Set(),
      wbExpandedUids: new Set(),
      wbExpandedFolders: new Set(),
      wbLayout: { hasNingWb: false, folders: [], presets: [] },
      includeWbMeta: false,
      stripPrivateBlocks: true,
      replaceRulesText: '',
      previewOpen: false,
      manualPreviewText: null
    };

    const applySourceMode = async (mode) => {
      st.sourceMode = mode;
      st.card = mode === 'st_char' ? (buildCharData() || buildStudioData()) : buildStudioData();
      st.manualPreviewText = null;
      if (mode === 'studio' && st.card.studioWbItems.length > 0) {
        st.wbSource = '__studio__';
        st.wbEntries = st.card.studioWbItems;
        st.wbSelectedUids = new Set(st.wbEntries.map(e => String(e.uid)));
        st.wbLayout = { hasNingWb: false, folders: [], presets: [] };
      } else if (st.wbBooks.length > 0) {
        const defaultBook = st.wbBooks[0].name;
        await selectWbBook(defaultBook);
      } else {
        st.wbSource = '__none__';
        st.wbEntries = [];
        st.wbSelectedUids = new Set();
        st.wbLayout = { hasNingWb: false, folders: [], presets: [] };
      }
    };

    const selectWbBook = async (val) => {
      st.wbSource = val;
      st.manualPreviewText = null;
      st.wbExpandedUids.clear();
      st.wbExpandedFolders.clear();
      if (val === '__none__') {
        st.wbEntries = [];
        st.wbSelectedUids = new Set();
        st.wbLayout = { hasNingWb: false, folders: [], presets: [] };
        return;
      }
      if (val === '__studio__') {
        st.wbEntries = st.card?.studioWbItems || [];
        st.wbSelectedUids = new Set(st.wbEntries.map(e => String(e.uid)));
        st.wbLayout = { hasNingWb: false, folders: [], presets: [] };
        return;
      }
      st.wbLoading = true;
      renderDlg();
      const rawEntries = await fetchWorldbookEntries(val);
      st.wbEntries = (rawEntries || []).map((e, i) => ({
        uid: String(e.uid ?? i),
        name: e.name || e.comment || `条目 #${i + 1}`,
        content: e.content || '',
        light: (e.strategy?.type === 'constant' || e.constant) ? 'blue' : 'green',
        keys: Array.isArray(e.strategy?.keys) ? e.strategy.keys.join(', ') : (Array.isArray(e.key) ? e.key.join(', ') : ''),
        position: e.position?.type || '',
        role: e.position?.role || '',
        depth: e.position?.depth ?? 4,
        enabled: e.enabled !== false
      }));
      st.wbLayout = readNingWbBookLayout(val);
      // 默认勾选已开启的条目
      st.wbSelectedUids = new Set(st.wbEntries.filter(e => e.enabled).map(e => e.uid));
      st.wbLoading = false;
    };

    const applyDesensitize = (text) => {
      let out = String(text || '');
      if (st.stripPrivateBlocks) {
        out = out
          .replace(/<!--\s*private\s*-->[\s\S]*?<!--\s*\/private\s*-->/gi, '')
          .replace(/\[私密\][\s\S]*?\[\/私密\]/g, '')
          .replace(/<private>[\s\S]*?<\/private>/gi, '');
      }
      const lines = String(st.replaceRulesText || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      for (const ln of lines) {
        const sepIdx = ln.includes('=>') ? ln.indexOf('=>') : ln.indexOf('->');
        if (sepIdx <= 0) continue;
        const from = ln.slice(0, sepIdx).trim();
        const to = ln.slice(sepIdx + 2).trim();
        if (from) out = out.split(from).join(to);
      }
      return out.replace(/\n{3,}/g, '\n\n').trim();
    };

    const compileTxt = () => {
      const c = st.card || buildStudioData();
      const blocks = [];
      const headerLines = [];
      if (st.fields.name && c.name) headerLines.push(`角色名称：${c.name}`);
      if (st.fields.creator && c.creator) headerLines.push(`作者署名：${c.creator}`);
      if (st.fields.versionTags) {
        if (c.version) headerLines.push(`版本：v${c.version}`);
        if (c.tags) headerLines.push(`标签：${c.tags}`);
      }
      if (headerLines.length) blocks.push(`【基础信息】\n${headerLines.join('\n')}`);
      if (st.fields.creatorNotes && c.creatorNotes.trim()) {
        blocks.push(`【作者注释】\n${c.creatorNotes.trim()}`);
      }
      if (st.fields.description && c.description.trim()) {
        blocks.push(`【角色主设定】\n${c.description.trim()}`);
      }

      const selGreetings = (c.greetings || []).filter(g => g.checked);
      if (selGreetings.length) {
        const gText = selGreetings.map(g => `--- ${g.label} ---\n${g.text}`).join('\n\n');
        blocks.push(`【开场白（共 ${selGreetings.length} 条）】\n${gText}`);
      }

      const selEntries = st.wbEntries.filter(e => st.wbSelectedUids.has(e.uid));
      if (selEntries.length) {
        const bookLabel = st.wbSource === '__studio__' ? '工坊生成条目' : st.wbSource;
        const wbText = selEntries.map(e => {
          const metaLine = st.includeWbMeta
            ? `（${e.light === 'green' ? '绿灯' : '蓝灯'}${e.keys ? `｜触发词：${e.keys}` : ''}${e.position ? `｜${wbPosLabel(e.position, e.role, e.depth)}` : ''}）`
            : '';
          return `--- ${e.name}${metaLine} ---\n${e.content.trim()}`;
        }).join('\n\n');
        blocks.push(`【世界书设定 · ${bookLabel}（共 ${selEntries.length} 条）】\n${wbText}`);
      }

      const raw = blocks.join('\n\n==============================\n\n');
      return applyDesensitize(raw);
    };

    const renderEntryRowHtml = (e) => {
      const checked = st.wbSelectedUids.has(e.uid);
      const exp = st.wbExpandedUids.has(e.uid);
      return `
        <div style="border-bottom:1px solid var(--nnps-border);padding:5px 6px;">
          <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
            <label class="nnps-row" style="cursor:pointer;flex:1;min-width:0;gap:6px;">
              <input type="checkbox" data-txte="${escHtml(e.uid)}" ${checked ? 'checked' : ''} />
              <span style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(e.name)}</span>
            </label>
            <div class="nnps-row" style="gap:4px;flex-shrink:0;">
              <span class="nnps-badge">${e.light === 'green' ? '🟢' : '🔵'}</span>
              <span class="nnps-badge">${estimateTokens(e.content)}t</span>
              <button type="button" class="nnps-btn sm" data-txteprev="${escHtml(e.uid)}" style="padding:1px 6px;font-size:10.5px;">${exp ? '收起' : '👁️'}</button>
            </div>
          </div>
          ${exp ? `<pre class="nnps-pre" style="margin-top:5px;max-height:140px;font-size:11px;white-space:pre-wrap;">${escHtml(e.content || '(空)')}</pre>` : ''}
        </div>
      `;
    };

    const renderWbEntriesTreeHtml = () => {
      if (st.wbLoading) return '<div class="nnps-muted" style="padding:8px;">正在读取世界书条目...</div>';
      if (!st.wbEntries.length) return '<div class="nnps-muted" style="padding:8px;">当前无可选世界书条目</div>';

      const folders = st.wbLayout.folders || [];
      if (!folders.length) {
        return `<div id="nnps-txt-wbscroll" style="max-height:210px;overflow:auto;border:1px solid var(--nnps-border);border-radius:8px;background:var(--nnps-input-bg);">${st.wbEntries.map(renderEntryRowHtml).join('')}</div>`;
      }

      const entryMap = new Map(st.wbEntries.map(e => [e.uid, e]));
      const grouped = new Set();
      const blocks = [];
      for (const f of folders) {
        const members = f.uids.map(u => entryMap.get(u)).filter(Boolean);
        if (!members.length) continue;
        members.forEach(m => grouped.add(m.uid));
        const selInFolder = members.filter(m => st.wbSelectedUids.has(m.uid)).length;
        const allChecked = selInFolder === members.length;
        const fOpen = st.wbExpandedFolders.has(f.id);
        blocks.push(`
          <div style="border-bottom:1px solid var(--nnps-border);">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;padding:6px 8px;background:var(--nnps-surface-2);">
              <label class="nnps-row" style="cursor:pointer;flex:1;min-width:0;gap:6px;">
                <input type="checkbox" data-txtfolder="${escHtml(f.id)}" ${allChecked ? 'checked' : ''} />
                <span style="font-weight:700;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📁 ${escHtml(f.name)}</span>
              </label>
              <div class="nnps-row" style="gap:4px;flex-shrink:0;">
                <span class="nnps-badge accent">${selInFolder}/${members.length}</span>
                <button type="button" class="nnps-btn sm" data-txtftoggle="${escHtml(f.id)}" style="padding:1px 7px;font-size:11px;">${fOpen ? '▲ 收起' : '▼ 展开'}</button>
              </div>
            </div>
            ${fOpen ? `<div style="padding-left:10px;">${members.map(renderEntryRowHtml).join('')}</div>` : ''}
          </div>
        `);
      }

      const ungrouped = st.wbEntries.filter(e => !grouped.has(e.uid));
      if (ungrouped.length) {
        const selUn = ungrouped.filter(m => st.wbSelectedUids.has(m.uid)).length;
        const allUn = selUn === ungrouped.length;
        const unOpen = st.wbExpandedFolders.has('__ungrouped__');
        blocks.push(`
          <div>
            <div class="nnps-row" style="justify-content:space-between;align-items:center;padding:6px 8px;background:var(--nnps-surface-2);">
              <label class="nnps-row" style="cursor:pointer;flex:1;min-width:0;gap:6px;">
                <input type="checkbox" data-txtfolder="__ungrouped__" ${allUn ? 'checked' : ''} />
                <span style="font-weight:700;font-size:12px;">📄 未分组条目</span>
              </label>
              <div class="nnps-row" style="gap:4px;flex-shrink:0;">
                <span class="nnps-badge accent">${selUn}/${ungrouped.length}</span>
                <button type="button" class="nnps-btn sm" data-txtftoggle="__ungrouped__" style="padding:1px 7px;font-size:11px;">${unOpen ? '▲ 收起' : '▼ 展开'}</button>
              </div>
            </div>
            ${unOpen ? `<div style="padding-left:10px;">${ungrouped.map(renderEntryRowHtml).join('')}</div>` : ''}
          </div>
        `);
      }

      return `<div id="nnps-txt-wbscroll" style="max-height:240px;overflow:auto;border:1px solid var(--nnps-border);border-radius:8px;background:var(--nnps-input-bg);">${blocks.join('')}</div>`;
    };

    const renderDlg = (opts = {}) => {
      const prevMaskTop = opts.resetAllScroll ? 0 : (mask.scrollTop || 0);
      const prevDlgTop = opts.resetAllScroll ? 0 : (mask.querySelector('.nnps-subdialog')?.scrollTop || 0);
      const prevGTop = opts.resetAllScroll ? 0 : (mask.querySelector('#nnps-txt-gscroll')?.scrollTop || 0);
      const prevWbTop = (opts.resetAllScroll || opts.resetWbScroll) ? 0 : (mask.querySelector('#nnps-txt-wbscroll')?.scrollTop || 0);
      const c = st.card || buildStudioData();
      const gList = c.greetings || [];
      const gSelCount = gList.filter(g => g.checked).length;
      const compiled = st.manualPreviewText !== null ? st.manualPreviewText : compileTxt();

      mask.innerHTML = `
        <div class="nnps-subdialog" style="max-width:600px;">
          <div class="nnps-card-title">
            <span>📄 精选导出 TXT（分享 / 脱敏版）</span>
            <button type="button" class="nnps-btn sm" id="nnps-txt-close">✕</button>
          </div>
          <div class="nnps-row" style="align-items:center;gap:6px;">
            <span class="nnps-muted">数据来源：</span>
            <button type="button" class="nnps-pill ${st.sourceMode === 'studio' ? 'active' : ''}" data-txtsrc="studio">✨ 工坊当前成品</button>
            ${curChar ? `<button type="button" class="nnps-pill ${st.sourceMode === 'st_char' ? 'active' : ''}" data-txtsrc="st_char">🎭 酒馆当前角色 (${escHtml(curChar.name)})</button>` : ''}
          </div>

          <!-- 1. 角色卡基础内容勾选 -->
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-label" style="margin:0;">🎭 1. 角色卡内容（取消勾选即可隐藏私密项）</div>
            <div class="nnps-row" style="gap:10px;">
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;"><input type="checkbox" data-txtf="name" ${st.fields.name ? 'checked' : ''} /> 角色名</label>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;"><input type="checkbox" data-txtf="creator" ${st.fields.creator ? 'checked' : ''} /> 作者署名</label>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;"><input type="checkbox" data-txtf="versionTags" ${st.fields.versionTags ? 'checked' : ''} /> 版本与标签</label>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;"><input type="checkbox" data-txtf="creatorNotes" ${st.fields.creatorNotes ? 'checked' : ''} /> 作者注释</label>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;"><input type="checkbox" data-txtf="description" ${st.fields.description ? 'checked' : ''} /> 主卡设定 (${estimateTokens(c.description)}t)</label>
            </div>
          </div>

          <!-- 2. 开场白勾选（默认全部折叠，点击预览） -->
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <span class="nnps-label" style="margin:0;">💬 2. 开场白（已选 ${gSelCount}/${gList.length} 条 · 默认折叠）</span>
              ${gList.length ? `
                <div class="nnps-row" style="gap:4px;">
                  <button type="button" class="nnps-btn sm" id="nnps-txt-gall" style="padding:2px 7px;font-size:11px;">全选</button>
                  <button type="button" class="nnps-btn sm" id="nnps-txt-gnone" style="padding:2px 7px;font-size:11px;">全不选</button>
                  <button type="button" class="nnps-btn sm" id="nnps-txt-gmain" style="padding:2px 7px;font-size:11px;">仅主开场白</button>
                </div>
              ` : ''}
            </div>
            ${!gList.length ? `<div class="nnps-muted" style="font-size:11.5px;">当前无开场白内容</div>` : `
              <div id="nnps-txt-gscroll" style="max-height:190px;overflow:auto;border:1px solid var(--nnps-border);border-radius:8px;background:var(--nnps-input-bg);">
                ${gList.map((g, idx) => `
                  <div style="border-bottom:1px solid var(--nnps-border);padding:5px 7px;">
                    <div class="nnps-row" style="justify-content:space-between;align-items:center;gap:6px;">
                      <label class="nnps-row" style="cursor:pointer;flex:1;min-width:0;gap:6px;">
                        <input type="checkbox" data-txtg="${idx}" ${g.checked ? 'checked' : ''} />
                        <span style="font-size:12px;font-weight:600;flex-shrink:0;">${escHtml(g.label)}</span>
                        <span class="nnps-muted" style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(g.text.replace(/\s+/g, ' ').slice(0, 26))}…</span>
                      </label>
                      <div class="nnps-row" style="gap:4px;flex-shrink:0;">
                        <span class="nnps-badge">${g.text.length}字</span>
                        <button type="button" class="nnps-btn sm" data-txtgprev="${idx}" style="padding:1px 7px;font-size:11px;">${g.expanded ? '▲ 收起' : '👁️ 预览'}</button>
                      </div>
                    </div>
                    ${g.expanded ? `<pre class="nnps-pre" style="margin-top:5px;max-height:150px;font-size:11.5px;white-space:pre-wrap;">${escHtml(g.text)}</pre>` : ''}
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- 3. 世界书条目勾选（联动 ningwb 收藏 / 文件夹 / 预设） -->
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <span class="nnps-label" style="margin:0;">📚 3. 世界书条目（已选 ${st.wbSelectedUids.size}/${st.wbEntries.length} 条${st.wbLayout.hasNingWb ? ' · 🔗已联动世界书管理' : ''}）</span>
              <div class="nnps-row" style="gap:4px;">
                <button type="button" class="nnps-btn sm" id="nnps-txt-wball" style="padding:2px 7px;font-size:11px;">全选</button>
                <button type="button" class="nnps-btn sm" id="nnps-txt-wbnone" style="padding:2px 7px;font-size:11px;">全不选</button>
              </div>
            </div>
            <div class="nnps-row" style="gap:6px;align-items:center;">
              <select class="nnps-select" id="nnps-txt-wbbook" style="flex:1;min-width:140px;padding:5px 8px;font-size:12px;">
                <option value="__none__" ${st.wbSource === '__none__' ? 'selected' : ''}>— 不导出世界书条目 —</option>
                ${(c.studioWbItems || []).length ? `<option value="__studio__" ${st.wbSource === '__studio__' ? 'selected' : ''}>✨ 本次工坊生成条目 (${c.studioWbItems.length}条)</option>` : ''}
                ${st.wbBooks.map(b => `<option value="${escHtml(b.name)}" ${st.wbSource === b.name ? 'selected' : ''}>${b.badges.length ? '[' + b.badges.join('/') + '] ' : ''}${escHtml(b.name)}</option>`).join('')}
              </select>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;cursor:pointer;white-space:nowrap;">
                <input type="checkbox" id="nnps-txt-wbmeta" ${st.includeWbMeta ? 'checked' : ''} /> 附带灯色/触发词
              </label>
            </div>
            ${st.wbLayout.presets && st.wbLayout.presets.length ? `
              <div class="nnps-row" style="gap:4px;align-items:center;">
                <span class="nnps-muted" style="font-size:11px;">⚡ 按世界书管理预设勾选：</span>
                ${st.wbLayout.presets.map(p => `<button type="button" class="nnps-pill" style="padding:2px 8px;font-size:11px;" data-txtwbpreset="${escHtml(p.id)}">${escHtml(p.name)}</button>`).join('')}
              </div>
            ` : ''}
            ${st.wbSource !== '__none__' ? renderWbEntriesTreeHtml() : ''}
          </div>

          <!-- 4. 防泄露脱敏 & 最终预览 -->
          <div style="padding:8px 10px;border-radius:10px;background:var(--nnps-surface-2);border:1px solid var(--nnps-border);display:flex;flex-direction:column;gap:6px;">
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <span class="nnps-label" style="margin:0;">🛡️ 4. 防泄露脱敏替换（选填）</span>
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;cursor:pointer;">
                <input type="checkbox" id="nnps-txt-strippriv" ${st.stripPrivateBlocks ? 'checked' : ''} /> 自动剔除 [私密]...[/私密]
              </label>
            </div>
            <textarea class="nnps-textarea" id="nnps-txt-repl" style="min-height:48px;font-size:11.5px;" placeholder="每行一条替换规则，用 => 分隔，例如：&#10;我的小名 => {{user}}&#10;私密设定词 => [已隐藏]">${escHtml(st.replaceRulesText)}</textarea>
            <div class="nnps-row" style="justify-content:space-between;align-items:center;">
              <button type="button" class="nnps-btn sm" id="nnps-txt-toggleprev">${st.previewOpen ? '▲ 收起最终 TXT 预览' : '👁️ 展开预览 & 手动微调最终 TXT'}</button>
              <span class="nnps-badge accent" id="nnps-txt-stat">最终约 ${compiled.length} 字 / ~${estimateTokens(compiled)} tok</span>
            </div>
            ${st.previewOpen ? `
              <textarea class="nnps-textarea code" id="nnps-txt-preview-ta" style="min-height:150px;font-size:11.5px;">${escHtml(compiled)}</textarea>
            ` : ''}
          </div>

          <div class="nnps-row" style="justify-content:flex-end;">
            <button type="button" class="nnps-btn sm" id="nnps-txt-cancel">取消</button>
            <button type="button" class="nnps-btn sm" id="nnps-txt-copy">📋 复制最终 TXT</button>
            <button type="button" class="nnps-btn sm primary" id="nnps-txt-dl">📥 下载 .txt 文件</button>
          </div>
        </div>
      `;

      const restoreTxtScroll = () => {
        mask.scrollTop = prevMaskTop;
        const dEl = mask.querySelector('.nnps-subdialog');
        if (dEl) dEl.scrollTop = prevDlgTop;
        const gEl = mask.querySelector('#nnps-txt-gscroll');
        if (gEl) gEl.scrollTop = prevGTop;
        const wbEl = mask.querySelector('#nnps-txt-wbscroll');
        if (wbEl) wbEl.scrollTop = prevWbTop;
      };
      restoreTxtScroll();
      WIN.requestAnimationFrame?.(restoreTxtScroll);
      mask.querySelector('#nnps-txt-close').onclick = () => mask.remove();
      mask.querySelector('#nnps-txt-cancel').onclick = () => mask.remove();
      mask.querySelectorAll('[data-txtsrc]').forEach(btn => {
        btn.onclick = async () => { await applySourceMode(btn.getAttribute('data-txtsrc')); renderDlg({ resetAllScroll: true }); };
      });
      mask.querySelectorAll('[data-txtf]').forEach(chk => {
        chk.onchange = () => { st.fields[chk.getAttribute('data-txtf')] = chk.checked; st.manualPreviewText = null; renderDlg(); };
      });
      mask.querySelectorAll('[data-txtg]').forEach(chk => {
        chk.onchange = () => {
          const i = Number(chk.getAttribute('data-txtg'));
          if (st.card?.greetings?.[i]) { st.card.greetings[i].checked = chk.checked; st.manualPreviewText = null; renderDlg(); }
        };
      });
      mask.querySelectorAll('[data-txtgprev]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute('data-txtgprev'));
          const g = st.card?.greetings?.[i];
          if (!g) return;
          if ((store.entryPreviewMode || 'modal') === 'modal') {
            openTextPreviewModal({
              title: g.label,
              text: g.text,
              readonly: false,
              onSave: (val) => { g.text = val; st.manualPreviewText = null; renderDlg(); }
            });
          } else {
            g.expanded = !g.expanded;
            renderDlg();
          }
        };
      });
      const gAll = mask.querySelector('#nnps-txt-gall');
      if (gAll) gAll.onclick = () => { (st.card?.greetings || []).forEach(g => { g.checked = true; }); st.manualPreviewText = null; renderDlg(); };
      const gNone = mask.querySelector('#nnps-txt-gnone');
      if (gNone) gNone.onclick = () => { (st.card?.greetings || []).forEach(g => { g.checked = false; }); st.manualPreviewText = null; renderDlg(); };
      const gMain = mask.querySelector('#nnps-txt-gmain');
      if (gMain) gMain.onclick = () => { (st.card?.greetings || []).forEach(g => { g.checked = g.id === 'g_main'; }); st.manualPreviewText = null; renderDlg(); };

      const wbSel = mask.querySelector('#nnps-txt-wbbook');
      if (wbSel) wbSel.onchange = async () => { await selectWbBook(wbSel.value); renderDlg({ resetWbScroll: true }); };
      const wbMetaChk = mask.querySelector('#nnps-txt-wbmeta');
      if (wbMetaChk) wbMetaChk.onchange = () => { st.includeWbMeta = wbMetaChk.checked; st.manualPreviewText = null; renderDlg(); };
      const wbAll = mask.querySelector('#nnps-txt-wball');
      if (wbAll) wbAll.onclick = () => { st.wbSelectedUids = new Set(st.wbEntries.map(e => e.uid)); st.manualPreviewText = null; renderDlg(); };
      const wbNone = mask.querySelector('#nnps-txt-wbnone');
      if (wbNone) wbNone.onclick = () => { st.wbSelectedUids.clear(); st.manualPreviewText = null; renderDlg(); };

      mask.querySelectorAll('[data-txtwbpreset]').forEach(btn => {
        btn.onclick = () => {
          const pid = btn.getAttribute('data-txtwbpreset');
          const pr = (st.wbLayout.presets || []).find(p => p.id === pid);
          if (!pr) return;
          st.wbSelectedUids.clear();
          st.wbEntries.forEach(e => {
            if (pr.rules && pr.rules[e.uid] === 'on') st.wbSelectedUids.add(e.uid);
          });
          st.manualPreviewText = null;
          showToast(`已按预设「${pr.name}」勾选 ${st.wbSelectedUids.size} 条`, 'success');
          renderDlg();
        };
      });
      mask.querySelectorAll('[data-txtfolder]').forEach(chk => {
        chk.onchange = () => {
          const fid = chk.getAttribute('data-txtfolder');
          let targetUids = [];
          if (fid === '__ungrouped__') {
            const grouped = new Set();
            (st.wbLayout.folders || []).forEach(f => f.uids.forEach(u => grouped.add(u)));
            targetUids = st.wbEntries.filter(e => !grouped.has(e.uid)).map(e => e.uid);
          } else {
            const f = (st.wbLayout.folders || []).find(x => x.id === fid);
            if (f) targetUids = f.uids;
          }
          targetUids.forEach(u => {
            if (chk.checked) st.wbSelectedUids.add(u);
            else st.wbSelectedUids.delete(u);
          });
          st.manualPreviewText = null;
          renderDlg();
        };
      });
      mask.querySelectorAll('[data-txtftoggle]').forEach(btn => {
        btn.onclick = () => {
          const fid = btn.getAttribute('data-txtftoggle');
          if (st.wbExpandedFolders.has(fid)) st.wbExpandedFolders.delete(fid);
          else st.wbExpandedFolders.add(fid);
          renderDlg();
        };
      });
      mask.querySelectorAll('[data-txte]').forEach(chk => {
        chk.onchange = () => {
          const u = chk.getAttribute('data-txte');
          if (chk.checked) st.wbSelectedUids.add(u);
          else st.wbSelectedUids.delete(u);
          st.manualPreviewText = null;
          renderDlg();
        };
      });
      mask.querySelectorAll('[data-txteprev]').forEach(btn => {
        btn.onclick = () => {
          const u = btn.getAttribute('data-txteprev');
          if ((store.entryPreviewMode || 'modal') === 'modal') {
            const entry = st.wbEntries.find(x => x.uid === u);
            if (entry) {
              openTextPreviewModal({
                title: entry.name || '世界书条目预览',
                text: entry.content || '',
                readonly: true
              });
            }
          } else {
            if (st.wbExpandedUids.has(u)) st.wbExpandedUids.delete(u);
            else st.wbExpandedUids.add(u);
            renderDlg();
          }
        };
      });

      const stripChk = mask.querySelector('#nnps-txt-strippriv');
      if (stripChk) stripChk.onchange = () => { st.stripPrivateBlocks = stripChk.checked; st.manualPreviewText = null; renderDlg(); };
      const replTa = mask.querySelector('#nnps-txt-repl');
      if (replTa) replTa.oninput = () => {
        st.replaceRulesText = replTa.value;
        st.manualPreviewText = null;
        const nextTxt = compileTxt();
        const statEl = mask.querySelector('#nnps-txt-stat');
        if (statEl) statEl.textContent = `最终约 ${nextTxt.length} 字 / ~${estimateTokens(nextTxt)} tok`;
        const pTa = mask.querySelector('#nnps-txt-preview-ta');
        if (pTa) pTa.value = nextTxt;
      };
      const prevToggle = mask.querySelector('#nnps-txt-toggleprev');
      if (prevToggle) prevToggle.onclick = () => { st.previewOpen = !st.previewOpen; renderDlg(); };
      const prevTa = mask.querySelector('#nnps-txt-preview-ta');
      if (prevTa) prevTa.oninput = () => { st.manualPreviewText = prevTa.value; };

      mask.querySelector('#nnps-txt-copy').onclick = async () => {
        const finalTxt = st.manualPreviewText !== null ? st.manualPreviewText : compileTxt();
        if (!finalTxt.trim()) return showToast('请至少勾选一项要导出的内容', 'error');
        const ok = await copyText(finalTxt);
        showToast(ok ? '已复制分享版 TXT 到剪贴板！' : '复制失败', ok ? 'success' : 'error');
      };
      mask.querySelector('#nnps-txt-dl').onclick = () => {
        const finalTxt = st.manualPreviewText !== null ? st.manualPreviewText : compileTxt();
        if (!finalTxt.trim()) return showToast('请至少勾选一项要导出的内容', 'error');
        const safeName = (st.card?.name || 'character').replace(/[\\/:*?"<>|]/g, '_');
        const blob = new Blob([finalTxt], { type: 'text/plain;charset=utf-8' });
        downloadBlob(blob, `${safeName}_分享版.txt`);
        showToast('精选分享版 TXT 已导出！', 'success');
      };
    };

    overlayEl.appendChild(mask);
    st.wbBooks = await listWorldbooksPrioritized();
    await applySourceMode(st.sourceMode);
    renderDlg();
  }

  function openCardExportDialog(exportType) {
    if (!uiState.outputText.trim() && !uiState.generatedPack.length && !uiState.batchEntries.length) {
      return showToast('请先生成设定再导出角色卡', 'error');
    }
    const mainDesc = uiState.generatedPack.length
      ? uiState.generatedPack[0].content
      : (uiState.batchEntries.length ? uiState.batchEntries[0].content : uiState.outputText);

    let extraMods = [];
    if (uiState.generatedPack.length > 1) extraMods = uiState.generatedPack.slice(1);
    else if (uiState.batchEntries.length > 1) extraMods = uiState.batchEntries.slice(1);

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.innerHTML = `
      <div class="nnps-subdialog">
        <div class="nnps-card-title">
          <span>${exportType === 'png' ? '🖼️ 合成 SillyTavern V3 PNG 角色卡' : '📦 导出 SillyTavern V3 JSON 角色卡'}</span>
          <button class="nnps-btn sm" id="nnps-exp-close">✕</button>
        </div>
        <div class="nnps-muted">
          主卡将使用当前设定${extraMods.length ? `，附带 ${extraMods.length} 个世界书条目` : ''}${uiState.cardMeta.alternateGreetings.length ? ` + ${uiState.cardMeta.alternateGreetings.length} 个备选开场白` : ''}：
        </div>
        <div class="nnps-grid-2">
          <div><label class="nnps-label">角色名</label><input class="nnps-input" id="nnps-exp-name" placeholder="原创角色名" value="${escHtml(uiState.cardMeta.name)}" /></div>
          <div><label class="nnps-label">作者名（选填）</label><input class="nnps-input" id="nnps-exp-creator" placeholder="作者署名" value="${escHtml(uiState.cardMeta.creator)}" /></div>
          <div><label class="nnps-label">版本号</label><input class="nnps-input" id="nnps-exp-ver" placeholder="1.0" value="${escHtml(uiState.cardMeta.version || '1.0')}" /></div>
          <div><label class="nnps-label">标签（逗号分隔）</label><input class="nnps-input" id="nnps-exp-tags" placeholder="原创, 现代" value="${escHtml(uiState.cardMeta.tags)}" /></div>
        </div>
        <div><label class="nnps-label">作者注释 / Creator Notes</label><textarea class="nnps-textarea" style="min-height:54px;" id="nnps-exp-notes">${escHtml(uiState.cardMeta.creatorNotes)}</textarea></div>
        <div><label class="nnps-label">主开场白 first_mes</label><textarea class="nnps-textarea" style="min-height:70px;" id="nnps-exp-first">${escHtml(uiState.cardMeta.firstMes)}</textarea></div>
        ${exportType === 'png' ? `
          <div>
            <label class="nnps-label">🖼️ 角色封面图（PNG / JPG / WEBP，必填）</label>
            <div class="nnps-row" style="align-items:center;gap:8px;">
              <input type="file" id="nnps-exp-img" accept="image/*" style="display:none;" />
              <button type="button" class="nnps-btn sm" id="nnps-exp-pick-img">🖼️ 从相册选择封面图</button>
              <img id="nnps-exp-img-prev" style="display:none;width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid var(--nnps-border);flex-shrink:0;" />
              <span class="nnps-muted" id="nnps-exp-img-name" style="font-size:11px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">未选择图片</span>
              <button type="button" class="nnps-btn sm danger" id="nnps-exp-clear-img" style="display:none;">清除</button>
            </div>
          </div>
        ` : ''}
        <div class="nnps-row" style="justify-content:flex-end;">
          <button class="nnps-btn sm" id="nnps-exp-cancel">取消</button>
          ${exportType === 'json' ? `<button class="nnps-btn sm" id="nnps-exp-copyjson">📋 复制 JSON</button>` : ''}
          <button class="nnps-btn sm primary" id="nnps-exp-go">${exportType === 'png' ? '✨ 合成并下载 PNG' : '📥 下载 JSON'}</button>
        </div>
      </div>
    `;
    mask.querySelector('#nnps-exp-close').onclick = () => mask.remove();
    mask.querySelector('#nnps-exp-cancel').onclick = () => mask.remove();

    const syncMetaAndBuild = () => {
      uiState.cardMeta.name = mask.querySelector('#nnps-exp-name').value.trim();
      uiState.cardMeta.creator = mask.querySelector('#nnps-exp-creator').value.trim();
      uiState.cardMeta.version = mask.querySelector('#nnps-exp-ver').value.trim() || '1.0';
      uiState.cardMeta.tags = mask.querySelector('#nnps-exp-tags').value.trim();
      uiState.cardMeta.creatorNotes = mask.querySelector('#nnps-exp-notes').value;
      uiState.cardMeta.firstMes = mask.querySelector('#nnps-exp-first').value;
      return buildV3CharacterCard({
        name: uiState.cardMeta.name || '未命名角色',
        creator: uiState.cardMeta.creator,
        version: uiState.cardMeta.version,
        creatorNotes: uiState.cardMeta.creatorNotes,
        firstMes: uiState.cardMeta.firstMes,
        alternateGreetings: uiState.cardMeta.alternateGreetings,
        tagsStr: uiState.cardMeta.tags,
        description: mainDesc,
        modules: extraMods
      });
    };

    let selectedCoverFile = null;
    const expImgIn = mask.querySelector('#nnps-exp-img');
    const expPickBtn = mask.querySelector('#nnps-exp-pick-img');
    const expImgPrev = mask.querySelector('#nnps-exp-img-prev');
    const expImgName = mask.querySelector('#nnps-exp-img-name');
    const expClearBtn = mask.querySelector('#nnps-exp-clear-img');
    if (expPickBtn && expImgIn) expPickBtn.onclick = () => { expImgIn.value = ''; expImgIn.click(); };
    if (expClearBtn) expClearBtn.onclick = () => {
      selectedCoverFile = null;
      if (expImgPrev) { expImgPrev.src = ''; expImgPrev.style.display = 'none'; }
      if (expImgName) expImgName.textContent = '未选择图片';
      expClearBtn.style.display = 'none';
    };
    if (expImgIn) expImgIn.onchange = () => {
      const f = expImgIn.files && expImgIn.files[0];
      if (!f) return;
      selectedCoverFile = f;
      if (expImgPrev) { expImgPrev.src = WIN.URL.createObjectURL(f); expImgPrev.style.display = 'block'; }
      if (expImgName) expImgName.textContent = f.name;
      if (expClearBtn) expClearBtn.style.display = '';
    };

    const copyBtn = mask.querySelector('#nnps-exp-copyjson');
    if (copyBtn) copyBtn.onclick = async () => {
      const ok = await copyText(JSON.stringify(syncMetaAndBuild(), null, 2));
      showToast(ok ? 'V3 JSON 已复制到剪贴板' : '复制失败', ok ? 'success' : 'error');
    };
    mask.querySelector('#nnps-exp-go').onclick = async () => {
      const cardObj = syncMetaAndBuild();
      const safeFile = cardObj.name.replace(/[\\/:*?"<>|]/g, '_') || 'character';
      if (exportType === 'json') {
        const blob = new Blob([JSON.stringify(cardObj, null, 2)], { type: 'application/json;charset=utf-8' });
        downloadBlob(blob, `${safeFile}_v${uiState.cardMeta.version}.json`);
        showToast('V3 JSON 角色卡已导出', 'success');
        mask.remove();
      } else {
        const imgFile = selectedCoverFile || (expImgIn && expImgIn.files && expImgIn.files[0]);
        if (!imgFile) return showToast('请先点击「从相册选择封面图」选一张图', 'error');
        try {
          const pngBytes = await fileToPngBytes(imgFile);
          const pngBlob = injectCharaChunksIntoPng(pngBytes, cardObj);
          downloadBlob(pngBlob, `${safeFile}_v${uiState.cardMeta.version}.png`);
          showToast('PNG 角色卡合成成功！', 'success');
          mask.remove();
        } catch (err) {
          showToast('PNG 合成失败：' + (err.message || err), 'error');
        }
      }
    };
    overlayEl.appendChild(mask);
  }

  // ==================== 专项快捷 AI 任务：开场白 / 仅重生此条 / 一键洗禁词 ====================

  async function runGenerateGreetings() {
    if (uiState.isGenerating) return;
    const baseSetting = uiState.outputText.trim() || uiState.optimizeSourceText.trim();
    if (!baseSetting) return showToast('请先生成或载入一份角色设定再写开场白', 'error');

    const wantAlts = !!uiState.genAltGreetings;
    const flavorTexts = uiState.selectedFlavors.map(id => FLAVOR_OPTIONS.find(f => f.id === id)?.label).filter(Boolean);
    if (uiState.customFlavor.trim()) flavorTexts.push(uiState.customFlavor.trim());

    const gPov = store.prefs.greetingUserPov || '你';
    const gPovRule = gPov === '你'
      ? '【开场白人称锁定（与主卡分开）】正文叙述与对用户的称呼**必须统一使用第二人称「你」**（增强游玩代入感），严禁在开场白正文中直接输出 `{{user}}` 宏字样，也严禁替「你」决定动作、心理或台词（严禁抢话）。'
      : gPov === '{{user}}'
        ? '【开场白人称锁定】称呼用户统一使用 `{{user}}`，严禁替 {{user}} 决定动作、心理或台词（严禁抢话）。'
        : gPov === '我'
          ? '【开场白人称锁定】请采用第一人称「我」视角描写用户侧感受，但严禁替用户做出未发生的决定或抢话。'
          : '【开场白人称锁定】请使用第三人称称呼用户，严禁替用户决定动作、心理或台词（严禁抢话）。';

    const sys = [
      '你是一位擅长高质感互动开场白的资深叙事作者。',
      gPovRule,
      '【{{user}} 性别锁定】{{user}} 固定为女性，称呼与相关细节请保持女性设定。',
      (store.prefs.userBoundary || 'no_bond') === 'no_bond'
        ? '【无羁绊/严禁预设】角色此前不认识 {{user}}，开场白禁止预设 {{user}} 的性格、身份、外貌或过往。'
        : store.prefs.userBoundary === 'with_bond'
          ? '【有羁绊但禁乱改】开场白可体现已有羁绊，但严禁擅自脑补或篡改设定中未提及的 {{user}} 细节。'
          : '',
      store.prefs.charRefMode === 'multi' ? '【多人卡铁律】严禁出现 `{{char}}` 宏，一律用角色具体姓名。' : '',
      buildBannedRule(),
      wantAlts
        ? '请依次输出 1 个主开场白和 2 个不同切入场景的备选开场白，严格用 `===GREETING_SPLIT===` 分隔，不要输出多余序号或解释。'
        : '请直接输出一段极具画面感与互动钩子的开场白正文，不要输出多余解释。'
    ].filter(Boolean).join('\n\n');

    const userP = [
      `【角色与世界设定】\n${baseSetting}`,
      flavorTexts.length ? `【期望风味】${flavorTexts.join('、')}` : '',
      uiState.greetingSceneHint.trim() ? `【指定开场场景】${uiState.greetingSceneHint.trim()}` : ''
    ].filter(Boolean).join('\n\n');

    uiState.isGenerating = true;
    renderModal();
    try {
      const txt = (await callAI({ systemPrompt: sys, userPrompt: userP })).trim();
      if (wantAlts) {
        const parts = txt.split(/===GREETING_SPLIT===/).map(s => s.trim()).filter(Boolean);
        uiState.cardMeta.firstMes = parts[0] || txt;
        uiState.cardMeta.alternateGreetings = parts.slice(1);
      } else {
        uiState.cardMeta.firstMes = txt;
      }
      uiState.cardMetaOpen = true;
      showToast(wantAlts ? `已生成主开场白 + ${uiState.cardMeta.alternateGreetings.length} 个备选！` : '开场白已生成并填入！', 'success');
    } catch (err) {
      if (err && err.name === 'AbortError') showToast('已停止生成'); else { uiState.lastError = diagnoseApiError(err); showToast(uiState.lastError.summary, 'error'); }
    } finally {
      uiState.isGenerating = false;
      renderModal();
    }
  }

  async function runGenerateStatusBarAndRegex() {
    if (uiState.isGenerating) return;
    const baseSetting = uiState.outputText.trim() || uiState.optimizeSourceText.trim();
    if (!baseSetting) return showToast('请先生成或载入一份角色/世界观设定再制作状态栏', 'error');

    const styleMap = {
      auto: '根据角色性格与世界观自动定制最契合的配色、圆角与排版氛围',
      glass: '现代极简毛玻璃暗色半透明卡片，高级柔和光晕',
      parchment: '复古羊皮纸/信笺风格，暖米色调与精致细线边框',
      cyber: '赛博/档案终端风格，深色底配荧光细线与等宽数据标签',
      diary: '温柔手账/甜系卡片风格，柔粉/奶油底色与可爱图标点缀',
      gothic: '暗黑哥特/档案风格，深酒红或曜石黑配银灰衬线质感'
    };
    const styleDesc = styleMap[uiState.statusStyle] || styleMap.auto;
    const charTitle = uiState.cardMeta.name || '专属角色';

    const sys = `你是一位精通 SillyTavern 世界书状态栏指令与正则（Regex Extension）HTML/CSS 美化的前端专家。
请根据给定角色设定，生成一整套**100% 匹配、开箱即用、完美适配手机竖屏窄屏**的状态栏方案，严格按以下 4 个标记分段输出（不要输出任何多余解释或 Markdown 代码块围栏）：

===STATUS_PROMPT===
（写给 SillyTavern 世界书/预设的简明指令：要求 AI 每次回复末尾必须按固定格式输出一个 <status_bar>...</status_bar> 数据块，列出所有字段名与格式示例，确保字段顺序与下方正则捕获组 100% 一一对应）
===FIND_REGEX===
（单行 SillyTavern 正则表达式，格式为 /.../gs，使用捕获组 ([^\n]+) 精准匹配 <status_bar> 里的每一个字段，不要有多余换行）
===REPLACE_HTML===
（单段纯 HTML + 内联 <style> 的响应式状态栏卡片，用 $1、$2、$3... 依次对应上面正则的捕获组；严禁使用 <script>；确保 max-width:100%; box-sizing:border-box; 在手机端绝不溢出；外层类名前缀使用独特短前缀防污染酒馆全局样式）
===SAMPLE_RAW===
（一段完全符合上述指令与正则的示例 <status_bar>...</status_bar> 原文，用于插件本地即时渲染预览）
===STATUS_END===`;

    const userP = [
      `【角色名称】${charTitle}`,
      `【视觉风格要求】${styleDesc}`,
      uiState.statusFieldsHint.trim() ? `【用户指定字段】${uiState.statusFieldsHint.trim()}` : '【字段设计】请结合角色设定挑选 5～7 个最有戏感的字段（如时间地点、当前好感度/阶段、情绪状态、内心OS、动作/穿着细节等）',
      `【角色/世界观设定】\n${baseSetting.slice(0, 3500)}`
    ].join('\n\n');

    uiState.isGenerating = true;
    uiState.lastError = null;
    uiState.retryStatus = '';
    renderModal();

    try {
      const txt = (await callAI({
        systemPrompt: sys,
        userPrompt: userP,
        onRetry: (attempt, maxR) => {
          uiState.retryStatus = `状态栏生成网络波动，正在自动重试 (${attempt}/${maxR})...`;
          renderModal();
        }
      })).trim();
      uiState.retryStatus = '';
      const stripFence = s => String(s || '').trim().replace(/^```[a-zA-Z]*\r?\n?/, '').replace(/\r?\n?```$/, '').trim();
      const pick = (startTag, endTags) => {
        const i = txt.indexOf(startTag);
        if (i < 0) return '';
        let rest = txt.slice(i + startTag.length);
        let endIdx = rest.length;
        for (const et of endTags) {
          const j = rest.indexOf(et);
          if (j >= 0 && j < endIdx) endIdx = j;
        }
        return stripFence(rest.slice(0, endIdx));
      };
      const promptRule = pick('===STATUS_PROMPT===', ['===FIND_REGEX===', '===REPLACE_HTML===', '===SAMPLE_RAW===', '===STATUS_END===']);
      const findRegex = pick('===FIND_REGEX===', ['===REPLACE_HTML===', '===SAMPLE_RAW===', '===STATUS_END===']);
      const replaceString = pick('===REPLACE_HTML===', ['===SAMPLE_RAW===', '===STATUS_END===']);
      const sampleRaw = pick('===SAMPLE_RAW===', ['===STATUS_END===']);

      let previewHtml = '';
      if (findRegex && replaceString && sampleRaw && findRegex.length <= 600 && sampleRaw.length <= 8000) {
        try {
          const m = findRegex.match(/^\/([\s\S]+)\/([gimsuy]*)$/);
          const re = m ? new RegExp(m[1], m[2] || 'gs') : new RegExp(findRegex, 'gs');
          const safeReplace = replaceString.replace(/<script[\s\S]*?<\/script>/gi, '');
          previewHtml = sampleRaw.replace(re, safeReplace);
        } catch (_) {
          previewHtml = '';
        }
      }

      uiState.statusResult = {
        scriptName: `${charTitle} · 专属状态栏`,
        promptRule: promptRule || txt,
        findRegex,
        replaceString,
        samplePreviewHtml: previewHtml
      };
      uiState.statusPanelOpen = true;
      showToast('专属状态栏与配套正则已生成！', 'success');
    } catch (err) {
      uiState.retryStatus = '';
      if (err && err.name === 'AbortError') showToast('已停止生成');
      else {
        uiState.lastError = diagnoseApiError(err);
        showToast(uiState.lastError.summary, 'error');
      }
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  function exportStatusRegexJson() {
    const sr = uiState.statusResult;
    if (!sr || !sr.findRegex) return showToast('请先生成状态栏正则', 'error');
    const id = 'nnps_rx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const payload = {
      id,
      scriptName: sr.scriptName || '宁宁专属状态栏',
      findRegex: sr.findRegex,
      replaceString: sr.replaceString || '',
      trimStrings: [],
      placement: [2],
      disabled: false,
      markdownOnly: true,
      promptOnly: false,
      runOnEdit: true,
      substituteRegex: 0,
      minDepth: null,
      maxDepth: null
    };
    const safeName = (payload.scriptName || 'status_regex').replace(/[\\/:*?"<>|]/g, '_');
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `${safeName}.json`);
    showToast('酒馆正则 JSON 已导出，可直接在正则扩展中导入！', 'success');
  }

  async function runRegenerateSingleBatchItem(idx) {
    const item = uiState.batchEntries[idx];
    if (!item || uiState.isGenerating) return;
    const otherTitles = uiState.batchEntries.filter((_, i) => i !== idx).map(e => e.title).join('、');
    const dest = item.dest || 'worldbook';
    const destDesc = dest === 'user_persona'
      ? '{{user}} 个人人设'
      : dest === 'char_card'
        ? '{{char}} 角色卡主设定'
        : '世界书条目';
    const sys = [
      (store.prompts.find(p => p.id === store.activePromptId) || DEFAULT_PROMPTS[0]).systemPrompt,
      '【{{user}} 性别永久锁定】{{user}} 固定为**女性**（代词「她」），外貌、称呼与互动视角请严格保持女性设定。',
      buildFormatRuleText(true),
      buildBannedRule()
    ].filter(Boolean).join('\n\n');
    const userP = `请**单独重新生成**以下这一条「${destDesc}」，保持与整体风格一致但换一个更精彩、更有质感的版本（避免与同批其他条目「${otherTitles}」重复）。直接输出正文，不要输出多余说明：\n原条目标题：${item.title}\n原条目内容：\n${item.content}\n补充要求：${uiState.userInputText || '无'}`;

    uiState.isGenerating = true;
    renderModal();
    try {
      const rawRes = await callAI({ systemPrompt: sys, userPrompt: userP });
      const res = String(rawRes || '')
        .replace(/<think>[\s\S]*?<\/think>/gi, '')
        .replace(/<think>[\s\S]*$/gi, '')
        .trim();
      if (res) {
        uiState.batchEntries[idx].content = res;
        showToast(`已重新生成「${item.title}」`, 'success');
      }
    } catch (err) {
      if (err && err.name === 'AbortError') showToast('已停止生成'); else { uiState.lastError = diagnoseApiError(err); showToast(uiState.lastError.summary, 'error'); }
    } finally {
      uiState.isGenerating = false;
      renderModal();
    }
  }

  async function runCleanBannedWords(customReport = null) {
    if (uiState.isGenerating || !uiState.outputText.trim()) return;
    const rules = String(store.prefs.bannedWords || '').trim() || (DEFAULT_BANNED_SETS[0] && DEFAULT_BANNED_SETS[0].words) || '';
    if (!rules) return showToast('请先填写负面禁用提示词规则');
    const report = (customReport && customReport.summaryText) ? customReport : scanBaguCliches(uiState.outputText, rules);
    const hitHint = report.summaryText
      ? `\n\n【本地八股体检已定位到的具体问题（必须逐项彻底消除）】\n${report.summaryText}`
      : '';
    const sys = `你是一位严谨的文本精修编辑。请严格对照以下【负面禁用提示词】对原文进行精准局部清洗改写：\n${rules}${hitHint}\n\n要求：\n1. 只改写违背上述负面规则与体检报告点名的八股套话、伪精确数字、书面轻动词、标点堆砌或冗余句式；\n2. 100% 保留原有的核心设定、外貌/感官细节、字段键名与排版格式；\n3. 直接输出完整清洗后的正文，不要任何解释。`;
    uiState.isGenerating = true;
    renderModal();
    try {
      const beforeClean = uiState.outputText;
      const res = (await callAI({ systemPrompt: sys, userPrompt: beforeClean })).trim();
      if (res) {
        pushOutputUndo(beforeClean);
        uiState.lastTweakBeforeText = beforeClean;
        uiState.outputText = res;
        if (uiState.activePackIdx >= 0 && uiState.generatedPack[uiState.activePackIdx]) {
          uiState.generatedPack[uiState.activePackIdx].content = res;
        }
        showToast('已按负面禁用规则完成重洗！可点「🔍 改前/改后对比」或「↩️ 撤回上一版」', 'success');
      }
    } catch (err) {
      if (err && err.name === 'AbortError') showToast('已停止生成'); else { uiState.lastError = diagnoseApiError(err); showToast(uiState.lastError.summary, 'error'); }
    } finally {
      uiState.isGenerating = false;
      renderModal();
    }
  }

  function pushOutputUndo(prevText) {
    const t = String(prevText || '');
    if (!t.trim()) return;
    const stack = uiState.outputUndoStack;
    if (stack.length && stack[stack.length - 1] === t) return;
    stack.push(t);
    if (stack.length > 10) stack.shift();
  }

  function undoLastOutput() {
    if (!uiState.outputUndoStack.length) return showToast('没有可撤回的上一版了');
    const prev = uiState.outputUndoStack.pop();
    uiState.outputText = prev;
    uiState.showOutputDiff = false;
    uiState.lastTweakBeforeText = '';
    if (uiState.activePackIdx >= 0 && uiState.generatedPack[uiState.activePackIdx]) {
      uiState.generatedPack[uiState.activePackIdx].content = prev;
    }
    showToast(`↩️ 已撤回至上一版（剩余 ${uiState.outputUndoStack.length} 步可撤回）`, 'success');
    renderModal();
  }

  async function runQuickTweakOutput(instruction, label = '') {
    if (uiState.isGenerating) return showToast('正在生成中，请稍候', 'warning');
    const beforeText = String(uiState.outputText || '').trim();
    if (!beforeText) return showToast('结果区还没有内容可以追改', 'error');
    const req = String(instruction || uiState.quickTweakText || '').trim();
    if (!req) return showToast('请先输入追改要求，或点上方快捷胶囊', 'error');

    const banRules = String(store.prefs.bannedWords || '').trim();
    const sys = [
      '你是精准且克制的 SillyTavern 人设与世界书精修编辑。',
      '【任务】请严格按用户的【局部追改要求】对下方【当前正文】进行精修改写。',
      '【硬性守则】',
      '1. 默认 {{user}} 为女性，严禁改变 {{user}} 性别或擅自脑补未提及的新私设/新亲友；',
      '2. 除用户明确要求修改的部分外，100% 保留其余核心设定、人名、称呼与原有字段结构；',
      '3. 直接输出修改后的完整正文，不要任何解释、客套话或额外包裹说明。',
      banRules ? `\n【同时遵守以下负面禁用规则】\n${banRules}` : ''
    ].filter(Boolean).join('\n');

    const userPrompt = `【局部追改要求】\n${req}\n\n【当前正文】\n${beforeText}`;
    uiState.isGenerating = true;
    uiState.showOutputDiff = false;
    uiState.retryStatus = label ? `正在追改：${label}...` : '正在按要求精修追改...';
    renderModal();
    try {
      const res = (await callAI({
        systemPrompt: sys,
        userPrompt,
        onChunk: (txt) => {
          uiState.outputText = txt;
          const outEl = overlayEl && overlayEl.querySelector('#nnps-output');
          if (outEl) outEl.value = txt;
        }
      }) || '').trim();
      if (res) {
        pushOutputUndo(beforeText);
        uiState.lastTweakBeforeText = beforeText;
        uiState.outputText = res;
        uiState.quickTweakText = '';
        if (uiState.activePackIdx >= 0 && uiState.generatedPack[uiState.activePackIdx]) {
          uiState.generatedPack[uiState.activePackIdx].content = res;
        }
        addHistoryItem({
          title: `🪄 追改：${(label || req).slice(0, 20)}`,
          targetType: uiState.targetType,
          actionMode: 'optimize',
          flavors: [...uiState.selectedFlavors],
          format: store.prefs.format,
          content: res
        });
        showToast('🪄 追改完成！可点「🔍 改前/改后对比」看红绿差异，或点「↩️ 撤回上一版」', 'success');
      } else {
        uiState.outputText = beforeText;
        showToast('AI 返回为空，已自动还原上一版', 'error');
      }
    } catch (err) {
      uiState.outputText = beforeText;
      if (err && err.name === 'AbortError') showToast('已停止追改并还原上一版');
      else { uiState.lastError = diagnoseApiError(err); showToast(uiState.lastError.summary, 'error'); }
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  async function handleImportOldCard(file) {
    try {
      let cardObj;
      if (file.name.toLowerCase().endsWith('.png') || file.type === 'image/png') {
        const u8 = new Uint8Array(await file.arrayBuffer());
        cardObj = extractCharaFromPngBytes(u8);
      } else {
        cardObj = JSON.parse(await file.text());
      }
      const d = cardObj.data || cardObj;
      uiState.cardMeta = {
        name: d.name || cardObj.name || '',
        creator: d.creator || '',
        version: d.character_version || '1.0',
        creatorNotes: d.creator_notes || cardObj.creatorcomment || '',
        firstMes: d.first_mes || cardObj.first_mes || '',
        alternateGreetings: Array.isArray(d.alternate_greetings) ? [...d.alternate_greetings] : [],
        tags: Array.isArray(d.tags) ? d.tags.join(', ') : ''
      };
      const desc = d.description || cardObj.description || '';
      uiState.optimizeSourceText = desc;
      uiState.auditSourceText = desc;
      uiState.outputText = desc;
      uiState.generatedPack = [{ id: 'main', title: '主卡人设', tag: 'character_core', content: desc, constant: true }];
      const entries = d.character_book && Array.isArray(d.character_book.entries) ? d.character_book.entries : [];
      entries.forEach((en, idx) => {
        uiState.generatedPack.push({
          id: 'imp_' + idx,
          title: en.comment || en.name || `世界书条目 ${idx + 1}`,
          tag: 'imported',
          keys: Array.isArray(en.keys) ? en.keys.join(', ') : '',
          light: en.constant === false ? 'green' : 'blue',
          content: en.content || ''
        });
      });
      uiState.activePackIdx = 0;
      if (uiState.targetType === 'user') {
        uiState.targetType = 'char';
        uiState.actionMode = 'optimize';
      }
      showToast(`已解包旧卡「${uiState.cardMeta.name || '未命名'}」（含 ${entries.length} 条内置世界书）`, 'success');
      renderModal();
    } catch (err) {
      showToast('旧卡导入失败：' + (err.message || err), 'error');
    }
  }

  // ==================== 事件绑定 ====================

  function bindModalEvents(modal) {
    modal.querySelector('#nnps-close-btn').onclick = () => closeModal(false);
    const clBtn = modal.querySelector('#nnps-open-changelog');
    if (clBtn) clBtn.onclick = () => openChangelogModal();
    const refStatus = modal.querySelector('#nnps-refresh-status');
    if (refStatus) refStatus.onclick = async () => {
      if (store.autoDetectChar) await detectCurrentCharacterContext(false);
      renderModal();
      showToast('已刷新当前 User / Char 状态');
    };
    const chipUser = modal.querySelector('#nnps-chip-load-user');
    if (chipUser) chipUser.onclick = () => loadCurrentUserIntoStudio();
    const chipChar = modal.querySelector('#nnps-chip-load-char');
    if (chipChar) chipChar.onclick = () => loadCurrentCharacterIntoStudio();
    const jumpBtn = modal.querySelector('#nnps-suite-jump-btn');
    if (jumpBtn) jumpBtn.onclick = () => openSuiteJumpModal();
    const expBtn = modal.querySelector('#nnps-toggle-expand');
    if (expBtn) expBtn.onclick = () => { uiState.modalExpanded = !uiState.modalExpanded; renderModal(); };
    modal.querySelector('#nnps-quick-theme').onclick = () => {
      store.theme = ALL_THEMES[(ALL_THEMES.indexOf(store.theme) + 1) % ALL_THEMES.length];
      saveStore();
      applyThemeVars();
      pushAppearanceToShared(true);
      renderModal();
    };
    modal.querySelectorAll('.nnps-tab').forEach(btn => {
      btn.onclick = () => {
        const nextTab = btn.getAttribute('data-tab');
        uiState.activeTab = nextTab;
        uiState.chatRoomOpen = (nextTab === 'bubble');
        if (store.rememberLastView) { store.lastActiveTab = uiState.activeTab; saveStore(); }
        renderModal();
      };
    });
    if (uiState.activeTab === 'bubble' || (uiState.activeTab === 'generate' && uiState.chatRoomOpen)) bindChatRoomEvents(modal);
    else if (uiState.activeTab === 'generate') bindGenerateEvents(modal);
    else if (uiState.activeTab === 'history' || uiState.activeTab === 'personas') bindPersonasEvents(modal);
    else if (uiState.activeTab === 'banned') bindBannedEvents(modal);
    else bindSettingsEvents(modal);
  }


  async function openBubbleWbPickerModal() {
    if (!overlayEl) return;
    if (!uiState.wbLoaded) {
      uiState.wbList = await listWorldbooksPrioritized();
      uiState.wbLoaded = true;
    }
    let activeBook = uiState.wbActiveBook || (uiState.wbList[0] ? uiState.wbList[0].name : '');
    let bookKw = '';
    let entryKw = '';
    if (activeBook && !uiState.wbEntriesCache[activeBook]) {
      uiState.wbEntriesCache[activeBook] = await fetchWorldbookEntries(activeBook);
    }

    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.style.zIndex = '99998';
    const close = () => { mask.remove(); renderModal(); };
    mask.onclick = (e) => { if (e.target === mask) close(); };

    const getBookRowsHtml = () => {
      const kw = bookKw.trim().toLowerCase();
      const books = kw ? uiState.wbList.filter(b => b.name.toLowerCase().includes(kw)) : uiState.wbList;
      if (!books.length) return '<div class="nnps-muted" style="padding:8px;">没有匹配的世界书</div>';
      return books.map(b => {
        const badgeStyle = b.sourceType === 'global'
          ? 'background:rgba(245,158,11,0.16);color:#f59e0b;border:1px solid rgba(245,158,11,0.35);'
          : (b.sourceType === 'other' ? 'opacity:0.78;' : '');
        const selCnt = (uiState.bubbleSelectedWbEntries || []).filter(x => x.book === b.name).length;
        return `
          <div class="nnps-wb-item ${activeBook === b.name ? 'active' : ''}" data-bwb-book="${escHtml(b.name)}" style="flex-shrink:0;">
            <span class="nnps-wb-item-title">${escHtml(b.name)}</span>
            <span class="nnps-wb-item-right">
              ${selCnt ? `<span class="nnps-badge accent">${selCnt}</span>` : ''}
              <span class="nnps-badge ${b.sourceType === 'char' ? 'accent' : ''}" style="flex-shrink:0;white-space:nowrap;${badgeStyle}">${escHtml(b.badges[0] || '📚 其他')}</span>
            </span>
          </div>
        `;
      }).join('');
    };

    const getEntryRowsHtml = () => {
      if (!activeBook) return '<div class="nnps-muted" style="padding:8px;">请先选一本世界书</div>';
      const all = uiState.wbEntriesCache[activeBook] || [];
      const kw = entryKw.trim().toLowerCase();
      const shown = kw ? all.filter(en => (en.name || '').toLowerCase().includes(kw) || (en.content || '').toLowerCase().includes(kw)) : all;
      if (!shown.length) return '<div class="nnps-muted" style="padding:8px;">没有匹配的条目</div>';
      return shown.map(en => {
        const checked = (uiState.bubbleSelectedWbEntries || []).some(x => x.book === activeBook && String(x.uid) === String(en.uid));
        return `
          <div class="nnps-wb-item ${checked ? 'active' : ''}" style="flex-shrink:0;">
            <label style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer;overflow:hidden;">
              <input type="checkbox" style="flex-shrink:0;" data-bwb-entry="${escHtml(en.uid)}" ${checked ? 'checked' : ''} />
              <span class="nnps-wb-item-title">${escHtml(en.name || `条目#${en.uid}`)}</span>
            </label>
            <span class="nnps-badge">${estimateTokens(en.content || '')}t</span>
          </div>
        `;
      }).join('');
    };

    const updateHeaderCount = () => {
      const cntEl = mask.querySelector('#nnps-bwb-cnt');
      const arr = uiState.bubbleSelectedWbEntries || [];
      const tok = arr.reduce((s, e) => s + (e.tokens || 0), 0);
      if (cntEl) cntEl.textContent = `已挂 ${arr.length} 条 · 约 ${tok} tok`;
      // 就地刷新左侧书目计数角标，不跳顶
      const bookListEl = mask.querySelector('#nnps-bwb-books');
      if (bookListEl) {
        const st = bookListEl.scrollTop;
        bookListEl.innerHTML = getBookRowsHtml();
        bindBookClicks();
        bookListEl.scrollTop = st;
      }
    };

    const bindBookClicks = () => {
      mask.querySelectorAll('[data-bwb-book]').forEach(el => {
        el.onclick = async () => {
          activeBook = el.getAttribute('data-bwb-book');
          entryKw = '';
          const eIn = mask.querySelector('#nnps-bwb-entry-kw');
          if (eIn) eIn.value = '';
          const lbl = mask.querySelector('#nnps-bwb-active-label');
          if (lbl) lbl.textContent = `条目：${activeBook}`;
          if (!uiState.wbEntriesCache[activeBook]) {
            uiState.wbEntriesCache[activeBook] = await fetchWorldbookEntries(activeBook);
          }
          const eList = mask.querySelector('#nnps-bwb-entries');
          if (eList) {
            eList.innerHTML = getEntryRowsHtml();
            eList.scrollTop = 0;
            bindEntryChecks();
          }
          mask.querySelectorAll('[data-bwb-book]').forEach(row => {
            row.classList.toggle('active', row.getAttribute('data-bwb-book') === activeBook);
          });
        };
      });
    };

    const bindEntryChecks = () => {
      mask.querySelectorAll('[data-bwb-entry]').forEach(chk => {
        chk.onchange = () => {
          const uid = chk.getAttribute('data-bwb-entry');
          const entries = uiState.wbEntriesCache[activeBook] || [];
          const en = entries.find(x => String(x.uid) === String(uid));
          if (!en) return;
          if (!Array.isArray(uiState.bubbleSelectedWbEntries)) uiState.bubbleSelectedWbEntries = [];
          const idx = uiState.bubbleSelectedWbEntries.findIndex(x => x.book === activeBook && String(x.uid) === String(uid));
          if (chk.checked && idx < 0) {
            uiState.bubbleSelectedWbEntries.push({
              book: activeBook,
              uid: en.uid,
              name: en.name || '未命名条目',
              content: en.content || '',
              tokens: estimateTokens(en.content || ''),
              light: (en.strategy && en.strategy.type === 'selective') ? 'green' : 'blue',
              keys: Array.isArray(en.strategy && en.strategy.keys) ? en.strategy.keys.join(', ') : ''
            });
          } else if (!chk.checked && idx >= 0) {
            uiState.bubbleSelectedWbEntries.splice(idx, 1);
          }
          const row = chk.closest('.nnps-wb-item');
          if (row) row.classList.toggle('active', chk.checked);
          updateHeaderCount();
        };
      });
    };

    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(680px,95vw);max-height:86dvh;display:flex;flex-direction:column;gap:10px;">
        <div class="nnps-row" style="justify-content:space-between;align-items:center;">
          <div style="font-weight:700;font-size:14px;">📚 泡泡自选世界书 <span class="nnps-badge accent" id="nnps-bwb-cnt">已挂 ${(uiState.bubbleSelectedWbEntries || []).length} 条 · 约 ${(uiState.bubbleSelectedWbEntries || []).reduce((s, e) => s + (e.tokens || 0), 0)} tok</span></div>
          <button type="button" class="nnps-btn sm" id="nnps-bwb-close">✕</button>
        </div>
        <div class="nnps-muted" style="font-size:11.5px;">默认仅自动挂载当前角色绑定书，绝不自动读全局；此处可手动勾选任意世界书条目（含 🌐 全局启用）直接传给泡泡回答。</div>
        <div class="nnps-row" style="gap:6px;flex-wrap:wrap;">
          <button type="button" class="nnps-btn sm primary" id="nnps-bwb-sync">⚡ 一键同步工坊已选条目 (${uiState.selectedWbEntries.length})</button>
          <button type="button" class="nnps-btn sm danger" id="nnps-bwb-clear">🧹 清空自选</button>
          <button type="button" class="nnps-btn sm" id="nnps-bwb-refresh">🔄 刷新书目</button>
        </div>
        <div class="nnps-grid-2" style="min-height:0;flex:1;">
          <div style="display:flex;flex-direction:column;gap:6px;min-width:0;">
            <input class="nnps-input" id="nnps-bwb-book-kw" placeholder="🔍 搜索世界书..." />
            <div class="nnps-wb-list" id="nnps-bwb-books" style="max-height:42dvh;">${getBookRowsHtml()}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;min-width:0;">
            <div class="nnps-label" id="nnps-bwb-active-label" style="margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${activeBook ? `条目：${escHtml(activeBook)}` : '点击左侧世界书'}</div>
            <input class="nnps-input" id="nnps-bwb-entry-kw" placeholder="🔍 搜索条目标题或正文..." />
            <div class="nnps-wb-list" id="nnps-bwb-entries" style="max-height:42dvh;">${getEntryRowsHtml()}</div>
          </div>
        </div>
        <div class="nnps-row" style="justify-content:flex-end;">
          <button type="button" class="nnps-btn primary" id="nnps-bwb-done">完成</button>
        </div>
      </div>
    `;
    overlayEl.appendChild(mask);
    bindBookClicks();
    bindEntryChecks();

    mask.querySelector('#nnps-bwb-close').onclick = close;
    mask.querySelector('#nnps-bwb-done').onclick = close;
    mask.querySelector('#nnps-bwb-sync').onclick = () => {
      uiState.bubbleSelectedWbEntries = (uiState.selectedWbEntries || []).map(x => Object.assign({}, x));
      const eList = mask.querySelector('#nnps-bwb-entries');
      if (eList) {
        const st = eList.scrollTop;
        eList.innerHTML = getEntryRowsHtml();
        bindEntryChecks();
        eList.scrollTop = st;
      }
      updateHeaderCount();
      showToast(`已同步工坊 ${uiState.bubbleSelectedWbEntries.length} 条世界书到泡泡`, 'success');
    };
    mask.querySelector('#nnps-bwb-clear').onclick = () => {
      uiState.bubbleSelectedWbEntries = [];
      const eList = mask.querySelector('#nnps-bwb-entries');
      if (eList) {
        const st = eList.scrollTop;
        eList.innerHTML = getEntryRowsHtml();
        bindEntryChecks();
        eList.scrollTop = st;
      }
      updateHeaderCount();
      showToast('已清空泡泡自选世界书', 'success');
    };
    mask.querySelector('#nnps-bwb-refresh').onclick = async () => {
      uiState.wbList = await listWorldbooksPrioritized();
      uiState.wbEntriesCache = {};
      uiState.wbLoaded = true;
      if (activeBook) uiState.wbEntriesCache[activeBook] = await fetchWorldbookEntries(activeBook);
      const bList = mask.querySelector('#nnps-bwb-books');
      if (bList) { bList.innerHTML = getBookRowsHtml(); bindBookClicks(); }
      const eList = mask.querySelector('#nnps-bwb-entries');
      if (eList) { eList.innerHTML = getEntryRowsHtml(); bindEntryChecks(); }
      showToast('世界书列表已刷新', 'success');
    };
    mask.querySelector('#nnps-bwb-book-kw').oninput = (e) => {
      bookKw = e.target.value;
      const bList = mask.querySelector('#nnps-bwb-books');
      if (bList) { bList.innerHTML = getBookRowsHtml(); bindBookClicks(); }
    };
    mask.querySelector('#nnps-bwb-entry-kw').oninput = (e) => {
      entryKw = e.target.value;
      const eList = mask.querySelector('#nnps-bwb-entries');
      if (eList) { eList.innerHTML = getEntryRowsHtml(); bindEntryChecks(); }
    };
  }

  function openConfirmClearAllHistoryModal() {
    if (!overlayEl) return;
    const mask = DOC.createElement('div');
    mask.className = 'nnps-subdialog-mask';
    mask.style.zIndex = '99998';
    const close = () => mask.remove();
    mask.onclick = (e) => { if (e.target === mask) close(); };
    mask.innerHTML = `
      <div class="nnps-subdialog" style="width:min(360px,92vw);display:flex;flex-direction:column;gap:12px;">
        <div style="font-weight:700;font-size:15px;">🗑️ 确认清空全部历史？</div>
        <div class="nnps-muted" style="font-size:12.5px;line-height:1.55;">
          即将清空全部 <b>${historyList.length}</b> 条历史生成记录（<b>包含已置顶记录</b>），清空后不可恢复。确定继续吗？
        </div>
        <div class="nnps-row" style="justify-content:flex-end;gap:8px;">
          <button type="button" class="nnps-btn" id="nnps-cah-cancel">取消</button>
          <button type="button" class="nnps-btn danger" id="nnps-cah-confirm">🗑️ 确认全部清空</button>
        </div>
      </div>
    `;
    overlayEl.appendChild(mask);
    mask.querySelector('#nnps-cah-cancel').onclick = close;
    mask.querySelector('#nnps-cah-confirm').onclick = () => {
      historyList = [];
      uiState.historyDiffOpen = false;
      uiState.historyDiffIdA = '';
      uiState.historyDiffIdB = '';
      saveHistory();
      close();
      showToast('已清空全部历史记录', 'success');
      renderModal();
    };
  }

  function bindChatRoomEvents(modal) {
    const backBtn = modal.querySelector('#nnps-cr-back');
    if (backBtn) backBtn.onclick = () => { uiState.chatRoomOpen = false; uiState.activeTab = 'generate'; uiState.editingMsgIdx = -1; renderModal(); };
    const stopBtn = modal.querySelector('#nnps-stop-btn');
    if (stopBtn) stopBtn.onclick = () => { stopCurrentGeneration(); uiState.isGenerating = false; showToast('已停止生成'); renderModal(); };

    const wbPickBtn = modal.querySelector('#nnps-cr-wb-pick');
    if (wbPickBtn) wbPickBtn.onclick = () => openBubbleWbPickerModal();
    const mFree = modal.querySelector('#nnps-cr-mode-free');
    if (mFree) mFree.onclick = () => { uiState.bubbleMode = 'free'; saveBubbleSessionsState(); renderModal(); };
    const mInt = modal.querySelector('#nnps-cr-mode-int');
    if (mInt) mInt.onclick = () => { uiState.bubbleMode = 'interview'; saveBubbleSessionsState(); renderModal(); };

    const togTools = modal.querySelector('#nnps-cr-toggle-tools');
    if (togTools) togTools.onclick = () => { uiState.chatToolsOpen = !uiState.chatToolsOpen; renderModal(); };
    const sesSel = modal.querySelector('#nnps-cr-session-sel');
    if (sesSel) sesSel.onchange = () => switchBubbleSession(sesSel.value);
    const sesNew = modal.querySelector('#nnps-cr-session-new');
    if (sesNew) sesNew.onclick = () => createNewBubbleSessionAndSwitch();
    const sesRen = modal.querySelector('#nnps-cr-session-rename');
    if (sesRen) sesRen.onclick = () => renameActiveBubbleSession();
    const sesDel = modal.querySelector('#nnps-cr-session-del');
    if (sesDel) sesDel.onclick = () => deleteActiveBubbleSession();

    const cycHc = modal.querySelector('#nnps-cr-cycle-hc');
    if (cycHc) cycHc.onclick = () => {
      const order = ['strict', 'light', 'free'];
      const cur = store.prefs.headcanonMode || 'strict';
      store.prefs.headcanonMode = order[(order.indexOf(cur) + 1) % order.length];
      saveStore(); renderModal();
    };
    modal.querySelectorAll('[data-tonetag]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-tonetag');
        const list = Array.isArray(store.prefs.toneTags) ? [...store.prefs.toneTags] : [];
        const i = list.indexOf(id);
        if (i >= 0) list.splice(i, 1); else list.push(id);
        store.prefs.toneTags = list;
        store.prefs.edgeBoost = list.includes('wicked');
        saveStore(); renderModal();
      };
    });

    const clrMemo = modal.querySelector('#nnps-cr-clear-memo');
    if (clrMemo) clrMemo.onclick = () => { uiState.chatMemo = ''; saveBubbleSessionsState(); renderModal(); };
    const compBtn = modal.querySelector('#nnps-cr-compress');
    if (compBtn) compBtn.onclick = async () => { await compressBubbleHistory(); saveBubbleSessionsState(); };

    const clrBtn = modal.querySelector('#nnps-interview-clear');
    if (clrBtn) clrBtn.onclick = () => {
      uiState.interviewHistory = [];
      uiState.interviewReplyText = '';
      uiState.chatMemo = '';
      uiState.editingMsgIdx = -1;
      saveBubbleSessionsState();
      renderModal();
    };

    const finBtn = modal.querySelector('#nnps-interview-finalize');
    if (finBtn) finBtn.onclick = () => {
      const crIn = modal.querySelector('#nnps-cr-input');
      const pending = (crIn ? crIn.value : uiState.interviewReplyText || '').trim();
      if (pending) {
        uiState.interviewHistory.push({ role: 'user', text: pending });
        uiState.interviewReplyText = '';
      }
      uiState.chatRoomOpen = false;
      uiState.activeTab = 'generate';
      uiState.editingMsgIdx = -1;
      runGeneration(null);
    };

    const attachBtn = modal.querySelector('#nnps-cr-attach-ctx');
    if (attachBtn) attachBtn.onclick = () => {
      const parts = [];
      if (uiState.optimizeSourceText && uiState.optimizeSourceText.trim()) {
        parts.push('【当前待改设定】\n' + uiState.optimizeSourceText.trim());
      }
      if (uiState.selectedWbEntries && uiState.selectedWbEntries.length) {
        parts.push('【已选世界书条目】\n' + uiState.selectedWbEntries.map(e => `--- [${e.book} / ${e.name}] ---\n${e.content}`).join('\n\n'));
      }
      if (!parts.length) {
        const ch = getCurrentCharacterInfo();
        if (ch && ch.description) parts.push(`【当前角色卡：${ch.name}】\n${formatCharMainPersonaText(ch)}`);
      }
      if (!parts.length) return showToast('目前表单里没有选中的世界书或人设可带入哦～', 'error');
      const merged = (uiState.interviewReplyText ? uiState.interviewReplyText + '\n\n' : '') + parts.join('\n\n');
      uiState.interviewReplyText = merged;
      showToast('已带入当前设定/世界书到输入框，直接告诉泡泡怎么改即可～', 'success');
      renderModal();
    };

    const doToggleMount = () => {
      store.bubbleAutoMountChar = store.bubbleAutoMountChar === false;
      saveStore();
      showToast(store.bubbleAutoMountChar ? '已开启泡泡自动后台读取角色主设与世界书' : '已关闭泡泡后台挂载');
      renderModal();
    };
    const quickMount = modal.querySelector('#nnps-cr-quick-mount');
    if (quickMount) quickMount.onclick = doToggleMount;
    const togMount = modal.querySelector('#nnps-cr-toggle-mount');
    if (togMount) togMount.onclick = doToggleMount;
    const reloadCharBtn = modal.querySelector('#nnps-cr-reload-char');
    if (reloadCharBtn) reloadCharBtn.onclick = async () => {
      store.bubbleAutoMountChar = true;
      saveStore();
      await loadCurrentCharacterIntoStudio({ silent: false, fromAuto: true, force: true });
      renderModal();
    };
    const editBpQuick = modal.querySelector('#nnps-cr-edit-bp');
    if (editBpQuick) editBpQuick.onclick = () => openBubblePromptEditorModal();
    const bpSel = modal.querySelector('#nnps-cr-bp-sel');
    if (bpSel) bpSel.onchange = () => {
      store.activeBubblePromptId = bpSel.value;
      saveStore();
      renderModal();
    };
    const bpEditBtn = modal.querySelector('#nnps-cr-bp-edit-btn');
    if (bpEditBtn) bpEditBtn.onclick = () => openBubblePromptEditorModal();

    const crIn = modal.querySelector('#nnps-cr-input');
    if (crIn) {
      const autoResizeCr = () => {
        crIn.style.height = 'auto';
        crIn.style.height = Math.max(88, Math.min(220, crIn.scrollHeight)) + 'px';
      };
      autoResizeCr();
      crIn.oninput = () => {
        uiState.interviewReplyText = crIn.value;
        autoResizeCr();
      };
    }
    const crBigInBtn = modal.querySelector('#nnps-cr-big-input');
    if (crBigInBtn) crBigInBtn.onclick = () => {
      openTextPreviewModal({
        title: '大窗编辑要发给泡泡的内容',
        text: uiState.interviewReplyText || '',
        readonly: false,
        onSave: (val) => {
          uiState.interviewReplyText = val;
          renderModal();
        }
      });
    };
    const sendBtn = modal.querySelector('#nnps-cr-send');
    if (sendBtn) sendBtn.onclick = () => runInterviewRound();

    const wbFmtBtn = modal.querySelector('#nnps-cr-wb-format');
    if (wbFmtBtn) {
      wbFmtBtn.onclick = () => {
        if (uiState.isGenerating) return showToast('泡泡正在回复中，请稍候', 'warning');
        if (uiState.bubbleMode !== 'free') {
          uiState.bubbleMode = 'free';
          saveBubbleSessionsState();
        }
        const typed = (uiState.interviewReplyText || '').trim();
        const fmtDirective = '【强制输出要求】请输出可直接导入酒馆的世界书条目（不改原意、不乱扩写）。单条必须在最开头严格输出 ===WB_META===（包含 TITLE / LIGHT / KEYS / POSITION / ROLE / DEPTH / ORDER，其中 KEYS 必填3~8个精准触发词，绿灯禁填{{user}}/{{char}}或泛词）和 ===WB_CONTENT===；若拆成多条，每条用 ===ENTRY_START=== 和 ===ENTRY_END=== 包裹。';
        const promptToSend = typed
          ? `${typed}\n\n${fmtDirective}`
          : `请把我们刚才聊定（或上一条）的内容整理成可直接导入的世界书条目。\n${fmtDirective}`;
        uiState.interviewReplyText = '';
        runInterviewRound(promptToSend);
      };
    }

    const autoPlanCrBtn = modal.querySelector('#nnps-cr-auto-plan');
    if (autoPlanCrBtn) {
      autoPlanCrBtn.onclick = () => {
        if (uiState.isGenerating) return showToast('泡泡正在回复中，请稍候', 'warning');
        if (uiState.bubbleMode !== 'free') {
          uiState.bubbleMode = 'free';
          saveBubbleSessionsState();
        }
        const typed = (uiState.interviewReplyText || '').trim();
        const planDirective = '【🧩 想法自动分条拆写指令】请通读以上想法，自主规划拆分成合理的多张卡片（通常 2～8 条），合理分工不要重复：核心设定分别写进 {{user}} 人设 / {{char}} 角色卡主设，配角 NPC / 地点 / 专项背景 / 过往事件拆成独立世界书条目。每条必须严格用 ===ENTRY_START=== 和 ===ENTRY_END=== 包裹，并在首行标明 DEST: user_persona / char_card / worldbook（worldbook 条目必填 TITLE / LIGHT / KEYS / POSITION / ROLE / DEPTH / ORDER，绿灯禁填 {{user}}/{{char}} 或泛词），正文写在 CONTENT: 之后。';
        const promptToSend = typed
          ? `${typed}\n\n${planDirective}`
          : `请把我们刚才聊定的内容按「人设 + 角色卡 + 多条独立世界书」自动规划分条出稿。\n${planDirective}`;
        uiState.interviewReplyText = '';
        runInterviewRound(promptToSend);
      };
    }

    const oocPlayBtn = modal.querySelector('#nnps-cr-ooc-play');
    if (oocPlayBtn) {
      oocPlayBtn.onclick = () => {
        if (uiState.isGenerating) return showToast('泡泡正在回复中，请稍候', 'warning');
        if (uiState.bubbleMode !== 'free') {
          uiState.bubbleMode = 'free';
          saveBubbleSessionsState();
        }
        const sceneHint = (uiState.interviewReplyText || '').trim();
        const oocPrompt = sceneHint
          ? `【🎭 试戏查 OOC】请基于当前后台挂载的角色主设定与世界书（或刚聊定的最新设定），按这个场景试演一段 180～250 字的短互动：${sceneHint}\n要求：严格贴合人物性格、说话口吻和细节习惯；尊重女性 {{user}} 主体性，绝不代演 {{user}} 的台词、动作和心理；自然说人话，禁用 AI 油腻套话与过度扩写。`
          : '【🎭 试戏查 OOC】请基于当前后台挂载的角色主设定与世界书（或刚聊定的最新设定），随机挑一个贴合人设的日常小切面（如日常嘴硬、轻微吃醋或独处对话），试演一段 180～250 字的短互动。\n要求：严格贴合人物性格与口吻；尊重女性 {{user}} 主体性，绝不代演 {{user}} 的台词、动作和心理；自然说人话，禁用 AI 油腻套话与过度扩写。';
        uiState.interviewReplyText = '';
        runInterviewRound(oocPrompt);
      };
    }

    modal.querySelectorAll('[data-crquick]').forEach(btn => {
      btn.onclick = () => runInterviewRound(btn.getAttribute('data-crquick'));
    });

    const crPhrasesBtn = modal.querySelector('#nnps-cr-phrases-btn');
    if (crPhrasesBtn) crPhrasesBtn.onclick = () => openCustomPhrasesModal('bubble', (uiState.interviewReplyText || '').trim());
    modal.querySelectorAll('[data-crphrase]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-crphrase');
        const hit = (store.customPhrases || []).find(x => x.id === id);
        if (hit) insertCustomPhraseIntoTarget(hit.text, 'bubble');
      };
    });

    const regenLast = modal.querySelector('#nnps-cr-regen-last');
    if (regenLast) regenLast.onclick = () => {
      if (uiState.interviewHistory.length && uiState.interviewHistory[uiState.interviewHistory.length - 1].role === 'ai') {
        uiState.interviewHistory.pop();
        runInterviewRound('', true);
      }
    };
    modal.querySelectorAll('[data-crpin]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-crpin'));
        if (uiState.interviewHistory[idx]) {
          uiState.interviewHistory[idx].pinned = !uiState.interviewHistory[idx].pinned;
          saveBubbleSessionsState();
          renderModal();
        }
      };
    });
    modal.querySelectorAll('[data-crbagu]').forEach(btn => {
      btn.onclick = () => {
        const m = uiState.interviewHistory[Number(btn.getAttribute('data-crbagu'))];
        if (!m || !m.text) return;
        openBaguReportModal(m.text, (report) => {
          runInterviewRound(`请对照下面这份八股体检报告，帮我把你上一条回复里的这些问题全部洗干净，保留原有设定和细节：\n${report.summaryText}`);
        });
      };
    });
    modal.querySelectorAll('[data-crcopy]').forEach(btn => {
      btn.onclick = async () => {
        const m = uiState.interviewHistory[Number(btn.getAttribute('data-crcopy'))];
        if (!m) return;
        const ok = await copyText(m.text || '');
        showToast(ok ? '已复制泡泡回复' : '复制失败', ok ? 'success' : 'error');
      };
    });
    modal.querySelectorAll('[data-crtoout]').forEach(btn => {
      btn.onclick = () => {
        const m = uiState.interviewHistory[Number(btn.getAttribute('data-crtoout'))];
        if (!m) return;
        const parsed = extractBubbleWbItems(m.text || '');
        if (parsed.kind === 'batch') {
          uiState.batchEntries = parsed.items;
          uiState.singleWbMeta = null;
          uiState.outputText = m.text || '';
        } else if (parsed.kind === 'single') {
          uiState.batchEntries = [];
          uiState.singleWbMeta = parsed.meta;
          uiState.outputText = parsed.content;
        } else {
          uiState.batchEntries = [];
          uiState.singleWbMeta = parsed.meta;
          uiState.outputText = m.text || '';
        }
        uiState.chatRoomOpen = false;
        uiState.activeTab = 'generate';
        showToast('已填入结果区并自动提取标题/蓝绿灯，可直接写回或导出', 'success');
        renderModal();
      };
    });
    modal.querySelectorAll('[data-crloadcards]').forEach(btn => {
      btn.onclick = () => {
        const m = uiState.interviewHistory[Number(btn.getAttribute('data-crloadcards'))];
        if (!m) return;
        const parsed = extractBubbleWbItems(m.text || '');
        if (!parsed.items || !parsed.items.length) return showToast('未识别到可载入的分条卡片', 'error');
        uiState.batchEntries = parsed.items.map((it, idx) => ({
          id: it.id || ('be_' + Date.now() + '_' + idx),
          selected: true,
          expanded: false,
          dest: it.dest || 'worldbook',
          title: it.title || `生成条目 ${idx + 1}`,
          keys: it.keys || '',
          keysCleaned: Array.isArray(it.keysCleaned) ? it.keysCleaned : [],
          light: it.light || 'blue',
          position: it.position || 'before_character_definition',
          role: it.role || 'system',
          depth: Number.isFinite(Number(it.depth)) ? Number(it.depth) : 4,
          order: Number.isFinite(Number(it.order)) ? Number(it.order) : (100 + idx * 10),
          content: it.content || ''
        }));
        uiState.outputText = m.text || '';
        uiState.chatRoomOpen = false;
        uiState.activeTab = 'generate';
        uiState.focusOutput = true;
        showToast(`已载入 ${uiState.batchEntries.length} 张分条卡片，可按归属一键写入！`, 'success');
        renderModal();
      };
    });
    modal.querySelectorAll('[data-crwritewb]').forEach(btn => {
      btn.onclick = () => {
        const m = uiState.interviewHistory[Number(btn.getAttribute('data-crwritewb'))];
        if (!m) return;
        const parsed = extractBubbleWbItems(m.text || '');
        const wbItems = (parsed.items || []).filter(it => (it.dest || 'worldbook') === 'worldbook');
        if (!wbItems.length) {
          return showToast('这条回复里全是人设/角色卡，请点「🧩 载入分条卡片写入」按归属写入哦～', 'warning');
        }
        if (parsed.kind === 'batch') {
          openWriteWorldbookDialog(wbItems);
        } else {
          uiState.singleWbMeta = parsed.meta;
          uiState.outputText = parsed.content;
          openWriteWorldbookDialog(wbItems);
        }
      };
    });
    modal.querySelectorAll('[data-crdel]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-crdel'));
        uiState.interviewHistory.splice(idx, 1);
        uiState.editingMsgIdx = -1;
        saveBubbleSessionsState();
        renderModal();
      };
    });
    modal.querySelectorAll('[data-credt]').forEach(btn => {
      btn.onclick = () => {
        uiState.editingMsgIdx = Number(btn.getAttribute('data-credt'));
        renderModal();
      };
    });
    const edCancel = modal.querySelector('#nnps-cr-edit-cancel');
    if (edCancel) edCancel.onclick = () => { uiState.editingMsgIdx = -1; renderModal(); };
    const edSave = modal.querySelector('#nnps-cr-edit-save');
    if (edSave) edSave.onclick = () => {
      const idx = Number(edSave.getAttribute('data-crsave'));
      const ta = modal.querySelector('#nnps-cr-edit-ta');
      if (ta && uiState.interviewHistory[idx]) uiState.interviewHistory[idx].text = ta.value;
      uiState.editingMsgIdx = -1;
      saveBubbleSessionsState();
      renderModal();
    };
  }

  function bindGenerateEvents(modal) {
    const detLoad = modal.querySelector('#nnps-detect-load-char');
    if (detLoad) detLoad.onclick = () => loadCurrentCharacterIntoStudio();
    const detBl = modal.querySelector('#nnps-detect-blacklist-char');
    if (detBl) detBl.onclick = () => {
      const nm = uiState.detectedChar && uiState.detectedChar.name;
      if (!nm) return;
      store.charAutoBlacklist = Array.from(new Set([...(store.charAutoBlacklist || []), nm]));
      uiState.detectedChar = null;
      saveStore();
      renderModal();
      showToast(`已将「${nm}」加入自动识别黑名单`, 'success');
    };
    const detDis = modal.querySelector('#nnps-detect-dismiss');
    if (detDis) detDis.onclick = () => {
      if (uiState.detectedChar) uiState.detectedChar.dismissed = true;
      renderModal();
    };
    modal.querySelectorAll('[data-target]').forEach(btn => {
      btn.onclick = async () => {
        uiState.targetType = btn.getAttribute('data-target');
        if (uiState.targetType === 'user' || uiState.targetType === 'worldbook') uiState.moreTargetsOpen = false;
        if (uiState.targetType === 'custom_char' && (store.prefs.userBoundary || 'no_bond') === 'no_bond') {
          store.prefs.userBoundary = 'with_bond';
          saveStore();
        }
        if (uiState.targetType === 'worldbook' && !uiState.wbLoaded) {
          uiState.wbList = await listWorldbooksPrioritized();
          uiState.wbLoaded = true;
        }
        renderModal();
      };
    });
    modal.querySelectorAll('[data-action]').forEach(btn => {
      btn.onclick = () => {
        uiState.actionMode = btn.getAttribute('data-action');
        if (uiState.actionMode === 'interview') uiState.chatRoomOpen = true;
        renderModal();
      };
    });
    modal.querySelectorAll('[data-wbtask]').forEach(btn => {
      btn.onclick = () => { uiState.wbTaskMode = btn.getAttribute('data-wbtask'); renderModal(); };
    });
    modal.querySelectorAll('[data-auditmode]').forEach(btn => {
      btn.onclick = () => { uiState.auditMode = btn.getAttribute('data-auditmode'); renderModal(); };
    });

    const bindVal = (sel, fn) => { const el = modal.querySelector(sel); if (el) el.onchange = () => fn(el.value); };
    const bindIn = (sel, fn) => { const el = modal.querySelector(sel); if (el) el.oninput = () => fn(el.value); };

    bindVal('#nnps-format-sel', v => { store.prefs.format = v; saveStore(); renderModal(); });
    bindIn('#nnps-custom-format-ta', v => {
      store.prefs.customFormatText = v;
      if (store.activeCustomFormatId) {
        const cf = (store.customFormats || []).find(x => x.id === store.activeCustomFormatId);
        if (cf) cf.text = v;
      }
      saveStore();
    });
    bindVal('#nnps-custom-fmt-sel', id => {
      store.activeCustomFormatId = id;
      const cf = (store.customFormats || []).find(x => x.id === id);
      if (cf) store.prefs.customFormatText = cf.text;
      saveStore();
      renderModal();
    });
    const newFmtBtn = modal.querySelector('#nnps-new-fmt');
    if (newFmtBtn) newFmtBtn.onclick = () => {
      const txt = String(store.prefs.customFormatText || '').trim();
      if (!txt) return showToast('请先在下方填写自定义格式要求或范例骨架', 'error');
      const name = (WIN.prompt('给这套自定义格式起个名字：', `自定义格式 ${(store.customFormats || []).length + 1}`) || '').trim();
      if (!name) return;
      const id = 'cfmt_' + Date.now();
      store.customFormats = store.customFormats || [];
      store.customFormats.push({ id, name, text: txt });
      store.activeCustomFormatId = id;
      saveStore();
      showToast(`已保存格式模板「${name}」`, 'success');
      renderModal();
    };
    const delFmtBtn = modal.querySelector('#nnps-del-fmt');
    if (delFmtBtn) delFmtBtn.onclick = () => {
      if (!store.activeCustomFormatId) return;
      store.customFormats = (store.customFormats || []).filter(x => x.id !== store.activeCustomFormatId);
      store.activeCustomFormatId = '';
      saveStore();
      showToast('已删除该自定义格式模板');
      renderModal();
    };

    // 一键快捷场景预设
    modal.querySelectorAll('[data-applyscene]').forEach(btn => {
      btn.onclick = () => {
        const sp = (store.scenePresets || []).find(x => x.id === btn.getAttribute('data-applyscene'));
        if (!sp || !sp.config) return;
        const c = sp.config;
        if (c.targetType) uiState.targetType = c.targetType;
        if (c.actionMode) uiState.actionMode = c.actionMode;
        if (c.wbTaskMode) uiState.wbTaskMode = c.wbTaskMode;
        if (c.format) store.prefs.format = c.format;
        if (c.batchCount) store.prefs.batchCount = c.batchCount;
        if (c.wbLightPref) store.prefs.wbLightPref = c.wbLightPref;
        if (c.defaultCharGender !== undefined) store.prefs.defaultCharGender = c.defaultCharGender;
        if (c.bannedSetId) {
          const b = store.bannedSets.find(x => x.id === c.bannedSetId);
          if (b) { store.activeBannedSetId = b.id; store.prefs.bannedWords = b.words; }
        }
        saveStore();
        showToast(`已切换场景「${sp.name}」`, 'success');
        renderModal();
      };
    });
    modal.querySelectorAll('[data-delscene]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-delscene');
        store.scenePresets = (store.scenePresets || []).filter(x => x.id !== id || x.builtin);
        saveStore();
        showToast('已删除该自定义场景');
        renderModal();
      };
    });
    const saveSceneBtn = modal.querySelector('#nnps-save-scene');
    if (saveSceneBtn) saveSceneBtn.onclick = () => {
      const name = (WIN.prompt('给当前快捷场景起个名字（如：写现代闺蜜 / 世界书扩写）：', `我的场景 ${(store.scenePresets || []).length + 1}`) || '').trim();
      if (!name) return;
      store.scenePresets = store.scenePresets || [];
      store.scenePresets.push({
        id: 'scene_' + Date.now(),
        name,
        builtin: false,
        config: {
          targetType: uiState.targetType,
          actionMode: uiState.actionMode,
          wbTaskMode: uiState.wbTaskMode,
          format: store.prefs.format,
          batchCount: store.prefs.batchCount,
          wbLightPref: store.prefs.wbLightPref,
          defaultCharGender: store.prefs.defaultCharGender,
          bannedSetId: store.activeBannedSetId
        }
      });
      saveStore();
      showToast(`已保存快捷场景「${name}」`, 'success');
      renderModal();
    };
    modal.querySelectorAll('[data-pickprompt]').forEach(btn => {
      btn.onclick = () => {
        store.activePromptId = btn.getAttribute('data-pickprompt');
        saveStore();
        renderModal();
      };
    });
    bindVal('#nnps-pronoun-sel', v => { store.prefs.userPronoun = v; saveStore(); });
    const toggleMoreTargetsBtn = modal.querySelector('#nnps-toggle-more-targets');
    if (toggleMoreTargetsBtn) toggleMoreTargetsBtn.onclick = () => { uiState.moreTargetsOpen = !uiState.moreTargetsOpen; renderModal(); };
    const advDetails = modal.querySelector('#nnps-advanced-details');
    if (advDetails) advDetails.addEventListener('toggle', () => { uiState.card2Expanded = advDetails.open; });
    modal.querySelectorAll('[data-aptarget]').forEach(chk => {
      chk.onchange = () => {
        const k = chk.getAttribute('data-aptarget');
        if (!uiState.autoPlanTargets) uiState.autoPlanTargets = { user_persona: true, char_card: true, worldbook: true };
        uiState.autoPlanTargets[k] = chk.checked;
        if (!uiState.autoPlanTargets.user_persona && !uiState.autoPlanTargets.char_card && !uiState.autoPlanTargets.worldbook) {
          uiState.autoPlanTargets[k] = true;
          chk.checked = true;
          showToast('请至少保留一种允许产出的类型～', 'warning');
        }
      };
    });
    modal.querySelectorAll('[data-batchquick]').forEach(btn => {
      btn.onclick = () => {
        const raw = btn.getAttribute('data-batchquick');
        store.prefs.batchCount = raw === 'auto' ? 'auto' : Math.min(10, Math.max(1, Number(raw) || 1));
        uiState.batchCustomOpen = false;
        saveStore();
        renderModal();
      };
    });
    const batchCustomToggle = modal.querySelector('#nnps-batch-custom-toggle');
    if (batchCustomToggle) {
      batchCustomToggle.onclick = () => {
        uiState.batchCustomOpen = !uiState.batchCustomOpen;
        renderModal();
        const inp = overlayEl && overlayEl.querySelector('#nnps-batch-custom');
        if (inp) inp.focus();
      };
    }
    const batchCustomIn = modal.querySelector('#nnps-batch-custom');
    if (batchCustomIn) {
      batchCustomIn.onchange = () => {
        const val = Math.min(10, Math.max(1, parseInt(batchCustomIn.value, 10) || 1));
        store.prefs.batchCount = val;
        batchCustomIn.value = String(val);
        saveStore();
        renderModal();
      };
    }
    bindVal('#nnps-charref-sel', v => { store.prefs.charRefMode = v; saveStore(); });
    bindVal('#nnps-boundary-sel', v => { store.prefs.userBoundary = v; saveStore(); });
    const toggleUref = modal.querySelector('#nnps-toggle-uref');
    if (toggleUref) toggleUref.onclick = () => { uiState.userRefOpen = !uiState.userRefOpen; renderModal(); };
    const clearUref = modal.querySelector('#nnps-clear-uref');
    if (clearUref) clearUref.onclick = () => { uiState.selectedRefPersonaKeys = []; renderModal(); };
    modal.querySelectorAll('[data-urefmode]').forEach(btn => {
      btn.onclick = () => { uiState.userRefMode = btn.getAttribute('data-urefmode'); renderModal(); };
    });
    bindIn('#nnps-must-keep-in', v => { store.prefs.mustKeepFields = v; saveStore(); });
    modal.querySelectorAll('[data-keepquick]').forEach(btn => {
      btn.onclick = () => {
        const tag = btn.getAttribute('data-keepquick');
        const cur = String(store.prefs.mustKeepFields || '').split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
        if (!cur.includes(tag)) cur.push(tag);
        store.prefs.mustKeepFields = cur.join(', ');
        saveStore();
        renderModal();
      };
    });
    const bindUrefChecks = () => {
      modal.querySelectorAll('[data-urefchk]').forEach(chk => {
        chk.onchange = () => {
          const k = chk.getAttribute('data-urefchk');
          const idx = uiState.selectedRefPersonaKeys.indexOf(k);
          if (chk.checked && idx < 0) uiState.selectedRefPersonaKeys.push(k);
          else if (!chk.checked && idx >= 0) uiState.selectedRefPersonaKeys.splice(idx, 1);
          renderModal();
        };
      });
    };
    bindUrefChecks();
    const urefSearch = modal.querySelector('#nnps-uref-search');
    if (urefSearch) urefSearch.oninput = () => {
      uiState.userRefSearch = urefSearch.value;
      const listEl = modal.querySelector('#nnps-uref-list');
      if (listEl) {
        listEl.innerHTML = renderUserRefItemsHtml(getUserPersonas());
        bindUrefChecks();
      }
    };
    bindVal('#nnps-char-gender-sel', v => { store.prefs.defaultCharGender = v; saveStore(); });
    bindVal('#nnps-wblight-pref-sel', v => { store.prefs.wbLightPref = v; saveStore(); });
    bindVal('#nnps-conquest-sel', v => { store.prefs.conquestDifficulty = v; saveStore(); });
    bindVal('#nnps-greet-pov-sel', v => { store.prefs.greetingUserPov = v; saveStore(); });
    const autoPlaceChk = modal.querySelector('#nnps-wb-autoplace-chk');
    if (autoPlaceChk) autoPlaceChk.onchange = () => { store.prefs.wbAutoPlacement = autoPlaceChk.checked; saveStore(); };
    const copyErrBtn = modal.querySelector('#nnps-copy-err-btn');
    if (copyErrBtn) copyErrBtn.onclick = async () => {
      if (!uiState.lastError) return;
      const ok = await copyText(uiState.lastError.rawDetail);
      showToast(ok ? '报错详情已复制（Key 已自动打码）' : '复制失败', ok ? 'success' : 'error');
    };
    const dismissErrBtn = modal.querySelector('#nnps-dismiss-err-btn');
    if (dismissErrBtn) dismissErrBtn.onclick = () => { uiState.lastError = null; renderModal(); };
    bindVal('#nnps-usertpl-sel', v => { uiState.selectedUserTemplate = v; store.prefs.userTemplateKey = v; saveStore(); });
    bindVal('#nnps-chardepth-sel', v => { store.prefs.charDepth = v; saveStore(); });
    bindIn('#nnps-target-tokens', v => { store.prefs.targetTokens = v; saveStore(); });
    bindIn('#nnps-custom-flavor', v => { uiState.customFlavor = v; });
    const goBannedTabBtn = modal.querySelector('#nnps-go-banned-tab');
    if (goBannedTabBtn) goBannedTabBtn.onclick = () => {
      uiState.activeTab = 'banned';
      uiState.chatRoomOpen = false;
      if (store.rememberLastView) { store.lastActiveTab = 'banned'; saveStore(); }
      renderModal();
    };
    bindIn('#nnps-partial-scope', v => { uiState.partialEditScope = v; });
    bindIn('#nnps-opt-source', v => { uiState.optimizeSourceText = v; });
    bindIn('#nnps-audit-source', v => { uiState.auditSourceText = v; });
    bindIn('#nnps-rand-gender', v => { uiState.randomGender = v; });
    bindIn('#nnps-rand-era', v => { uiState.randomEra = v; });
    bindIn('#nnps-user-input', v => { uiState.userInputText = v; });

    const openPhrasesBtn = modal.querySelector('#nnps-open-phrases-btn');
    if (openPhrasesBtn) openPhrasesBtn.onclick = () => openCustomPhrasesModal('generate');
    const saveCurPhraseBtn = modal.querySelector('#nnps-save-cur-phrase-btn');
    if (saveCurPhraseBtn) saveCurPhraseBtn.onclick = () => {
      const curTxt = String(uiState.userInputText || '').trim();
      if (!curTxt) return showToast('输入框还是空的，先写一句再保存吧～', 'error');
      openCustomPhrasesModal('generate', curTxt);
    };
    modal.querySelectorAll('[data-insert-phrase]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-insert-phrase');
        const hit = (store.customPhrases || []).find(x => x.id === id);
        if (hit) insertCustomPhraseIntoTarget(hit.text, 'generate');
      };
    });



    modal.querySelectorAll('[data-charmod]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-charmod');
        if (id === 'main') return;
        const i = uiState.selectedCharModules.indexOf(id);
        if (i >= 0) uiState.selectedCharModules.splice(i, 1); else uiState.selectedCharModules.push(id);
        renderModal();
      };
    });
    modal.querySelectorAll('[data-worldmod]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-worldmod');
        if (id === 'core') return;
        const i = uiState.selectedWorldModules.indexOf(id);
        if (i >= 0) uiState.selectedWorldModules.splice(i, 1); else uiState.selectedWorldModules.push(id);
        renderModal();
      };
    });
    modal.querySelectorAll('[data-flavor]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-flavor');
        const i = uiState.selectedFlavors.indexOf(id);
        if (i >= 0) uiState.selectedFlavors.splice(i, 1); else uiState.selectedFlavors.push(id);
        renderModal();
      };
    });
    modal.querySelectorAll('[data-wbrel]').forEach(btn => {
      btn.onclick = () => { store.prefs.wbRelation = btn.getAttribute('data-wbrel'); saveStore(); renderModal(); };
    });

    const impCardBtn = modal.querySelector('#nnps-import-card-btn');
    const impCardInput = modal.querySelector('#nnps-import-card-input');
    if (impCardBtn && impCardInput) {
      impCardBtn.onclick = () => impCardInput.click();
      impCardInput.onchange = () => {
        const f = impCardInput.files && impCardInput.files[0];
        if (f) handleImportOldCard(f);
      };
    }

    bindVal('#nnps-anchor-persona', v => { uiState.anchorPersonaKey = v; renderModal(); });
    bindVal('#nnps-load-user-sel', v => {
      const p = getUserPersonas().find(x => x.key === v);
      if (p) { uiState.optimizeSourceText = p.description; renderModal(); }
    });
    bindVal('#nnps-load-audit-user', v => {
      const p = getUserPersonas().find(x => x.key === v);
      if (p) { uiState.auditSourceText = p.description; renderModal(); }
    });

    const loadCurCharBtn = modal.querySelector('#nnps-load-cur-char');
    if (loadCurCharBtn) loadCurCharBtn.onclick = () => {
      const ch = getCurrentCharacterInfo();
      if (!ch) return showToast('当前未打开角色卡', 'error');
      const combined = [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n\n');
      if (uiState.targetType === 'audit') uiState.auditSourceText = combined;
      else uiState.optimizeSourceText = combined;
      uiState.cardMeta = {
        name: ch.name || uiState.cardMeta.name,
        creator: ch.creator || uiState.cardMeta.creator,
        version: ch.character_version || uiState.cardMeta.version,
        creatorNotes: ch.creator_notes || uiState.cardMeta.creatorNotes,
        firstMes: ch.first_mes || uiState.cardMeta.firstMes,
        alternateGreetings: ch.alternate_greetings || [],
        tags: ch.tags || uiState.cardMeta.tags
      };
      showToast(`已载入当前角色：${ch.name}`, 'success');
      renderModal();
    };

    // 角色卡元数据与开场白生成
    const toggleMeta = modal.querySelector('#nnps-toggle-meta');
    if (toggleMeta) toggleMeta.onclick = () => { uiState.cardMetaOpen = !uiState.cardMetaOpen; renderModal(); };
    bindIn('#nnps-meta-name', v => { uiState.cardMeta.name = v; });
    bindIn('#nnps-meta-creator', v => { uiState.cardMeta.creator = v; });
    bindIn('#nnps-meta-ver', v => { uiState.cardMeta.version = v; });
    bindIn('#nnps-meta-tags', v => { uiState.cardMeta.tags = v; });
    bindIn('#nnps-meta-notes', v => { uiState.cardMeta.creatorNotes = v; });
    bindIn('#nnps-meta-first', v => { uiState.cardMeta.firstMes = v; });
    bindIn('#nnps-greet-hint', v => { uiState.greetingSceneHint = v; });
    const altChk = modal.querySelector('#nnps-chk-altgreet');
    if (altChk) altChk.onchange = () => { uiState.genAltGreetings = altChk.checked; };
    const genGreetBtn = modal.querySelector('#nnps-gen-greet-btn');
    if (genGreetBtn) genGreetBtn.onclick = runGenerateGreetings;
    modal.querySelectorAll('[data-altgreet]').forEach(ta => {
      ta.oninput = () => { uiState.cardMeta.alternateGreetings[Number(ta.getAttribute('data-altgreet'))] = ta.value; };
    });

    // 专属状态栏 & 正则事件
    const toggleStatus = modal.querySelector('#nnps-toggle-status');
    if (toggleStatus) toggleStatus.onclick = () => { uiState.statusPanelOpen = !uiState.statusPanelOpen; renderModal(); };
    bindVal('#nnps-status-style', v => { uiState.statusStyle = v; });
    bindIn('#nnps-status-fields', v => { uiState.statusFieldsHint = v; });
    const genStatusBtn = modal.querySelector('#nnps-gen-status-btn');
    if (genStatusBtn) genStatusBtn.onclick = runGenerateStatusBarAndRegex;
    const expRegexBtn = modal.querySelector('#nnps-export-regex-json');
    if (expRegexBtn) expRegexBtn.onclick = exportStatusRegexJson;
    const writeStatusWbBtn = modal.querySelector('#nnps-write-status-wb');
    if (writeStatusWbBtn) writeStatusWbBtn.onclick = () => {
      if (!uiState.statusResult.promptRule) return;
      openWriteWorldbookDialog([{
        title: (uiState.cardMeta.name ? `${uiState.cardMeta.name}·` : '') + '状态栏输出指令',
        light: 'blue',
        keys: '状态栏, status_bar',
        position: 'at_depth',
        role: 'system',
        depth: 1,
        order: 900,
        content: uiState.statusResult.promptRule
      }]);
    };
    bindIn('#nnps-status-prompt-ta', v => { uiState.statusResult.promptRule = v; });
    bindIn('#nnps-status-regex-in', v => { uiState.statusResult.findRegex = v; });
    bindIn('#nnps-status-html-ta', v => { uiState.statusResult.replaceString = v; });
    const cpStatusP = modal.querySelector('#nnps-copy-status-prompt');
    if (cpStatusP) cpStatusP.onclick = async () => { const ok = await copyText(uiState.statusResult.promptRule); showToast(ok ? '已复制状态栏指令' : '复制失败', ok ? 'success' : 'error'); };
    const cpStatusR = modal.querySelector('#nnps-copy-status-regex');
    if (cpStatusR) cpStatusR.onclick = async () => { const ok = await copyText(uiState.statusResult.findRegex); showToast(ok ? '已复制正则表达式' : '复制失败', ok ? 'success' : 'error'); };
    const cpStatusH = modal.querySelector('#nnps-copy-status-html');
    if (cpStatusH) cpStatusH.onclick = async () => { const ok = await copyText(uiState.statusResult.replaceString); showToast(ok ? '已复制美化 HTML' : '复制失败', ok ? 'success' : 'error'); };

    // 专注输出切换
    const focusBtn = modal.querySelector('#nnps-toggle-focus');
    if (focusBtn) focusBtn.onclick = () => { uiState.focusOutput = !uiState.focusOutput; renderModal(); };

    // 改前/改后对比视图切换
    const toggleDiffBtn = modal.querySelector('#nnps-toggle-diff');
    if (toggleDiffBtn) toggleDiffBtn.onclick = () => { uiState.showOutputDiff = !uiState.showOutputDiff; renderModal(); };

    // 批量卡片事件
    const batchExpandAll = modal.querySelector('#nnps-batch-expand-all');
    if (batchExpandAll) batchExpandAll.onclick = () => {
      const allExp = uiState.batchEntries.every(e => e.expanded);
      uiState.batchEntries.forEach(e => { e.expanded = !allExp; });
      renderModal();
    };
    modal.querySelectorAll('[data-btoggle]').forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.getAttribute('data-btoggle'));
        if (uiState.batchEntries[i]) { uiState.batchEntries[i].expanded = !uiState.batchEntries[i].expanded; renderModal(); }
      };
    });
    const batchToggleAll = modal.querySelector('#nnps-batch-toggle-all');
    if (batchToggleAll) batchToggleAll.onclick = () => {
      const allSel = uiState.batchEntries.every(e => e.selected);
      uiState.batchEntries.forEach(e => { e.selected = !allSel; });
      renderModal();
    };
    const batchCopySel = modal.querySelector('#nnps-batch-copy-sel');
    if (batchCopySel) batchCopySel.onclick = async () => {
      const chosen = uiState.batchEntries.filter(e => e.selected);
      if (!chosen.length) return showToast('请先勾选至少一条', 'error');
      const ok = await copyText(chosen.map(e => `# === ${e.title} ===\n${e.content}`).join('\n\n'));
      showToast(ok ? `已复制 ${chosen.length} 条设定` : '复制失败', ok ? 'success' : 'error');
    };

    modal.querySelectorAll('[data-hc]').forEach(btn => {
      btn.onclick = () => { store.prefs.headcanonMode = btn.getAttribute('data-hc'); saveStore(); renderModal(); };
    });
    modal.querySelectorAll('[data-tonetag]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-tonetag');
        const list = Array.isArray(store.prefs.toneTags) ? [...store.prefs.toneTags] : [];
        const i = list.indexOf(id);
        if (i >= 0) list.splice(i, 1); else list.push(id);
        store.prefs.toneTags = list;
        store.prefs.edgeBoost = list.includes('wicked');
        saveStore(); renderModal();
      };
    });
    const openCrBtn = modal.querySelector('#nnps-open-chatroom');
    if (openCrBtn) openCrBtn.onclick = () => { uiState.activeTab = 'bubble'; uiState.chatRoomOpen = true; renderModal(); };
    bindVal('#nnps-heading-style-sel', v => { store.prefs.headingStyle = v; saveStore(); });

    const togRefChar = modal.querySelector('#nnps-toggle-refchar');
    if (togRefChar) togRefChar.onclick = () => { uiState.refCharOpen = !uiState.refCharOpen; renderModal(); };
    const clrRefChar = modal.querySelector('#nnps-clear-refchar');
    if (clrRefChar) clrRefChar.onclick = () => { uiState.refCharName = ''; uiState.refCharText = ''; renderModal(); };
    const pickRefCharSel = modal.querySelector('#nnps-pick-refchar-sel');
    if (pickRefCharSel) pickRefCharSel.onchange = () => {
      if (pickRefCharSel.value === '') return;
      const idx = Number(pickRefCharSel.value);
      const found = getAllSTCharacters().find(c => c.idx === idx);
      if (found) {
        uiState.refCharName = found.name;
        uiState.refCharText = found.description;
        showToast(`已载入参考范本卡「${found.name}」（仅学排版与文风）`, 'success');
        renderModal();
      }
    };
    bindIn('#nnps-refchar-ta', v => { uiState.refCharText = v; updatePromptTokenBadge(modal); });

    const cameoSel = modal.querySelector('#nnps-cameo-pick-sel');
    if (cameoSel) cameoSel.onchange = () => {
      if (cameoSel.value === '') return;
      const idx = Number(cameoSel.value);
      const found = getAllSTCharacters().find(c => c.idx === idx);
      if (found) {
        uiState.cameoSourceName = found.name;
        uiState.cameoSourceText = found.description;
        renderModal();
      }
    };
    bindIn('#nnps-cameo-src', v => { uiState.cameoSourceText = v; updatePromptTokenBadge(modal); });
    bindIn('#nnps-cameo-rel', v => { uiState.cameoRelation = v; updatePromptTokenBadge(modal); });
    bindVal('#nnps-cameo-tok', v => { uiState.cameoTargetTokens = v; });

    bindIn('#nnps-interview-reply', v => { uiState.interviewReplyText = v; });
    const intAsk = modal.querySelector('#nnps-interview-ask');
    if (intAsk) intAsk.onclick = () => runInterviewRound();
    const intFin = modal.querySelector('#nnps-interview-finalize');
    if (intFin) intFin.onclick = () => {
      if (uiState.interviewReplyText.trim()) {
        uiState.interviewHistory.push({ role: 'user', text: uiState.interviewReplyText.trim() });
        uiState.interviewReplyText = '';
      }
      runGeneration(null);
    };
    const intClr = modal.querySelector('#nnps-interview-clear');
    if (intClr) intClr.onclick = () => { uiState.interviewHistory = []; uiState.interviewReplyText = ''; uiState.chatMemo = ''; saveBubbleSessionsState(); renderModal(); };

    const batchOverwriteSel = modal.querySelector('#nnps-batch-overwrite-sel');
    if (batchOverwriteSel) batchOverwriteSel.onclick = () => overwriteSelectedBatchEntries();
    modal.querySelectorAll('[data-bdiff]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-bdiff'));
        if (uiState.batchEntries[idx]) {
          uiState.batchEntries[idx].showDiff = !uiState.batchEntries[idx].showDiff;
          renderModal();
        }
      };
    });

    const batchWriteSel = modal.querySelector('#nnps-batch-write-sel');
    if (batchWriteSel) batchWriteSel.onclick = () => {
      const chosenAll = uiState.batchEntries.filter(e => e.selected);
      if (!chosenAll.length) return showToast('请先勾选至少一条', 'error');
      const wbChosen = chosenAll.filter(e => (e.dest || 'worldbook') === 'worldbook');
      if (!wbChosen.length) {
        return showToast('已勾选的卡片均为人设/角色卡，请点单卡上的写入人设/角色卡按钮，或先修改归属为世界书', 'warning');
      }
      openWriteWorldbookDialog(wbChosen);
    };
    modal.querySelectorAll('[data-bchk]').forEach(chk => {
      chk.onchange = () => { const i = Number(chk.getAttribute('data-bchk')); if (uiState.batchEntries[i]) { uiState.batchEntries[i].selected = chk.checked; renderModal(); } };
    });
    modal.querySelectorAll('[data-bdest]').forEach(sel => {
      sel.onchange = () => {
        const i = Number(sel.getAttribute('data-bdest'));
        if (uiState.batchEntries[i]) {
          uiState.batchEntries[i].dest = normalizeEntryDest(sel.value);
          renderModal();
        }
      };
    });
    modal.querySelectorAll('[data-btitle]').forEach(inp => {
      inp.oninput = () => { const i = Number(inp.getAttribute('data-btitle')); if (uiState.batchEntries[i]) uiState.batchEntries[i].title = inp.value; };
    });
    modal.querySelectorAll('[data-bkeys]').forEach(inp => {
      inp.oninput = () => { const i = Number(inp.getAttribute('data-bkeys')); if (uiState.batchEntries[i]) uiState.batchEntries[i].keys = inp.value; };
    });
    modal.querySelectorAll('[data-blight]').forEach(sel => {
      sel.onchange = () => { const i = Number(sel.getAttribute('data-blight')); if (uiState.batchEntries[i]) uiState.batchEntries[i].light = sel.value; };
    });
    modal.querySelectorAll('[data-bpos]').forEach(sel => {
      sel.onchange = () => {
        const i = Number(sel.getAttribute('data-bpos'));
        if (uiState.batchEntries[i]) {
          const p = uiValToWbPos(sel.value);
          uiState.batchEntries[i].position = p.position;
          uiState.batchEntries[i].role = p.role;
        }
      };
    });
    modal.querySelectorAll('[data-bdepth]').forEach(inp => {
      inp.oninput = () => { const i = Number(inp.getAttribute('data-bdepth')); if (uiState.batchEntries[i]) uiState.batchEntries[i].depth = Number(inp.value) || 0; };
    });
    modal.querySelectorAll('[data-border]').forEach(inp => {
      inp.oninput = () => { const i = Number(inp.getAttribute('data-border')); if (uiState.batchEntries[i]) uiState.batchEntries[i].order = Number(inp.value) || 100; };
    });
    modal.querySelectorAll('[data-bcontent]').forEach(ta => {
      ta.oninput = () => { const i = Number(ta.getAttribute('data-bcontent')); if (uiState.batchEntries[i]) uiState.batchEntries[i].content = ta.value; };
    });
    modal.querySelectorAll('[data-bcopy]').forEach(btn => {
      btn.onclick = async () => {
        const it = uiState.batchEntries[Number(btn.getAttribute('data-bcopy'))];
        if (!it) return;
        const ok = await copyText(it.content);
        showToast(ok ? `已复制「${it.title}」` : '复制失败', ok ? 'success' : 'error');
      };
    });
    modal.querySelectorAll('[data-bregen]').forEach(btn => {
      btn.onclick = () => runRegenerateSingleBatchItem(Number(btn.getAttribute('data-bregen')));
    });
    modal.querySelectorAll('[data-bwrite]').forEach(btn => {
      btn.onclick = () => {
        const it = uiState.batchEntries[Number(btn.getAttribute('data-bwrite'))];
        if (!it) return;
        const dest = it.dest || 'worldbook';
        if (dest === 'user_persona') return openWriteUserPersonaDialog(it.content, it.title);
        if (dest === 'char_card') return openWriteCharCardDialog(it.content);
        openWriteWorldbookDialog([it]);
      };
    });

    const outTa = modal.querySelector('#nnps-output');
    if (outTa) outTa.oninput = () => {
      uiState.outputText = outTa.value;
      if (uiState.activePackIdx >= 0 && uiState.generatedPack[uiState.activePackIdx]) {
        uiState.generatedPack[uiState.activePackIdx].content = outTa.value;
      }
    };

    const baguScanBtn = modal.querySelector('#nnps-bagu-scan-btn');
    if (baguScanBtn) baguScanBtn.onclick = () => {
      openBaguReportModal(uiState.outputText, (report) => runCleanBannedWords(report));
    };
    const cleanBanBtn = modal.querySelector('#nnps-clean-banned-btn');
    if (cleanBanBtn) cleanBanBtn.onclick = () => runCleanBannedWords();

    const undoOutBtn = modal.querySelector('#nnps-undo-output-btn');
    if (undoOutBtn) undoOutBtn.onclick = () => undoLastOutput();

    const tweakIn = modal.querySelector('#nnps-tweak-input');
    if (tweakIn) {
      tweakIn.oninput = () => { uiState.quickTweakText = tweakIn.value; };
      tweakIn.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          runQuickTweakOutput(uiState.quickTweakText);
        }
      };
    }
    const tweakRunBtn = modal.querySelector('#nnps-tweak-run');
    if (tweakRunBtn) tweakRunBtn.onclick = () => runQuickTweakOutput(uiState.quickTweakText);
    const tweakPhrasesBtn = modal.querySelector('#nnps-tweak-phrases-btn');
    if (tweakPhrasesBtn) tweakPhrasesBtn.onclick = () => openCustomPhrasesModal('tweak', (uiState.quickTweakText || '').trim());
    modal.querySelectorAll('[data-qtweak]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-qtweak');
        const hit = QUICK_TWEAK_PRESETS.find(p => p.id === pid);
        if (hit) runQuickTweakOutput(hit.prompt, hit.label);
      };
    });

    // 世界书选择器 + 条目预览
    const toggleWb = modal.querySelector('#nnps-toggle-wb');
    if (toggleWb) toggleWb.onclick = async () => {
      uiState.wbOpen = !uiState.wbOpen;
      if (uiState.wbOpen && !uiState.wbLoaded) { uiState.wbList = await listWorldbooksPrioritized(); uiState.wbLoaded = true; }
      renderModal();
    };
    const clearWb = modal.querySelector('#nnps-clear-wb');
    if (clearWb) clearWb.onclick = () => { uiState.selectedWbEntries = []; renderModal(); };
    modal.querySelectorAll('[data-wbfolder]').forEach(btn => {
      btn.onclick = () => { uiState.wbActiveFolder = btn.getAttribute('data-wbfolder'); renderModal(); };
    });
    const wbSearchEl = modal.querySelector('#nnps-wb-search');
    if (wbSearchEl) wbSearchEl.oninput = () => {
      uiState.wbSearch = wbSearchEl.value;
      const listEl = modal.querySelector('#nnps-wb-book-list');
      if (listEl) {
        listEl.innerHTML = renderWbBookItemsHtml(filterWorldbooksByState(uiState.wbList, uiState.wbSearch, uiState.wbActiveFolder));
        bindWbListDynamicEvents(modal);
      }
    };
    const wbEntrySearchEl = modal.querySelector('#nnps-wb-entry-search');
    if (wbEntrySearchEl) wbEntrySearchEl.oninput = () => {
      uiState.wbEntrySearch = wbEntrySearchEl.value;
      const listEl = modal.querySelector('#nnps-wb-entry-list');
      if (listEl) {
        listEl.innerHTML = renderWbEntryItemsHtml();
        bindWbListDynamicEvents(modal);
      }
    };
    const wbRef = modal.querySelector('#nnps-wb-refresh');
    if (wbRef) wbRef.onclick = async () => {
      uiState.wbList = await listWorldbooksPrioritized();
      uiState.wbEntriesCache = {};
      uiState.wbLoaded = true;
      renderModal();
    };
    bindWbListDynamicEvents(modal);

    modal.querySelectorAll('[data-quickapi]').forEach(btn => {
      btn.onclick = () => {
        const val = btn.getAttribute('data-quickapi') || '';
        if (val === 'main') store.apiMode = 'main';
        else if (val.startsWith('custom:')) { store.apiMode = 'custom'; store.activeCustomApiId = val.slice(7); }
        saveStore();
        renderModal();
      };
    });

    const maLoadBtn = modal.querySelector('#nnps-ma-load-char');
    if (maLoadBtn) maLoadBtn.onclick = async () => {
      const ch = getCurrentCharacterInfo();
      if (!ch) return showToast('当前酒馆未打开任何角色卡', 'error');
      const parts = [formatCharMainPersonaText(ch)];
      const bound = await getCurrentCharBoundWorldbooks();
      if (bound.all.length) {
        for (const bn of bound.all) {
          const ens = await fetchWorldbookEntries(bn);
          const enabled = ens.filter(e => e && e.enabled !== false && (e.content || '').trim());
          enabled.slice(0, 40).forEach(e => parts.push(`【世界书·${e.name || '未命名'}】\n${e.content}`));
        }
      }
      uiState.multiAnchorSourceText = parts.filter(Boolean).join('\n\n').slice(0, 32000);
      showToast(`已读取「${ch.name}」主设与 ${bound.all.length} 本绑定世界书`, 'success');
      renderModal();
    };
    const maSrcTa = modal.querySelector('#nnps-ma-src');
    if (maSrcTa) maSrcTa.oninput = () => { uiState.multiAnchorSourceText = maSrcTa.value; };
    modal.querySelectorAll('[data-mamode]').forEach(btn => {
      btn.onclick = () => { uiState.multiAnchorMode = btn.getAttribute('data-mamode'); renderModal(); };
    });
    const maWriteWb = modal.querySelector('#nnps-ma-write-wb');
    if (maWriteWb) maWriteWb.onclick = () => {
      if (uiState.batchEntries && uiState.batchEntries.length > 0) openWriteWorldbookDialog(uiState.batchEntries);
      else openWriteWorldbookDialog(null);
    };
    const maCopyCot = modal.querySelector('#nnps-ma-copy-cot');
    if (maCopyCot) maCopyCot.onclick = async () => {
      const cleanBody = (uiState.batchEntries && uiState.batchEntries.length > 0)
        ? uiState.batchEntries.map(it => `【${it.title || '角色锚点'}】\n${(it.content || '').trim()}`).join('\n\n')
        : (uiState.outputText || '').trim();
      if (!cleanBody) return showToast('请先生成多人防串戏锚点表', 'error');
      const cotText = `【防串戏自检提醒（回复前必查）】\n1. 核对每个出场角色的专属称呼、外貌锚点与口癖，严禁把 A 的性格/称呼/习惯混到 B 身上。\n2. 严格遵守下表「与他人的绝对区分点」及对女性 {{user}} 的关系边界，不代演 {{user}}。\n\n${cleanBody}`;
      const ok = await copyText(cotText);
      showToast(ok ? '已复制带防串戏自检提醒的文本，可直接贴进预设 CoT / 召回！' : '复制失败', ok ? 'success' : 'error');
    };
    const maToBubble = modal.querySelector('#nnps-ma-to-bubble');
    if (maToBubble) maToBubble.onclick = () => {
      const body = (uiState.outputText || '').trim();
      if (!body) return showToast('请先生成锚点内容', 'error');
      uiState.bubbleMode = 'free';
      uiState.interviewReplyText = `这是刚提取的多人防串戏锚点表，帮我检查有没有漏人或称呼写错，继续微调一下：\n\n${body}`;
      uiState.chatRoomOpen = true;
      renderModal();
    };

    const refreshChatMemPreview = () => {
      const info = extractCleanSTChatMessages(uiState.chatMemRangeMode, uiState.chatMemFrom, uiState.chatMemTo);
      uiState.chatMemTotalFloors = info.total;
      uiState.chatMemPreviewText = info.text;
      uiState.chatMemTokens = estimateTokens(info.text);
      if (!info.total) showToast('当前酒馆未检测到聊天记录', 'error');
      else showToast(`已读取第 ${info.startFloor}–${info.endFloor} 楼（共 ${info.count} 条有效剧情，约 ${uiState.chatMemTokens} tok）`, 'success');
      renderModal();
    };
    modal.querySelectorAll('[data-cmrange]').forEach(btn => {
      btn.onclick = () => {
        uiState.chatMemRangeMode = btn.getAttribute('data-cmrange');
        if (uiState.chatMemRangeMode !== 'custom') refreshChatMemPreview();
        else renderModal();
      };
    });
    const cmFromIn = modal.querySelector('#nnps-cm-from');
    if (cmFromIn) cmFromIn.oninput = () => { uiState.chatMemFrom = Math.max(1, Number(cmFromIn.value) || 1); };
    const cmToIn = modal.querySelector('#nnps-cm-to');
    if (cmToIn) cmToIn.oninput = () => { uiState.chatMemTo = Math.max(1, Number(cmToIn.value) || 20); };
    const cmReadBtn = modal.querySelector('#nnps-cm-read-btn');
    if (cmReadBtn) cmReadBtn.onclick = refreshChatMemPreview;
    const cmPrevTa = modal.querySelector('#nnps-cm-preview');
    if (cmPrevTa) cmPrevTa.oninput = () => {
      uiState.chatMemPreviewText = cmPrevTa.value;
      uiState.chatMemTokens = estimateTokens(cmPrevTa.value);
    };
    const cmWriteWb = modal.querySelector('#nnps-cm-write-wb');
    if (cmWriteWb) cmWriteWb.onclick = () => openWriteWorldbookDialog(null);

    const genBtn = modal.querySelector('#nnps-gen-btn');
    if (genBtn) genBtn.onclick = () => {
      if (uiState.targetType === 'multi_anchor') return runMultiAnchorExtract();
      if (uiState.targetType === 'chat_memory') return runChatMemoryExtract();
      if (uiState.targetType === 'worldbook' && uiState.wbTaskMode === 'batch_rewrite') {
        return runBatchWorldbookRewrite();
      }
      if (
        uiState.actionMode === 'interview' &&
        !uiState.interviewHistory.length &&
        uiState.targetType !== 'audit' &&
        uiState.targetType !== 'worldbook' &&
        uiState.targetType !== 'cameo' &&
        uiState.targetType !== 'auto_plan' &&
        uiState.targetType !== 'custom_char'
      ) {
        return runInterviewRound();
      }
      return runGeneration(null);
    };
    const stopBtn = modal.querySelector('#nnps-stop-btn');
    if (stopBtn) stopBtn.onclick = () => { stopCurrentGeneration(); uiState.isGenerating = false; showToast('已停止生成'); renderModal(); };

    modal.querySelectorAll('[data-packidx]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-packidx'));
        if (uiState.generatedPack[idx]) { uiState.activePackIdx = idx; uiState.outputText = uiState.generatedPack[idx].content; renderModal(); }
      };
    });
    modal.querySelectorAll('[data-genmod]').forEach(btn => {
      btn.onclick = () => {
        const mid = btn.getAttribute('data-genmod');
        const defs = uiState.targetType === 'world' ? WORLD_MODULES : CHAR_MODULES;
        const mod = defs.find(m => m.id === mid);
        if (mod) runGeneration(mod);
      };
    });
    const clearPack = modal.querySelector('#nnps-clear-pack');
    if (clearPack) clearPack.onclick = () => { uiState.generatedPack = []; uiState.activePackIdx = -1; renderModal(); };

    modal.querySelector('#nnps-copy-out').onclick = async () => {
      if (!uiState.outputText.trim()) return showToast('没有可复制的内容', 'error');
      const ok = await copyText(uiState.outputText);
      showToast(ok ? '已复制到剪贴板' : '复制失败', ok ? 'success' : 'error');
    };
    const bigPrevBtn = modal.querySelector('#nnps-big-preview');
    if (bigPrevBtn) bigPrevBtn.onclick = () => {
      openTextPreviewModal({
        title: '大窗精修当前生成内容',
        text: uiState.outputText || '',
        readonly: false,
        onSave: (val) => {
          uiState.outputText = val;
          if (uiState.activePackIdx >= 0 && uiState.generatedPack[uiState.activePackIdx]) {
            uiState.generatedPack[uiState.activePackIdx].content = val;
          }
          renderModal();
        }
      });
    };
    const stickyGenBtn = modal.querySelector('#nnps-sticky-gen-btn');
    if (stickyGenBtn) stickyGenBtn.onclick = () => {
      const realBtn = modal.querySelector('#nnps-gen-btn');
      if (realBtn) realBtn.click(); else runGeneration(null);
    };
    const stickyStopBtn = modal.querySelector('#nnps-sticky-stop-btn');
    if (stickyStopBtn) stickyStopBtn.onclick = () => { stopCurrentGeneration(); uiState.isGenerating = false; showToast('已停止生成'); renderModal(); };
    modal.querySelector('#nnps-write-user').onclick = openWriteUserPersonaDialog;
    const writeCharBtn = modal.querySelector('#nnps-write-char');
    if (writeCharBtn) writeCharBtn.onclick = openWriteCharCardDialog;
    ['#nnps-user-input', '#nnps-opt-source', '#nnps-audit-source', '#nnps-partial-scope'].forEach(sel => {
      const ta = modal.querySelector(sel);
      if (ta) ta.addEventListener('input', () => updatePromptTokenBadge(modal));
    });
    modal.querySelector('#nnps-write-wb').onclick = () => openWriteWorldbookDialog(null);
    modal.querySelector('#nnps-export-txt').onclick = () => openSelectiveTxtExportDialog();
    modal.querySelector('#nnps-export-json').onclick = () => openCardExportDialog('json');
    modal.querySelector('#nnps-export-png').onclick = () => openCardExportDialog('png');
    modal.querySelector('#nnps-save-his').onclick = () => {
      if (!uiState.outputText.trim()) return showToast('当前内容为空', 'error');
      addHistoryItem({
        title: makeHistoryTitle(), targetType: uiState.targetType, actionMode: uiState.actionMode,
        flavors: [...uiState.selectedFlavors], format: store.prefs.format, content: uiState.outputText,
        modules: JSON.parse(JSON.stringify(uiState.generatedPack)), batchEntries: JSON.parse(JSON.stringify(uiState.batchEntries))
      });
      showToast('已保存到历史缓存', 'success');
    };
  }

  function bindWbListDynamicEvents(modal) {
    modal.querySelectorAll('[data-pickbook]').forEach(el => {
      el.onclick = async () => {
        const bn = el.getAttribute('data-pickbook');
        uiState.wbActiveBook = bn;
        uiState.wbEntrySearch = '';
        if (!uiState.wbEntriesCache[bn]) uiState.wbEntriesCache[bn] = await fetchWorldbookEntries(bn);
        renderModal();
      };
    });
    modal.querySelectorAll('[data-wbprev]').forEach(btn => {
      btn.onclick = () => {
        const key = `${uiState.wbActiveBook}::${btn.getAttribute('data-wbprev')}`;
        uiState.wbPreviewUid = uiState.wbPreviewUid === key ? '' : key;
        renderModal();
      };
    });
    modal.querySelectorAll('[data-wbentry]').forEach(chk => {
      chk.onchange = () => {
        const uid = chk.getAttribute('data-wbentry');
        const entries = uiState.wbEntriesCache[uiState.wbActiveBook] || [];
        const en = entries.find(x => String(x.uid) === String(uid));
        if (!en) return;
        const idx = uiState.selectedWbEntries.findIndex(x => x.book === uiState.wbActiveBook && String(x.uid) === String(uid));
        if (chk.checked && idx < 0) {
              uiState.selectedWbEntries.push({
                book: uiState.wbActiveBook,
                uid: en.uid,
                name: en.name || '未命名条目',
                content: en.content || '',
                tokens: estimateTokens(en.content || ''),
                light: (en.strategy && en.strategy.type === 'selective') ? 'green' : 'blue',
                keys: Array.isArray(en.strategy && en.strategy.keys) ? en.strategy.keys.join(', ') : '',
                position: (en.position && en.position.type) || 'before_character_definition',
                role: (en.position && en.position.role) || 'system',
                depth: (en.position && en.position.depth != null) ? en.position.depth : 4,
                order: (en.position && en.position.order != null) ? en.position.order : 100
              });
        } else if (!chk.checked && idx >= 0) {
          uiState.selectedWbEntries.splice(idx, 1);
        }
        // 零重绘就地更新勾选态与顶部计数，彻底避免跳回顶部
        const rowEl = chk.closest('.nnps-wb-item');
        if (rowEl) rowEl.classList.toggle('active', chk.checked);
        const totalTok = uiState.selectedWbEntries.reduce((s, e) => s + (e.tokens || 0), 0);
        const isWbOnlyNow = uiState.targetType === 'worldbook';
        const isBatchRwNow = isWbOnlyNow && uiState.wbTaskMode === 'batch_rewrite';
        const toggleWbBtn = modal.querySelector('#nnps-toggle-wb');
        if (toggleWbBtn) {
          toggleWbBtn.textContent = `📚 ${isWbOnlyNow ? '选择要调整/参考的世界书条目' : '参考世界书条目'}（已选 ${uiState.selectedWbEntries.length} 条 · 约 ${totalTok} tok）${(uiState.wbOpen || isWbOnlyNow) ? '▲' : '▼'}`;
        }
        let clearWbBtn = modal.querySelector('#nnps-clear-wb');
        if (uiState.selectedWbEntries.length > 0 && !clearWbBtn && toggleWbBtn && toggleWbBtn.parentElement) {
          clearWbBtn = DOC.createElement('button');
          clearWbBtn.className = 'nnps-btn sm danger';
          clearWbBtn.id = 'nnps-clear-wb';
          clearWbBtn.textContent = '清空已选';
          clearWbBtn.onclick = () => { uiState.selectedWbEntries = []; renderModal(); };
          toggleWbBtn.parentElement.appendChild(clearWbBtn);
        } else if (uiState.selectedWbEntries.length === 0 && clearWbBtn) {
          clearWbBtn.remove();
        }
        if (isBatchRwNow) {
          const genBtn = modal.querySelector('#nnps-gen-btn');
          if (genBtn && !uiState.isGenerating) {
            genBtn.textContent = `🫧 逐条去八股改写 (${uiState.selectedWbEntries.length}条)`;
          }
        }
        updatePromptTokenBadge(modal);
      };
    });
  }

  function makeHistoryTitle() {
    const map = {
      user: '{{user}} 人设', auto_plan: '想法自动拆写', worldbook: '世界书调整', char: '{{char}} 角色卡',
      custom_char: '按我定制 Char', world: '大世界卡', cameo: '客串配角',
      multi_anchor: '多人防串戏', chat_memory: '聊天记忆', audit: '矛盾检查/瘦身'
    };
    const firstLine = (uiState.outputText || '').split(/\r?\n/).find(l => l.trim() && !l.includes('===ENTRY')) || '';
    const short = firstLine.replace(/^[#>*<\s]+/, '').slice(0, 18);
    return `${map[uiState.targetType] || '设定'} · ${short || '记录'}`;
  }


  async function compressBubbleHistory() {
    if (uiState.isGenerating) return;
    if (uiState.interviewHistory.length < 4) return showToast('对话还很短，暂时不需要压缩哦～');
    const keepRecent = 4;
    const oldSlice = uiState.interviewHistory.slice(0, -keepRecent);
    const keepSlice = uiState.interviewHistory.slice(-keepRecent);
    const pinnedOld = oldSlice.filter(m => m.pinned);
    const sys = '你是精准的设定备忘压缩助手。请把已有备忘与较早的共创对话，压缩成一份不超过 300 字的【已确认要点备忘】（分点列出已敲定的性格、关系、禁忌、格式要求与待定项），禁止遗漏关键事实，禁止添油加醋。';
    const userPrompt = (uiState.chatMemo ? `【原有备忘】\n${uiState.chatMemo}\n\n` : '') +
      '【需要压缩的旧对话】\n' + oldSlice.map(m => `${m.role === 'ai' ? '泡泡' : '用户'}：${m.text}`).join('\n\n');
    uiState.isGenerating = true;
    uiState.retryStatus = '泡泡正在压缩前文备忘...';
    renderModal();
    try {
      const res = await callAI({ systemPrompt: sys, userPrompt, onChunk: () => {} });
      const memo = (res || '').trim();
      if (memo) {
        uiState.chatMemo = memo;
        uiState.interviewHistory = [...pinnedOld, ...keepSlice];
        showToast('已把前文浓缩成长期备忘，Token 大幅瘦身～', 'success');
      }
    } catch (err) {
      showToast('压缩失败：' + (err.message || err), 'error');
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  async function runInterviewRound(overrideMsg = '', isRegen = false) {
    if (uiState.isGenerating) return;
    const seed = (uiState.userInputText || '').trim();
    const reply = (overrideMsg || uiState.interviewReplyText || '').trim();
    if (!isRegen) {
      if (!uiState.interviewHistory.length && !seed && !reply) {
        return showToast('先跟泡泡说点什么吧～（比如关键词或想改的设定）', 'error');
      }
      if (reply) {
        uiState.interviewHistory.push({ role: 'user', text: reply });
        uiState.interviewReplyText = '';
      }
    }
    const targetName = uiState.targetType === 'user' ? '{{user}} 个人人设'
      : uiState.targetType === 'worldbook' ? '世界书条目'
      : uiState.targetType === 'world' ? '大世界观设定' : '{{char}} 角色卡';
    const isFree = (uiState.bubbleMode || 'free') === 'free';
    const hcRule = (store.prefs.headcanonMode || 'strict') === 'strict'
      ? '【严禁私设】绝对不要编造用户未提及的家庭创伤、前任、隐藏身份或额外NPC；没提到的留白或标 [待定]。'
      : store.prefs.headcanonMode === 'light'
        ? '【轻度润色】只补自然衔接和日常小细节，不加新核心设定。'
        : '【自由扩写】允许有张力地延展补全。';
    const activeTones = (store.prefs.toneTags || []).map(id => TONE_TAG_OPTIONS.find(t => t.id === id)).filter(Boolean);
    const toneLine = activeTones.length ? `\n【多选基调】${activeTones.map(t => `${t.label}（${t.prompt}）`).join('；')}` : '';
    const antiPatch = (store.prefs.bannedWords || '').trim();
    const actBp = getActiveBubblePromptObj();
    const wbLightPref = store.prefs.wbLightPref || 'auto';
    const wbLightRule = wbLightPref === 'blue' ? 'blue' : (wbLightPref === 'green' ? 'green' : '核心常驻填 blue，按关键词触发填 green');
    const wbMetaProtocol = `【📚 世界书条目输出规范（仅当用户让你写出/改写可直接写入世界书的条目时使用，普通聊天不要加）】
- 若输出单条世界书条目，请在正文最前面附上轻量元数据头：
===WB_META===
TITLE: <简短有活人感的条目标题>
LIGHT: <blue 或 green；${wbLightRule}>
KEYS: <3~8个精准触发词，英文逗号分隔；绿灯严禁填 {{user}}/{{char}}/主角本名或“你/我/他/她”泛词>
POSITION: <before_char / after_char / at_depth；{{user}}相关填 at_depth>
ROLE: <system / user / assistant；{{user}}相关填 user>
DEPTH: <整数，如 2 或 4>
ORDER: <整数，如 100 或 200>
===WB_CONTENT===
<条目的完整设定正文>
- 若用户一次要你拆出多条世界书条目，每条用 ===ENTRY_START=== 和 ===ENTRY_END=== 包裹（字段为 TITLE / LIGHT / KEYS / POSITION / ROLE / DEPTH / ORDER / CONTENT:）。
- 若用户让你一次性从想法里同时拆分「人设 + 角色卡 + 多条世界书」，每条同样用 ===ENTRY_START=== ... ===ENTRY_END=== 包裹，并在首行标明 DEST: user_persona / char_card / worldbook（合理分工不重复；仅 worldbook 条目需要 LIGHT/KEYS）。`;

    const sys = isFree
      ? `你是「灵感泡泡」（昵称泡泡），用户的贴身创作搭档，当前协助打磨「${targetName}」。
【自由搭档模式】完全按用户的指令办事：
- 用户要你理思路/聊天 → 自然简洁回应，说人话不端架子；
- 用户要你改世界书 / 写世界书条目 / 按指定格式重写 / 改人设 / 拆模块 → **直接动手写出干净利落的成品**；
- 用户要你自检去八股/查私设 → 先简洁指出命中项，再直接给出洗干净的完整版。
- 禁止土味标题头（如“XX的社交圈”“XX的过往经历”），标点自然不堆破折号/省略号/感叹号。

【当前启用的泡泡专属提示词：${actBp.name}】
${actBp.prompt}

${wbMetaProtocol}

${hcRule}${toneLine}
${antiPatch ? `\n【默认生效的去AI味禁词补丁】\n${antiPatch}` : ''}`
      : `你是「灵感泡泡」（昵称泡泡），当前处于【先提问共创】模式，帮用户打磨「${targetName}」。
【铁律】
1. **绝不要直接写出完整人设！** 你现在只负责向用户提问帮她理清想法。
2. 每次只提 **4～6 个** 具体、带 A/B/C 选项（可自定义）的短问题，方便用户像聊天一样随手回。
3. ${hcRule}${toneLine}
4. 遵守当前泡泡风格：${actBp.prompt}
5. 语气轻松自然像闺蜜搭档，直奔问题，不要长篇开场白。`;

    const ctxInfo = getBubbleContextPayload();
    const userParts = [];
    const mCtx = ctxInfo.mountedCtx;
    if (mCtx && mCtx.mounted) {
      const mountBlocks = [];
      if (mCtx.mainText) {
        mountBlocks.push(`【当前角色主设定${mCtx.charName ? ` · ${mCtx.charName}` : ''}】\n${mCtx.mainText}`);
      }
      if (mCtx.wbEntries && mCtx.wbEntries.length) {
        mountBlocks.push(`【当前角色已开启的绑定世界书条目（共 ${mCtx.wbEntries.length} 条）】\n` +
          mCtx.wbEntries.map(e => `--- [${e.book} / ${e.name}${e.light === 'green' ? ' · 🟢绿灯' : ' · 🔵蓝灯'}${e.keys ? ` · 词:${e.keys}` : ''}] ---\n${e.content}`).join('\n\n'));
      }
      if (mountBlocks.length) {
        userParts.push(`<current_character_context>\n（以下为插件自动从酒馆读取的当前角色主设定与已开启世界书，作为背景事实直接参考，无需用户重复粘贴）\n${mountBlocks.join('\n\n')}\n</current_character_context>`);
      }
    }
    if (ctxInfo.bubbleWbEntries && ctxInfo.bubbleWbEntries.length) {
      userParts.push(`<bubble_manual_worldbook_context>\n【用户手动挂载的世界书条目（共 ${ctxInfo.bubbleWbEntries.length} 条，请直接读着这些设定回答/讨论/改写）】\n` +
        ctxInfo.bubbleWbEntries.map(e => `--- [${e.book} / ${e.name}${e.light === 'green' ? ' · 🟢绿灯' : ' · 🔵蓝灯'}${e.keys ? ` · 词:${e.keys}` : ''}] ---\n${e.content}`).join('\n\n') +
        `\n</bubble_manual_worldbook_context>`);
    }
    if (uiState.chatMemo && uiState.chatMemo.trim()) {
      userParts.push(`【🗜️ 前文已确认要点备忘（长期锁定）】\n${uiState.chatMemo.trim()}`);
    }
    if (seed) userParts.push(`【初始灵感/关键词】\n${seed}`);
    if (uiState.refCharText.trim()) userParts.push(`【参考角色卡范本（仅学排版/起名/文风，严禁抄设定）】\n${uiState.refCharText.trim().slice(0, 1200)}`);
    if (ctxInfo.selected.length) {
      userParts.push('【当前对话上下文】\n' + ctxInfo.selected.map(m => `${m.role === 'ai' ? '泡泡' : '用户'}：${m.text}`).join('\n\n'));
      const lastUserMsg = [...ctxInfo.selected].reverse().find(m => m.role === 'user');
      if (isFree && lastUserMsg && /自动分条|拆写|DEST/i.test(lastUserMsg.text || '')) {
        userParts.push('【格式提醒】用户当前正在让你一次性自动分条拆写，每条必须用 ===ENTRY_START=== ... ===ENTRY_END=== 包裹，并在首行标明 DEST: user_persona / char_card / worldbook 与 CONTENT:（正文写在 CONTENT: 之后）；仅 worldbook 条目需要 LIGHT 与非空 KEYS，人设/角色卡无需填 KEYS。');
      } else if (isFree && lastUserMsg && /世界书|条目|WB_META|ENTRY_START|蓝灯|绿灯|触发词|KEYS/i.test(lastUserMsg.text || '')) {
        userParts.push('【格式提醒】用户当前正在让你输出/改写世界书条目，请务必在正文最开头附带 ===WB_META===（含 TITLE / LIGHT / KEYS / POSITION / ROLE / DEPTH / ORDER）与 ===WB_CONTENT===（多条用 ===ENTRY_START=== / ===ENTRY_END=== 包裹），且 KEYS 不能为空。');
      }
    } else {
      userParts.push(isFree ? '请跟用户打个招呼并按她的要求开始协助。' : '请先给我出 4～6 个带选项的关键问题，帮我把人设骨架聊透。');
    }

    uiState.isGenerating = true;
    uiState.retryStatus = '泡泡正在思考...';
    renderModal();
    try {
      const res = await callAI({
        systemPrompt: sys,
        userPrompt: userParts.join('\n\n'),
        onChunk: (txt) => {
          const sb = overlayEl && overlayEl.querySelector('#nnps-cr-streaming-bubble');
          if (sb) {
            sb.textContent = txt;
            const mb = overlayEl.querySelector('#nnps-cr-messages');
            if (mb) mb.scrollTop = mb.scrollHeight;
          }
        }
      });
      const qText = (res || '').trim();
      if (qText) {
        uiState.interviewHistory.push({ role: 'ai', text: qText, pinned: false });
        saveBubbleSessionsState();
      }
    } catch (err) {
      if (err && err.name !== 'AbortError') showToast('泡泡回复失败：' + (err.message || err), 'error');
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  function cleanChatStoryText(raw) {
    let s = String(raw || '');
    s = s.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '');
    s = s.replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, '');
    s = s.replace(/<(status|hud)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    s = s.replace(/```(?:html|css|xml)[\s\S]*?```/gi, '');
    try {
      const parsedDoc = new (WIN.DOMParser || DOMParser)().parseFromString(s, 'text/html');
      const body = parsedDoc && parsedDoc.body;
      if (body) {
        body.querySelectorAll('think, thinking, details, style, script, status, hud, table, iframe, [class*="status"], [class*="panel"], [class*="hud"], [class*="statusbar"]').forEach(el => el.remove());
        s = body.textContent || '';
      }
    } catch (_) {
      s = s.replace(/<[^>]+>/g, ' ');
    }
    s = s.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return s;
  }

  function extractCleanSTChatMessages(rangeMode = 'last20', fromFloor = 1, toFloor = 20) {
    const ctx = getSTContext();
    const chat = (ctx && Array.isArray(ctx.chat)) ? ctx.chat : (Array.isArray(WIN.chat) ? WIN.chat : []);
    const total = chat.length;
    if (!total) return { total: 0, startFloor: 0, endFloor: 0, count: 0, text: '' };
    let startIdx = 0;
    let endIdx = total - 1;
    if (rangeMode === 'last10') startIdx = Math.max(0, total - 10);
    else if (rangeMode === 'last20') startIdx = Math.max(0, total - 20);
    else if (rangeMode === 'last30') startIdx = Math.max(0, total - 30);
    else {
      const f = Math.max(1, Math.min(total, Number(fromFloor) || 1));
      const t = Math.max(f, Math.min(total, Number(toFloor) || total));
      startIdx = f - 1;
      endIdx = t - 1;
    }
    const lines = [];
    let count = 0;
    for (let i = startIdx; i <= endIdx; i++) {
      const m = chat[i];
      if (!m || m.is_system) continue;
      const body = cleanChatStoryText(m.mes || m.content || '');
      if (!body) continue;
      const who = m.is_user ? '{{user}}' : (m.name || '{{char}}');
      lines.push(`[#${i + 1} ${who}] ${body}`);
      count++;
    }
    return {
      total,
      startFloor: startIdx + 1,
      endFloor: endIdx + 1,
      count,
      text: lines.join('\n\n')
    };
  }


  async function runMultiAnchorExtract() {
    if (uiState.isGenerating) return;
    const src = (uiState.multiAnchorSourceText || '').trim();
    if (!src) return showToast('请先点「📥 一键读取当前多人卡」或粘贴多人设定文本', 'error');
    const isSplit = uiState.multiAnchorMode !== 'blue_all';
    const sys = isSplit
      ? `你是多人角色卡防串戏专家。请从给定多人设定中提取所有核心角色，为每人生成 1 条极简省 Token（约 60–100 tok）的绿灯世界书锚点条目。
【硬性规则】
1. 必须默认 {{user}} 为女性，严禁改变 {{user}} 性别；
2. 每人严格只写 5 项硬锚点：
   - 姓名与称呼（本名 / 他人叫法 / 对女 {{user}} 的专属固定称呼）
   - 标志性外貌锚点（2–3 个醒目且绝不与其他角色撞车的特征）
   - 说话风格与口癖（语气底色 + 1 句代表性台词）
   - 与他人的绝对区分点（「绝不会像 XX 那样做……」明确防串戏）
   - 对 {{user}} 的当前态度与关系定位
3. 严禁脑补未提及的设定，严禁过度扩写形容词；
4. 每人用 ===ENTRY_START=== 和 ===ENTRY_END=== 包裹，字段严格为：
===ENTRY_START===
TITLE: 防串戏锚点·<角色名>
LIGHT: green
KEYS: <仅填该角色本名、姓氏/名字、别人叫他的昵称，英文逗号分隔；严禁填 {{user}}/{{char}}/代词>
POSITION: after_char
ROLE: system
DEPTH: 4
ORDER: 120
CONTENT:
<5 项硬锚点正文>
===ENTRY_END===`
      : `你是多人角色卡防串戏专家。请从给定多人设定中提取所有核心角色，浓缩成 1 条总「多人防串戏锚点表」（每人约 60–100 tok，极简省 Token，严禁脑补和空洞修饰）。
【硬性规则】
1. 必须默认 {{user}} 为女性；
2. 每人严格包含 5 项：姓名与对女 {{user}} 专属称呼、2–3 个不撞车外貌锚点、说话口癖+1句代表台词、与他人绝对区分点（绝不会像XX那样做）、对 {{user}} 的当前态度。
3. 开头严格附带：
===WB_META===
TITLE: 多人防串戏总锚点表
LIGHT: blue
KEYS: 
POSITION: after_char
ROLE: system
DEPTH: 4
ORDER: 110
===WB_CONTENT===
<完整总锚点表>`;

    uiState.isGenerating = true;
    uiState.outputText = '';
    uiState.batchEntries = [];
    uiState.singleWbMeta = null;
    uiState.retryStatus = '正在提取多人防串戏硬锚点...';
    renderModal();
    try {
      const res = await callAI({
        systemPrompt: sys,
        userPrompt: `以下是多人角色卡/世界书设定，请按规范提取防串戏硬锚点：\n\n${src.slice(0, 28000)}`,
        onChunk: (txt) => {
          uiState.outputText = txt;
          const outEl = overlayEl && overlayEl.querySelector('#nnps-output');
          if (outEl) outEl.value = txt;
        }
      });
      const raw = (res || '').trim();
      if (isSplit) {
        const items = parseBatchEntries(raw, false);
        uiState.batchEntries = items;
        uiState.outputText = raw;
        showToast(items.length ? `已拆出 ${items.length} 条角色专属绿灯防串戏锚点！` : '提取完成！', 'success');
      } else {
        const parsed = parseSingleWbMeta(raw, false);
        uiState.singleWbMeta = parsed.meta;
        uiState.outputText = parsed.content || raw;
        showToast('已生成多人防串戏总锚点表！', 'success');
      }
      addHistoryItem({ title: '多人防串戏锚点表', targetType: 'multi_anchor', content: uiState.outputText, batchEntries: uiState.batchEntries || [] });
    } catch (err) {
      if (!err || err.name !== 'AbortError') showToast('提取失败：' + (err?.message || err), 'error');
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  async function runChatMemoryExtract() {
    if (uiState.isGenerating) return;
    let text = (uiState.chatMemPreviewText || '').trim();
    if (!text) {
      const info = extractCleanSTChatMessages(uiState.chatMemRangeMode, uiState.chatMemFrom, uiState.chatMemTo);
      uiState.chatMemTotalFloors = info.total;
      uiState.chatMemPreviewText = info.text;
      uiState.chatMemTokens = estimateTokens(info.text);
      text = info.text.trim();
    }
    if (!text) return showToast('未读取到有效聊天记录，请先打开有对话的聊天或粘贴剧情', 'error');

    const sys = `你是酒馆长聊天记忆提炼助手。请把给定聊天剧情浓缩成 1 条 **150–300 tok** 的防失忆世界书条目。
【铁律】
1. 必须默认 {{user}} 为女性，尊重女 {{user}} 主体性，绝不瞎猜或替她脑补未说出口的心思；
2. 零八股、零空洞心理散文、严禁私设脑补，只写对话里真实发生过的事实；
3. 严格只保留 4 块干货：
   - 事件时间/地点与核心经过
   - 关系变化与情感节点
   - 重要约定 / 礼物 / 秘密 / 身体或物品标记
   - 女 {{user}} 明确表露过的态度或选择
4. 开头必须严格附带标准元数据头：
===WB_META===
TITLE: 记忆·<简短事件标题>
LIGHT: green
KEYS: <3~8个精准事件/地点/物品/人名触发词，英文逗号分隔；严禁填 {{user}}/{{char}} 或“你/我/他/她”单字泛词>
POSITION: at_depth
ROLE: system
DEPTH: 4
ORDER: 200
===WB_CONTENT===
<4 块干货正文>`;

    uiState.isGenerating = true;
    uiState.outputText = '';
    uiState.batchEntries = [];
    uiState.singleWbMeta = null;
    uiState.retryStatus = '正在提炼长聊天防失忆记忆...';
    renderModal();
    try {
      const res = await callAI({
        systemPrompt: sys,
        userPrompt: `请从以下已清洗的聊天记录中提炼防失忆世界书条目：\n\n${text.slice(0, 28000)}`,
        onChunk: (txt) => {
          uiState.outputText = txt;
          const outEl = overlayEl && overlayEl.querySelector('#nnps-output');
          if (outEl) outEl.value = txt;
        }
      });
      const raw = (res || '').trim();
      const parsed = parseSingleWbMeta(raw, false);
      if (parsed.meta) {
        uiState.singleWbMeta = parsed.meta;
        uiState.outputText = parsed.content;
      } else {
        const loose = parseLooseWbMeta(raw, '记忆条目', 0, false);
        uiState.singleWbMeta = loose.meta;
        uiState.outputText = loose.content || raw;
      }
      addHistoryItem({ title: (uiState.singleWbMeta && uiState.singleWbMeta.title) || '聊天记忆提炼', targetType: 'chat_memory', content: uiState.outputText, batchEntries: [] });
      showToast('长聊天记忆已提炼完成，可直接存入当前角色绑定世界书！', 'success');
    } catch (err) {
      if (!err || err.name !== 'AbortError') showToast('记忆提炼失败：' + (err?.message || err), 'error');
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  async function runBatchWorldbookRewrite() {
    if (uiState.isGenerating) return;
    if (!uiState.selectedWbEntries.length) {
      return showToast('请先在下方世界书选择器里勾选要改写的条目～', 'error');
    }
    const antiPatch = (DEFAULT_BANNED_SETS.find(b => b.id === 'ban_anti_ai_alive') || DEFAULT_BANNED_SETS[0]).words;
    const activeBan = (store.prefs.bannedWords || '').trim() || antiPatch;
    const extraReq = (uiState.userInputText || '').trim();
    const activeTones = (store.prefs.toneTags || []).map(id => TONE_TAG_OPTIONS.find(t => t.id === id)).filter(Boolean);
    const edgeNote = activeTones.length ? '\n- 风格基调强化：' + activeTones.map(t => `${t.label}（${t.prompt}）`).join('；') : '';
    const sys = `你是资深 SillyTavern 世界书去 AI 味精修专家。
【核心任务】把用户提供的单条世界书设定逐条改写得**有活人感、零八股味、标点自然**，同时**100% 保留原有核心事实、人物关系、设定红线与具体外貌/感官细节**。
【铁律】
1. 严禁私自新增未提及的新设定、新人物或背景创伤。
2. 合理使用中文标点（逗号、句号、顿号、问号自然断句），禁止破折号/省略号/感叹号堆砌。
3. 严禁使用土味标题头（如“XX的社交圈”“XX的过往经历”）。
4. 只直接输出改写后的纯正文，不要加任何解释、前言或代码块围栏。${edgeNote}

【必须严格遵守的去AI味禁词与活人感补丁】
${activeBan}`;

    uiState.isGenerating = true;
    uiState.batchEntries = [];
    uiState.outputText = '';
    uiState.lastError = null;
    const targets = [...uiState.selectedWbEntries];

    try {
      for (let i = 0; i < targets.length; i++) {
        const en = targets[i];
        uiState.batchRewriteProgress = `正在逐条精修第 ${i + 1} / ${targets.length} 条：${en.name}`;
        renderModal();
        const uPrompt = `【条目标题】${en.name}${extraReq ? `\n【额外改写要求】${extraReq}` : ''}\n\n【待去八股改写的原文】\n${en.content || ''}`;
        const res = await callAI({
          systemPrompt: sys,
          userPrompt: uPrompt,
          onChunk: (txt) => {
            uiState.outputText = txt;
            const outEl = overlayEl && overlayEl.querySelector('#nnps-output');
            if (outEl) { outEl.value = txt; outEl.scrollTop = outEl.scrollHeight; }
          }
        });
        const cleaned = (res || '').trim();
        uiState.batchEntries.push({
          title: en.name || `条目 ${i + 1}`,
          light: en.light || 'blue',
          keys: en.keys || '',
          keysCleaned: [],
          position: en.position || 'before_character_definition',
          role: en.role || 'system',
          depth: en.depth ?? 4,
          order: en.order ?? 100,
          content: cleaned || en.content || '',
          origContent: en.content || '',
          sourceBook: en.book,
          sourceUid: en.uid,
          showDiff: false,
          selected: true,
          expanded: false
        });
      }
      uiState.outputText = uiState.batchEntries.map(e => `### ${e.title}\n${e.content}`).join('\n\n');
      showToast(`已完成 ${uiState.batchEntries.length} 条世界书逐条去八股改写！可展开看红绿对比后一键原位覆盖写回`, 'success');
    } catch (err) {
      if (err && err.name !== 'AbortError') showToast('批量改写中断：' + (err.message || err), 'error');
    } finally {
      uiState.isGenerating = false;
      uiState.batchRewriteProgress = '';
      renderModal();
    }
  }

  async function overwriteSelectedBatchEntries() {
    const picked = uiState.batchEntries.filter(e => e.selected && e.sourceBook && e.sourceUid != null);
    if (!picked.length) return showToast('没有可原位覆盖的已选条目', 'error');
    if (!WIN.confirm(`确定将选中的 ${picked.length} 条改写结果「原位覆盖」写回原世界书吗？（保留原触发词与蓝绿灯）`)) return;
    const byBook = new Map();
    for (const e of picked) {
      if (!byBook.has(e.sourceBook)) byBook.set(e.sourceBook, []);
      byBook.get(e.sourceBook).push({
        mode: 'update',
        targetUid: e.sourceUid,
        title: e.title,
        content: e.content,
        light: e.light,
        keys: e.keys,
        position: e.position,
        role: e.role,
        depth: e.depth,
        order: e.order,
        applyPosition: false,
        preserveStrategy: true,
        strictUpdate: true
      });
    }
    try {
      let total = 0;
      for (const [bookName, items] of byBook.entries()) {
        await writeEntriesToWorldbook(bookName, items);
        uiState.wbEntriesCache[bookName] = await fetchWorldbookEntries(bookName);
        total += items.length;
      }
      showToast(`已成功原位覆盖写回 ${total} 条世界书条目！`, 'success');
    } catch (err) {
      showToast('原位覆盖失败：' + (err.message || err), 'error');
    }
  }

  async function runGeneration(overrideModule) {
    if (uiState.isGenerating) return;
    if (uiState.targetType === 'audit') {
      const wbTok = uiState.selectedWbEntries.reduce((s, e) => s + (e.tokens || 0), 0);
      uiState.auditBeforeTokens = estimateTokens(uiState.auditSourceText) + wbTok;
    }
    const rawBatchPref = store.prefs.batchCount;
    const isBatchOutput = !(overrideModule || uiState.targetType === 'audit' || uiState.targetType === 'cameo') && (
      uiState.targetType === 'auto_plan' || rawBatchPref === 'auto' || Number(rawBatchPref) > 1
    );
    const batchCount = isBatchOutput ? (rawBatchPref === 'auto' || uiState.targetType === 'auto_plan' ? 'auto' : (Number(rawBatchPref) || 2)) : 1;
    const { systemPrompt, userPrompt } = buildPromptPair(overrideModule);
    if (uiState.outputText && uiState.outputText.trim()) pushOutputUndo(uiState.outputText);
    uiState.lastTweakBeforeText = '';
    uiState.showOutputDiff = false;
    uiState.isGenerating = true;
    uiState.outputText = '';
    uiState.singleWbMeta = null;
    uiState.retryStatus = '';
    uiState.lastError = null;
    if (!overrideModule) uiState.batchEntries = [];
    renderModal();

    const defaultUserSide = uiState.targetType === 'user';

    try {
      const result = await callAI({
        systemPrompt,
        userPrompt,
        onChunk: txt => {
          uiState.retryStatus = '';
          uiState.outputText = txt;
          const outEl = overlayEl && overlayEl.querySelector('#nnps-output');
          if (outEl) { outEl.value = txt; outEl.scrollTop = outEl.scrollHeight; }
        },
        onRetry: (attempt, maxRetries) => {
          uiState.retryStatus = `遇到网络波动或限流，正在自动重试 (${attempt}/${maxRetries})...`;
          renderModal();
        }
      });
      uiState.retryStatus = '';
      const rawOut = (result || uiState.outputText || '').trim();
      if (isBatchOutput && rawOut) {
        uiState.outputText = rawOut;
        uiState.batchEntries = parseBatchEntries(rawOut, defaultUserSide);
      } else {
        const parsedSingle = parseSingleWbMeta(rawOut, defaultUserSide);
        uiState.singleWbMeta = parsedSingle.meta;
        uiState.outputText = parsedSingle.content;
      }

      if (batchCount === 1 && (uiState.targetType === 'char' || uiState.targetType === 'custom_char' || uiState.targetType === 'world')) {
        const sm = uiState.singleWbMeta || {};
        if (overrideModule) {
          uiState.generatedPack.push({
            id: overrideModule.id, title: sm.title || overrideModule.label, tag: overrideModule.tag,
            content: uiState.outputText, constant: sm.light !== 'green', light: sm.light || 'blue',
            keys: sm.keys || '', position: sm.position || 'before_character_definition',
            role: sm.role || 'system', depth: sm.depth ?? 4, order: sm.order ?? 200
          });
          uiState.activePackIdx = uiState.generatedPack.length - 1;
        } else {
          uiState.generatedPack = [{
            id: uiState.targetType === 'world' ? 'core' : 'main',
            title: sm.title || (uiState.targetType === 'world' ? '<核心>主卡' : '主卡人设'),
            tag: uiState.targetType === 'world' ? '核心' : 'character_core',
            content: uiState.outputText, constant: sm.light !== 'green', light: sm.light || 'blue',
            keys: sm.keys || '', position: sm.position || 'before_character_definition',
            role: sm.role || 'system', depth: sm.depth ?? 4, order: sm.order ?? 100
          }];
          uiState.activePackIdx = 0;
        }
      }

      if (uiState.outputText) {
        addHistoryItem({
          title: overrideModule ? `${makeHistoryTitle()} [${overrideModule.label}]` : makeHistoryTitle(),
          targetType: uiState.targetType, actionMode: uiState.actionMode, flavors: [...uiState.selectedFlavors],
          format: store.prefs.format, content: uiState.outputText,
          modules: JSON.parse(JSON.stringify(uiState.generatedPack)), batchEntries: JSON.parse(JSON.stringify(uiState.batchEntries))
        });
      }
      showToast(uiState.batchEntries.length ? `已生成并拆分 ${uiState.batchEntries.length} 条设定！` : '生成完成，已自动缓存至历史', 'success');
    } catch (err) {
      uiState.retryStatus = '';
      if (err && err.name === 'AbortError') {
        showToast('已停止生成');
      } else {
        uiState.lastError = diagnoseApiError(err);
        showToast(uiState.lastError.summary, 'error');
      }
    } finally {
      uiState.isGenerating = false;
      uiState.retryStatus = '';
      renderModal();
    }
  }

  function bindPersonasEvents(modal) {
    modal.querySelectorAll('[data-psub]').forEach(btn => {
      btn.onclick = () => { uiState.personaSubTab = btn.getAttribute('data-psub'); renderModal(); };
    });
    const ghostChk = modal.querySelector('#nnps-chk-show-ghosts');
    if (ghostChk) ghostChk.onchange = () => { store.prefs.hideGhostPersonas = !ghostChk.checked; saveStore(); renderModal(); };
    const refBtn = modal.querySelector('#nnps-refresh-personas');
    if (refBtn) refBtn.onclick = async () => { await refreshRealUserAvatars(); renderModal(); showToast('已刷新人设列表'); };
    const pSearch = modal.querySelector('#nnps-persona-search');
    if (pSearch) pSearch.oninput = () => {
      uiState.personaSearch = pSearch.value;
      const pos = pSearch.selectionStart;
      renderModal();
      const next = overlayEl && overlayEl.querySelector('#nnps-persona-search');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
    };
    const hSearch = modal.querySelector('#nnps-history-search');
    if (hSearch) hSearch.oninput = () => {
      uiState.historySearch = hSearch.value;
      const pos = hSearch.selectionStart;
      renderModal();
      const next = overlayEl && overlayEl.querySelector('#nnps-history-search');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
    };
    modal.querySelectorAll('[data-expandp]').forEach(el => {
      el.onclick = () => { const k = el.getAttribute('data-expandp'); uiState.expandedPersonaKey = uiState.expandedPersonaKey === k ? '' : k; renderModal(); };
    });
    modal.querySelectorAll('[data-p-act]').forEach(btn => {
      btn.onclick = async () => {
        const act = btn.getAttribute('data-p-act');
        const p = getUserPersonas().find(x => x.key === btn.getAttribute('data-pkey'));
        if (!p) return;
        if (act === 'copy') { const ok = await copyText(p.description || ''); showToast(ok ? `已复制「${p.name}」` : '复制失败', ok ? 'success' : 'error'); return; }
        if (act === 'optimize') { uiState.targetType = 'user'; uiState.actionMode = 'optimize'; uiState.optimizeSourceText = p.description || ''; }
        else if (act === 'custom_char') { uiState.targetType = 'custom_char'; uiState.anchorPersonaKey = p.key; }
        else if (act === 'audit') { uiState.targetType = 'audit'; uiState.auditSourceText = p.description || ''; }
        uiState.activeTab = 'generate';
        renderModal();
      };
    });
    const diffA = modal.querySelector('#nnps-diff-a');
    if (diffA) diffA.onchange = () => { uiState.diffKeyA = diffA.value; renderModal(); };
    const diffB = modal.querySelector('#nnps-diff-b');
    if (diffB) diffB.onchange = () => { uiState.diffKeyB = diffB.value; renderModal(); };

    const togHDiff = modal.querySelector('#nnps-toggle-hdiff');
    if (togHDiff) togHDiff.onclick = () => {
      uiState.historyDiffOpen = !uiState.historyDiffOpen;
      if (uiState.historyDiffOpen && historyList.length >= 2) {
        if (!uiState.historyDiffIdA) uiState.historyDiffIdA = historyList[1].id;
        if (!uiState.historyDiffIdB) uiState.historyDiffIdB = historyList[0].id;
      }
      renderModal();
    };
    const hdA = modal.querySelector('#nnps-hdiff-a');
    if (hdA) hdA.onchange = () => { uiState.historyDiffIdA = hdA.value; renderModal(); };
    const hdB = modal.querySelector('#nnps-hdiff-b');
    if (hdB) hdB.onchange = () => { uiState.historyDiffIdB = hdB.value; renderModal(); };
    const hdBig = modal.querySelector('#nnps-hdiff-big');
    if (hdBig) hdBig.onclick = () => {
      const a = historyList.find(x => x.id === uiState.historyDiffIdA) || historyList[1];
      const b = historyList.find(x => x.id === uiState.historyDiffIdB) || historyList[0];
      openHistoryBigDiffModal(a, b);
    };
    const clearHis = modal.querySelector('#nnps-clear-his');
    if (clearHis) clearHis.onclick = () => { historyList = historyList.filter(h => h.pinned); saveHistory(); showToast('已清理非置顶历史缓存', 'success'); renderModal(); };
    const clearAllHis = modal.querySelector('#nnps-clear-all-his');
    if (clearAllHis) clearAllHis.onclick = () => openConfirmClearAllHistoryModal();
    modal.querySelectorAll('[data-his-load]').forEach(btn => {
      btn.onclick = () => {
        const h = historyList.find(x => x.id === btn.getAttribute('data-his-load'));
        if (!h) return;
        uiState.outputText = h.content || '';
        uiState.generatedPack = Array.isArray(h.modules) ? JSON.parse(JSON.stringify(h.modules)) : [];
        uiState.batchEntries = Array.isArray(h.batchEntries) ? JSON.parse(JSON.stringify(h.batchEntries)) : [];
        uiState.activePackIdx = uiState.generatedPack.length ? 0 : -1;
        uiState.activeTab = 'generate';
        showToast('已载入历史记录', 'success');
        renderModal();
      };
    });
    modal.querySelectorAll('[data-his-copy]').forEach(btn => {
      btn.onclick = async () => {
        const h = historyList.find(x => x.id === btn.getAttribute('data-his-copy'));
        if (!h) return;
        const ok = await copyText(h.content || '');
        showToast(ok ? '已复制' : '复制失败', ok ? 'success' : 'error');
      };
    });
    modal.querySelectorAll('[data-his-pin]').forEach(btn => {
      btn.onclick = () => {
        const h = historyList.find(x => x.id === btn.getAttribute('data-his-pin'));
        if (!h) return;
        h.pinned = !h.pinned;
        historyList.sort((a, b) => (b.pinned - a.pinned) || (b.createdAt - a.createdAt));
        saveHistory();
        renderModal();
      };
    });
    modal.querySelectorAll('[data-his-del]').forEach(btn => {
      btn.onclick = () => { historyList = historyList.filter(x => x.id !== btn.getAttribute('data-his-del')); saveHistory(); renderModal(); };
    });
  }

  function bindBannedEvents(modal) {
    const syncActiveBanWords = (v, skipStatus) => {
      store.prefs.bannedWords = v;
      const cur = store.bannedSets.find(b => b.id === store.activeBannedSetId);
      if (cur) cur.words = v;
      saveStore();
      pushBannedToShared(true);
      if (!skipStatus) {
        const cntEl = modal.querySelector('#nnps-ban-count');
        if (cntEl) {
          const lineCount = String(v || '').trim() ? String(v).split(/\r?\n/).filter(l => l.trim()).length : 0;
          cntEl.textContent = `${String(v || '').length} 字 · ${lineCount} 行`;
        }
        const stEl = modal.querySelector('#nnps-ban-sync-status');
        if (stEl) {
          stEl.textContent = store.syncSharedBanned !== false
            ? '🟢 已自动保存并同步推送至共享禁词库'
            : '⚪ 已保存至本地（当前未开启全家桶同步）';
        }
      }
    };
    const banTa = modal.querySelector('#nnps-banned-words');
    if (banTa) banTa.oninput = () => syncActiveBanWords(banTa.value, false);

    modal.querySelectorAll('[data-bantab-pick]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-bantab-pick');
        store.activeBannedSetId = id;
        const cur = store.bannedSets.find(b => b.id === id);
        store.prefs.bannedWords = cur ? cur.words : '';
        saveStore();
        pushBannedToShared(true);
        renderModal();
      };
    });

    const newBanBtn = modal.querySelector('#nnps-new-banset');
    if (newBanBtn) newBanBtn.onclick = () => {
      const name = (WIN.prompt('给新禁词版本起个名字：', `自定义禁词 ${store.bannedSets.length + 1}`) || '').trim();
      if (!name) return;
      const id = 'ban_' + Date.now();
      store.bannedSets.push({ id, name, builtin: false, words: store.prefs.bannedWords || '' });
      store.activeBannedSetId = id;
      saveStore();
      pushBannedToShared(true);
      showToast(`已新建禁词版本「${name}」`, 'success');
      renderModal();
    };

    const renameBanBtn = modal.querySelector('#nnps-rename-banset');
    if (renameBanBtn) renameBanBtn.onclick = () => {
      const cur = store.bannedSets.find(b => b.id === store.activeBannedSetId);
      if (!cur) return;
      const name = (WIN.prompt('修改当前禁词版本名称：', cur.name) || '').trim();
      if (!name) return;
      cur.name = name;
      saveStore();
      pushBannedToShared(true);
      renderModal();
    };

    const delBanBtn = modal.querySelector('#nnps-del-banset');
    if (delBanBtn) delBanBtn.onclick = () => {
      const cur = store.bannedSets.find(b => b.id === store.activeBannedSetId);
      if (!cur || cur.builtin) return;
      store.bannedSets = store.bannedSets.filter(b => b.id !== cur.id);
      store.activeBannedSetId = store.bannedSets[0]?.id || 'ban_default';
      store.prefs.bannedWords = store.bannedSets[0]?.words || '';
      saveStore();
      pushBannedToShared(true);
      showToast('已删除该禁词版本');
      renderModal();
    };

    const resetBanBtn = modal.querySelector('#nnps-reset-banset');
    if (resetBanBtn) resetBanBtn.onclick = () => {
      const cur = store.bannedSets.find(b => b.id === store.activeBannedSetId);
      const def = DEFAULT_BANNED_SETS.find(b => b.id === store.activeBannedSetId);
      if (cur && def) {
        cur.words = def.words;
        cur.name = def.name;
        store.prefs.bannedWords = def.words;
        saveStore();
        pushBannedToShared(true);
        showToast('已恢复该版本默认禁词', 'success');
        renderModal();
      }
    };

    const banPresetBtn = modal.querySelector('#nnps-add-cliche-ban');
    if (banPresetBtn) banPresetBtn.onclick = () => {
      const cur = String(store.prefs.bannedWords || '').trim();
      const add = DEFAULT_BANNED_SETS[0].words;
      syncActiveBanWords(cur ? (cur.includes('高频 AI 味套话') ? cur : cur + '\n' + add) : add, true);
      showToast('已追加常用去 AI 味规则', 'success');
      renderModal();
    };

    const copyBanBtn = modal.querySelector('#nnps-copy-banset');
    if (copyBanBtn) copyBanBtn.onclick = async () => {
      const txt = String(store.prefs.bannedWords || '');
      if (!txt.trim()) return showToast('当前禁词内容为空，先粘贴或追加规则吧～', 'error');
      const ok = await copyText(txt);
      showToast(ok ? '已复制当前禁词全文' : '复制失败，请手动全选复制', ok ? 'success' : 'error');
    };

    const clearBanBtn = modal.querySelector('#nnps-clear-ban');
    if (clearBanBtn) clearBanBtn.onclick = () => {
      syncActiveBanWords('', true);
      showToast('已清空当前版本禁词');
      renderModal();
    };
  }

  function bindSettingsEvents(modal) {
    modal.querySelectorAll('[data-ssub]').forEach(btn => {
      btn.onclick = () => { uiState.settingsSubTab = btn.getAttribute('data-ssub'); renderModal(); };
    });
    const streamChk = modal.querySelector('#nnps-stream-chk');
    if (streamChk) streamChk.onchange = () => { store.streamEnabled = streamChk.checked; saveStore(); };
    modal.querySelectorAll('[data-setretry]').forEach(btn => {
      btn.onclick = () => {
        store.prefs.autoRetryCount = Number(btn.getAttribute('data-setretry')) || 0;
        saveStore();
        renderModal();
      };
    });
    const useMainApiBtn = modal.querySelector('#nnps-use-main-api');
    if (useMainApiBtn) useMainApiBtn.onclick = () => {
      store.apiMode = 'main';
      saveStore();
      renderModal();
      showToast('已切换至酒馆主 API', 'success');
    };
    const bindXmlTag = (sel, key) => {
      const el = modal.querySelector(sel);
      if (el) el.oninput = () => {
        store.prefs.xmlTags = store.prefs.xmlTags || {};
        store.prefs.xmlTags[key] = sanitizeXmlTag(el.value);
        saveStore();
      };
    };
    bindXmlTag('#nnps-xmltag-user', 'user');
    bindXmlTag('#nnps-xmltag-char', 'char');
    bindXmlTag('#nnps-xmltag-wb', 'worldbook');
    const chkSyncApis = modal.querySelector('#nnps-chk-sync-shared-apis');
    if (chkSyncApis) chkSyncApis.onchange = () => {
      store.syncSharedApis = chkSyncApis.checked;
      saveStore();
      if (store.syncSharedApis) { pullApisFromShared(true); pushApisToShared(true); }
      showToast(store.syncSharedApis ? '已开启全家桶副 API 共享' : '已切换为独立副 API 配置', 'success');
      renderModal();
    };
    const syncApisNow = modal.querySelector('#nnps-sync-shared-apis-now');
    if (syncApisNow) syncApisNow.onclick = () => {
      if (!store.syncSharedApis) { store.syncSharedApis = true; saveStore(); }
      pullApisFromShared(true);
      showToast(`已同步全家桶副 API 池（共 ${store.customApis.length} 个）`, 'success');
      renderModal();
    };
    const newApiBtn = modal.querySelector('#nnps-new-api-btn');
    if (newApiBtn) newApiBtn.onclick = () => { uiState.editingApiId = ''; renderModal(); };
    modal.querySelectorAll('[data-api-use]').forEach(btn => {
      btn.onclick = () => { store.apiMode = 'custom'; store.activeCustomApiId = btn.getAttribute('data-api-use'); saveStore(); pushApisToShared(true); showToast('已切换为当前副 API', 'success'); renderModal(); };
    });
    modal.querySelectorAll('[data-api-edit]').forEach(btn => {
      btn.onclick = () => { uiState.editingApiId = btn.getAttribute('data-api-edit'); renderModal(); };
    });
    modal.querySelectorAll('[data-api-del]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-api-del');
        store.customApis = store.customApis.filter(a => a.id !== id);
        if (store.activeCustomApiId === id) { store.activeCustomApiId = store.customApis[0]?.id || ''; if (!store.activeCustomApiId) store.apiMode = 'main'; }
        if (uiState.editingApiId === id) uiState.editingApiId = '';
        saveStore(); pushApisToShared(true, id); renderModal();
      };
    });
    const fetchBtn = modal.querySelector('#nnps-fetch-models');
    if (fetchBtn) fetchBtn.onclick = async () => {
      const url = modal.querySelector('#nnps-api-url').value.trim();
      const rawKey = modal.querySelector('#nnps-api-key').value.trim();
      const editingTarget = uiState.editingApiId ? store.customApis.find(a => a.id === uiState.editingApiId) : null;
      const sameOrigin = editingTarget && getUrlOriginSafe(url) && getUrlOriginSafe(url) === getUrlOriginSafe(editingTarget.baseUrl);
      if (editingTarget && !sameOrigin && !rawKey) {
        return showToast('⚠️ 检测到 Base URL 域名已变更，禁止复用旧 API Key，请填写新接口的 Key', 'warning');
      }
      const key = rawKey || (sameOrigin && editingTarget && editingTarget.apiKey ? String(editingTarget.apiKey).trim() : '');
      fetchBtn.disabled = true; fetchBtn.textContent = '拉取中...';
      try {
        const models = await fetchCustomModelList(url, key);
        const wrap = modal.querySelector('#nnps-model-picker-wrap');
        wrap.innerHTML = `<label class="nnps-label">点击选用已拉取的模型（共 ${models.length} 个）</label><select class="nnps-select" id="nnps-fetched-model-sel">${models.map(m => `<option value="${escHtml(m)}">${escHtml(m)}</option>`).join('')}</select>`;
        const sel = wrap.querySelector('#nnps-fetched-model-sel');
        const modelIn = modal.querySelector('#nnps-api-model');
        if (sel && models[0]) { modelIn.value = models[0]; sel.onchange = () => { modelIn.value = sel.value; }; }
        upgradeAllSelects(wrap);
        showToast(`成功拉取 ${models.length} 个模型`, 'success');
      } catch (err) { showToast(err.message || '拉取失败', 'error'); }
      finally { fetchBtn.disabled = false; fetchBtn.textContent = '拉取'; }
    };
    const saveApiBtn = modal.querySelector('#nnps-save-api-btn');
    if (saveApiBtn) saveApiBtn.onclick = () => {
      const name = modal.querySelector('#nnps-api-name').value.trim();
      const baseUrl = modal.querySelector('#nnps-api-url').value.trim();
      const apiKey = modal.querySelector('#nnps-api-key').value.trim();
      const model = modal.querySelector('#nnps-api-model').value.trim();
      const temperature = modal.querySelector('#nnps-api-temp').value.trim();
      const maxTokens = modal.querySelector('#nnps-api-maxtok').value.trim();
      if (!baseUrl || !model) return showToast('请填写 Base URL 和模型名', 'error');
      if (uiState.editingApiId) {
        const target = store.customApis.find(a => a.id === uiState.editingApiId);
        if (target) {
          const sameOrigin = getUrlOriginSafe(baseUrl) && getUrlOriginSafe(baseUrl) === getUrlOriginSafe(target.baseUrl);
          if (!sameOrigin && !apiKey) {
            return showToast('⚠️ 检测到 Base URL 域名已变更，禁止复用旧 API Key，请填写新接口的 Key', 'warning');
          }
          const finalKey = apiKey || (sameOrigin ? (target.apiKey || '') : '');
          Object.assign(target, { name: name || model, baseUrl, apiKey: finalKey, model, temperature, maxTokens, updatedAt: Date.now() });
        }
      } else {
        const newId = generateUniqueApiId();
        store.customApis.push({ id: newId, name: name || model, baseUrl, apiKey, model, temperature, maxTokens, updatedAt: Date.now() });
        store.activeCustomApiId = newId; uiState.editingApiId = newId;
      }
      saveStore(); pushApisToShared(true); showToast(store.syncSharedApis ? '副 API 已保存并同步至全家桶' : '副 API 配置已保存', 'success'); renderModal();
    };

    modal.querySelectorAll('[data-editprompt]').forEach(btn => {
      btn.onclick = () => { uiState.editingPromptId = btn.getAttribute('data-editprompt'); renderModal(); };
    });
    const openBpEd = modal.querySelector('#nnps-open-bp-editor');
    if (openBpEd) openBpEd.onclick = () => openBubblePromptEditorModal();
    const newPromptBtn = modal.querySelector('#nnps-new-prompt-btn');
    if (newPromptBtn) newPromptBtn.onclick = () => {
      const id = 'prompt_' + Date.now();
      store.prompts.push({ id, name: '自定义提示词 ' + store.prompts.length, builtin: false, systemPrompt: DEFAULT_PROMPTS[0].systemPrompt });
      uiState.editingPromptId = id; saveStore(); renderModal();
    };
    const savePromptBtn = modal.querySelector('#nnps-save-prompt-btn');
    if (savePromptBtn) savePromptBtn.onclick = () => {
      const p = store.prompts.find(x => x.id === uiState.editingPromptId);
      if (!p) return;
      p.name = modal.querySelector('#nnps-edit-prompt-name').value.trim() || p.name;
      p.systemPrompt = modal.querySelector('#nnps-edit-prompt-body').value;
      saveStore(); showToast('提示词已保存', 'success'); renderModal();
    };
    const resetPromptBtn = modal.querySelector('#nnps-reset-prompt-btn');
    if (resetPromptBtn) resetPromptBtn.onclick = () => {
      const def = DEFAULT_PROMPTS.find(x => x.id === uiState.editingPromptId) || DEFAULT_PROMPTS[0];
      const cur = store.prompts.find(x => x.id === uiState.editingPromptId);
      if (cur && def) { cur.name = def.name; cur.systemPrompt = def.systemPrompt; saveStore(); showToast('已恢复默认提示词', 'success'); renderModal(); }
    };
    const delPromptBtn = modal.querySelector('#nnps-del-prompt-btn');
    if (delPromptBtn) delPromptBtn.onclick = () => {
      store.prompts = store.prompts.filter(x => x.id !== uiState.editingPromptId);
      uiState.editingPromptId = store.prompts[0]?.id || 'default_general';
      if (!store.prompts.some(x => x.id === store.activePromptId)) store.activePromptId = store.prompts[0]?.id || 'default_general';
      saveStore(); renderModal();
    };

    const etSel = modal.querySelector('#nnps-edit-tpl-sel');
    if (etSel) etSel.onchange = () => { uiState.editingTemplateKey = etSel.value; renderModal(); };
    const newTplBtn = modal.querySelector('#nnps-new-tpl-btn');
    if (newTplBtn) newTplBtn.onclick = () => {
      const id = 'tpl_' + Date.now();
      store.customTemplates.push({ id, name: '我的自定义模板 ' + (store.customTemplates.length + 1), content: DEFAULT_TEMPLATES.user_compact_yaml });
      uiState.editingTemplateKey = id; saveStore(); renderModal();
    };
    const saveTplBtn = modal.querySelector('#nnps-save-tpl-btn');
    if (saveTplBtn) saveTplBtn.onclick = () => {
      const body = modal.querySelector('#nnps-edit-tpl-body').value;
      const custom = store.customTemplates.find(t => t.id === uiState.editingTemplateKey);
      if (custom) {
        const nameIn = modal.querySelector('#nnps-edit-tpl-name');
        if (nameIn && nameIn.value.trim()) custom.name = nameIn.value.trim();
        custom.content = body;
      } else { store.templates[uiState.editingTemplateKey] = body; }
      saveStore(); showToast('模板已保存', 'success'); renderModal();
    };
    const resetTplBtn = modal.querySelector('#nnps-reset-tpl-btn');
    if (resetTplBtn) resetTplBtn.onclick = () => {
      if (DEFAULT_TEMPLATES[uiState.editingTemplateKey]) {
        store.templates[uiState.editingTemplateKey] = DEFAULT_TEMPLATES[uiState.editingTemplateKey];
        saveStore(); showToast('已恢复该模板默认值', 'success'); renderModal();
      }
    };
    const delTplBtn = modal.querySelector('#nnps-del-tpl-btn');
    if (delTplBtn) delTplBtn.onclick = () => {
      store.customTemplates = store.customTemplates.filter(t => t.id !== uiState.editingTemplateKey);
      uiState.editingTemplateKey = 'user_detailed_yaml'; saveStore(); renderModal();
    };

    const chkSyncApp = modal.querySelector('#nnps-chk-sync-shared-appearance');
    if (chkSyncApp) chkSyncApp.onchange = () => {
      store.syncSharedAppearance = chkSyncApp.checked;
      saveStore();
      if (store.syncSharedAppearance) pushAppearanceToShared(true);
      showToast(store.syncSharedAppearance ? '已开启全家桶外观同步' : '已切换为独立外观设置', 'success');
    };
    const chkSyncBan = modal.querySelector('#nnps-chk-sync-shared-banned');
    if (chkSyncBan) chkSyncBan.onchange = () => {
      store.syncSharedBanned = chkSyncBan.checked;
      saveStore();
      if (store.syncSharedBanned) { pullBannedFromShared(true); pushBannedToShared(true); }
      showToast(store.syncSharedBanned ? '已开启全家桶禁词库同步' : '已切换为独立禁词库', 'success');
    };
    const chkFabStag = modal.querySelector('#nnps-chk-sync-fab-stagger');
    if (chkFabStag) chkFabStag.onchange = () => {
      store.syncFabAutoStagger = chkFabStag.checked;
      saveStore(); applyFabPos();
      showToast(store.syncFabAutoStagger ? '已开启悬浮球防重叠自动错开' : '已关闭悬浮球自动错开');
    };
    modal.querySelectorAll('[data-settheme]').forEach(btn => {
      btn.onclick = () => { store.theme = btn.getAttribute('data-settheme'); saveStore(); applyThemeVars(); pushAppearanceToShared(true); renderModal(); };
    });
    const opRange = modal.querySelector('#nnps-op-range');
    if (opRange) opRange.oninput = () => {
      store.glassOpacity = Number(opRange.value);
      const v = modal.querySelector('#nnps-op-val');
      if (v) v.textContent = Math.round(store.glassOpacity * 100) + '%';
      applyThemeVars(); saveStore(); pushAppearanceToShared(true);
    };
    const blurRange = modal.querySelector('#nnps-blur-range');
    if (blurRange) blurRange.oninput = () => {
      store.glassBlur = Number(blurRange.value);
      const v = modal.querySelector('#nnps-blur-val');
      if (v) v.textContent = store.glassBlur + 'px';
      applyThemeVars(); saveStore(); pushAppearanceToShared(true);
    };
    modal.querySelectorAll('[data-prevmode]').forEach(btn => {
      btn.onclick = () => { store.entryPreviewMode = btn.getAttribute('data-prevmode') === 'inline' ? 'inline' : 'modal'; saveStore(); renderModal(); };
    });
    const chkRem = modal.querySelector('#nnps-chk-remember-tab');
    if (chkRem) chkRem.onchange = () => { store.rememberLastView = chkRem.checked; store.lastActiveTab = uiState.activeTab; saveStore(); };
    const chkAd = modal.querySelector('#nnps-chk-autodetect-char');
    if (chkAd) chkAd.onchange = () => { store.autoDetectChar = chkAd.checked; saveStore(); };
    const chkAl = modal.querySelector('#nnps-chk-autoload-char');
    if (chkAl) chkAl.onchange = () => { store.autoLoadCharOnOpen = chkAl.checked; saveStore(); };
    modal.querySelectorAll('[data-delbl]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-delbl'));
        store.charAutoBlacklist = (store.charAutoBlacklist || []).filter((_, i) => i !== idx);
        saveStore(); renderModal();
      };
    });
    const blAddBtn = modal.querySelector('#nnps-bl-add-btn');
    if (blAddBtn) blAddBtn.onclick = () => {
      const inp = modal.querySelector('#nnps-bl-add-in');
      const val = (inp ? inp.value : '').trim();
      if (!val) return showToast('请输入要拉黑的角色名', 'error');
      store.charAutoBlacklist = Array.from(new Set([...(store.charAutoBlacklist || []), val]));
      saveStore(); showToast(`已加入黑名单：${val}`, 'success'); renderModal();
    };
    const blResetBtn = modal.querySelector('#nnps-bl-reset-btn');
    if (blResetBtn) blResetBtn.onclick = () => {
      store.charAutoBlacklist = [...DEFAULT_CHAR_BLACKLIST];
      saveStore(); showToast('已恢复默认黑名单'); renderModal();
    };

    modal.querySelectorAll('[data-fontpreset]').forEach(btn => {
      btn.onclick = async () => {
        store.fontPreset = btn.getAttribute('data-fontpreset');
        saveStore();
        if (store.fontPreset === 'local') {
          await refreshSharedFontList();
          await loadLocalFontFromDb();
        } else if (store.syncSharedFont === true) {
          broadcastSharedFontChange({ listUpdated: false, syncActive: true, id: '' });
        }
        applyCustomFontAndCss();
        renderModal();
      };
    });
    const pickLocalDir = modal.querySelector('#nnps-pick-local-font-dir');
    const localDirInput = modal.querySelector('#nnps-local-font-dir');
    if (pickLocalDir && localDirInput) pickLocalDir.onclick = () => localDirInput.click();
    if (localDirInput) localDirInput.onchange = (e) => {
      if (e.target.files && e.target.files.length) importLocalFontFiles(e.target.files);
      e.target.value = '';
    };
    const pickLocalFont = modal.querySelector('#nnps-pick-local-font');
    const localFontFile = modal.querySelector('#nnps-local-font-file');
    if (pickLocalFont && localFontFile) pickLocalFont.onclick = () => localFontFile.click();
    if (localFontFile) localFontFile.onchange = (e) => {
      if (e.target.files && e.target.files.length) importLocalFontFiles(e.target.files);
      e.target.value = '';
    };
    const refreshFontsBtn = modal.querySelector('#nnps-refresh-shared-fonts');
    if (refreshFontsBtn) refreshFontsBtn.onclick = async () => {
      await refreshSharedFontList();
      showToast(`已刷新公共字体库（共 ${uiState.sharedFonts.length} 个字体）`, 'success');
      renderModal();
    };
    const chkSyncFont = modal.querySelector('#nnps-chk-sync-shared-font');
    if (chkSyncFont) chkSyncFont.onchange = () => {
      store.syncSharedFont = chkSyncFont.checked;
      saveStore();
      if (store.syncSharedFont && store.fontPreset === 'local' && store.localFontId) {
        broadcastSharedFontChange({
          syncActive: true,
          id: store.localFontId,
          name: store.localFontName,
          size: store.localFontSize
        });
      }
    };
    modal.querySelectorAll('[data-picksharedfont]').forEach(btn => {
      btn.onclick = () => selectSharedFontById(btn.getAttribute('data-picksharedfont'));
    });
    modal.querySelectorAll('[data-delsharedfont]').forEach(btn => {
      btn.onclick = () => deleteSharedFontById(btn.getAttribute('data-delsharedfont'));
    });
    const clearLocalFont = modal.querySelector('#nnps-clear-local-font');
    if (clearLocalFont) clearLocalFont.onclick = () => clearAllSharedFonts();
    const fontUrlIn = modal.querySelector('#nnps-custom-font-url');
    if (fontUrlIn) fontUrlIn.oninput = () => { store.customFontUrl = fontUrlIn.value; };
    const fontNameIn = modal.querySelector('#nnps-custom-font-name');
    if (fontNameIn) fontNameIn.oninput = () => { store.customFontName = fontNameIn.value; };
    const applyFontBtn = modal.querySelector('#nnps-apply-custom-font');
    if (applyFontBtn) applyFontBtn.onclick = () => { store.fontPreset = 'custom'; saveStore(); applyCustomFontAndCss(); showToast('自定义字体已应用', 'success'); renderModal(); };
    const fontSizeRange = modal.querySelector('#nnps-fontsize-range');
    if (fontSizeRange) fontSizeRange.oninput = () => {
      store.fontSize = Math.max(12, Math.min(18, Number(fontSizeRange.value) || 13));
      const v = modal.querySelector('#nnps-fontsize-val');
      if (v) v.textContent = store.fontSize + 'px';
      applyCustomFontAndCss(); saveStore(); pushAppearanceToShared(true);
    };

    const customCssTa = modal.querySelector('#nnps-custom-css-ta');
    if (customCssTa) customCssTa.oninput = () => { store.customCss = customCssTa.value; };
    const applyCssBtn = modal.querySelector('#nnps-apply-custom-css');
    if (applyCssBtn) applyCssBtn.onclick = () => { saveStore(); applyCustomFontAndCss(); pushAppearanceToShared(true); showToast('自定义 CSS 主题已应用', 'success'); };
    const resetCssBtn = modal.querySelector('#nnps-reset-custom-css');
    if (resetCssBtn) resetCssBtn.onclick = () => { store.customCss = ''; saveStore(); applyCustomFontAndCss(); pushAppearanceToShared(true); showToast('已恢复默认样式'); renderModal(); };
    const copyAiMdBtn = modal.querySelector('#nnps-copy-ai-md');
    if (copyAiMdBtn) copyAiMdBtn.onclick = async () => {
      const ok = await copyText(buildAiThemePromptMd());
      showToast(ok ? '已复制 AI 美化需求.md，可直接发给 AI 写主题 CSS' : '复制失败', ok ? 'success' : 'error');
    };
    const exportAiMdBtn = modal.querySelector('#nnps-export-ai-md');
    if (exportAiMdBtn) exportAiMdBtn.onclick = () => {
      downloadBlob(new Blob([buildAiThemePromptMd()], { type: 'text/markdown;charset=utf-8' }), '宁宁人设工坊_AI美化需求说明.md');
      showToast('已导出 AI 美化需求.md', 'success');
    };
    const saveSkinBtn = modal.querySelector('#nnps-save-css-skin');
    if (saveSkinBtn) saveSkinBtn.onclick = () => {
      const cssText = (store.customCss || '').trim();
      if (!cssText) return showToast('请先在上方填入自定义 CSS 再保存皮肤', 'error');
      const nameIn = modal.querySelector('#nnps-css-skin-name');
      const name = (nameIn?.value || '').trim() || `皮肤 ${(store.customCssSkins || []).length + 1}`;
      store.customCssSkins = store.customCssSkins || [];
      const existing = store.customCssSkins.find(s => s.name === name);
      if (existing) existing.css = cssText;
      else store.customCssSkins.push({ id: `sk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, name, css: cssText });
      saveStore(); applyCustomFontAndCss(); pushAppearanceToShared(true);
      showToast(`已保存自定义皮肤「${name}」`, 'success'); renderModal();
    };
    modal.querySelectorAll('[data-applyskin]').forEach(btn => {
      btn.onclick = () => {
        const sk = (store.customCssSkins || []).find(s => s.id === btn.getAttribute('data-applyskin'));
        if (!sk) return;
        store.customCss = sk.css; saveStore(); applyCustomFontAndCss(); pushAppearanceToShared(true);
        showToast(`已切换皮肤「${sk.name}」`, 'success'); renderModal();
      };
    });
    modal.querySelectorAll('[data-delskin]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-delskin');
        store.customCssSkins = (store.customCssSkins || []).filter(s => s.id !== id);
        saveStore(); pushAppearanceToShared(true); showToast('已删除该皮肤槽位'); renderModal();
      };
    });

    const chkFab = modal.querySelector('#nnps-chk-fab');
    if (chkFab) chkFab.onchange = () => { store.showFab = chkFab.checked; saveStore(); syncFabVisibility(); renderModal(); };
    const chkExt = modal.querySelector('#nnps-chk-ext');
    if (chkExt) chkExt.onchange = () => { store.showExtMenu = chkExt.checked; saveStore(); syncExtMenuEntry(); };
    const ufoEnChk = modal.querySelector('#nnps-ufo-enabled');
    if (ufoEnChk) ufoEnChk.onchange = () => {
      writeSharedUfoConfig({ enabled: ufoEnChk.checked }, true);
      syncFabVisibility();
      syncSharedUfoWidget();
      renderModal();
    };
    const ufoHdrChk = modal.querySelector('#nnps-ufo-header-btn');
    if (ufoHdrChk) ufoHdrChk.onchange = () => {
      writeSharedUfoConfig({ showHeaderUfoBtn: ufoHdrChk.checked }, true);
      renderModal();
    };
    const ufoHideSingleChk = modal.querySelector('#nnps-ufo-hide-single');
    if (ufoHideSingleChk) ufoHideSingleChk.onchange = () => {
      writeSharedUfoConfig({ hideSingleFabs: ufoHideSingleChk.checked }, true);
      syncFabVisibility();
      renderModal();
    };
    modal.querySelectorAll('[data-ufostyle]').forEach(btn => {
      btn.onclick = () => {
        writeSharedUfoConfig({ fabStyle: btn.getAttribute('data-ufostyle') }, true);
        syncSharedUfoWidget();
        renderModal();
      };
    });
    modal.querySelectorAll('[data-ufomode]').forEach(btn => {
      btn.onclick = () => {
        writeSharedUfoConfig({ clickMode: btn.getAttribute('data-ufomode') }, true);
        syncSharedUfoWidget();
        renderModal();
      };
    });
    modal.querySelectorAll('[data-ufotarget]').forEach(btn => {
      btn.onclick = () => {
        writeSharedUfoConfig({ quickTarget: btn.getAttribute('data-ufotarget') }, true);
        syncSharedUfoWidget();
        renderModal();
      };
    });
    const ufoSizeIn = modal.querySelector('#nnps-ufo-size');
    if (ufoSizeIn) ufoSizeIn.oninput = () => {
      const sz = Math.max(34, Math.min(62, Number(ufoSizeIn.value) || 46));
      const v = modal.querySelector('#nnps-ufo-size-val');
      if (v) v.textContent = sz + 'px';
      writeSharedUfoConfig({ size: sz }, true);
      syncSharedUfoWidget();
    };
    const ufoIdleIn = modal.querySelector('#nnps-ufo-idle');
    if (ufoIdleIn) ufoIdleIn.oninput = () => {
      const op = Math.max(15, Math.min(85, Number(ufoIdleIn.value) || 38));
      const v = modal.querySelector('#nnps-ufo-idle-val');
      if (v) v.textContent = op + '%';
      writeSharedUfoConfig({ idleOpacity: op }, true);
      syncSharedUfoWidget();
    };
    const ufoTuckIn = modal.querySelector('#nnps-ufo-tuck');
    if (ufoTuckIn) ufoTuckIn.oninput = () => {
      const tk = Math.max(0, Math.min(80, Number(ufoTuckIn.value) || 50));
      const v = modal.querySelector('#nnps-ufo-tuck-val');
      if (v) v.textContent = tk + '%';
      writeSharedUfoConfig({ tuckDepth: tk }, true);
      syncSharedUfoWidget();
    };
    modal.querySelectorAll('[data-fabicon]').forEach(btn => {
      btn.onclick = () => { store.floatingIcon = btn.getAttribute('data-fabicon') || '✨'; saveStore(); applyFabPos(); renderModal(); };
    });
    const fabIconIn = modal.querySelector('#nnps-fab-icon-in');
    if (fabIconIn) fabIconIn.oninput = () => {
      const v = fabIconIn.value.trim();
      if (v) { store.floatingIcon = v.slice(0, 4); saveStore(); applyFabPos(); }
    };
    const fabSizeRange = modal.querySelector('#nnps-fab-size');
    if (fabSizeRange) fabSizeRange.oninput = () => {
      store.floatingSize = Math.max(28, Math.min(64, Number(fabSizeRange.value) || 44));
      const v = modal.querySelector('#nnps-fab-size-val');
      if (v) v.textContent = store.floatingSize + 'px';
      saveStore(); applyFabPos();
    };
    const fabIdleRange = modal.querySelector('#nnps-fab-idle');
    if (fabIdleRange) fabIdleRange.oninput = () => {
      store.floatingIdleOpacity = Math.max(10, Math.min(85, Number(fabIdleRange.value) || 35));
      const v = modal.querySelector('#nnps-fab-idle-val');
      if (v) v.textContent = store.floatingIdleOpacity + '%';
      saveStore(); applyFabPos();
    };
    const fabTuckRange = modal.querySelector('#nnps-fab-tuck');
    if (fabTuckRange) fabTuckRange.oninput = () => {
      store.floatingTuckDepth = Math.max(0, Math.min(80, Number(fabTuckRange.value) || 0));
      const v = modal.querySelector('#nnps-fab-tuck-val');
      if (v) v.textContent = store.floatingTuckDepth + '%';
      saveStore(); applyFabPos();
    };
    modal.querySelectorAll('[data-fabcorner]').forEach(btn => {
      btn.onclick = () => {
        const c = btn.getAttribute('data-fabcorner');
        const vh = WIN.innerHeight || 700;
        if (c === 'tl') store.fabPos = { side: 'left', top: 80 };
        if (c === 'tr') store.fabPos = { side: 'right', top: 80 };
        if (c === 'bl') store.fabPos = { side: 'left', top: Math.max(60, vh - 120) };
        if (c === 'br') store.fabPos = { side: 'right', top: Math.max(60, vh - 120) };
        saveStore(); applyFabPos(); resetFabIdle();
      };
    });
    const resetFab = modal.querySelector('#nnps-reset-fab');
    if (resetFab) resetFab.onclick = () => { store.fabPos = { side: 'right', top: 150 }; saveStore(); mountFab(); showToast('悬浮球位置已重置'); };

    const expKeyChk = modal.querySelector('#nnps-chk-export-key');
    if (expKeyChk) expKeyChk.onchange = () => { uiState.includeApiKeyInBackup = expKeyChk.checked; renderModal(); };
    const buildBackupPayload = (withKey) => {
      const cloned = JSON.parse(JSON.stringify(store));
      if (!withKey && Array.isArray(cloned.customApis)) cloned.customApis.forEach(a => { a.apiKey = ''; });
      const head = withKey
        ? { _DANGER_WARNING: '🚨 本文件包含明文 API Key！绝不可发送给他人或上传任何公开平台！', _app: 'ning-persona-studio', version: VERSION, store: cloned }
        : { _PRIVACY_NOTE: '已自动剥离 API Key；仅含个人模板与设置，分享前请自行复核', _app: 'ning-persona-studio', version: VERSION, store: cloned };
      return JSON.stringify(head, null, 2);
    };
    const confirmKeyExport = (actionLabel, onProceed) => {
      if (!uiState.includeApiKeyInBackup) return onProceed(false);
      const mask = DOC.createElement('div');
      mask.className = 'nnps-subdialog-mask';
      mask.innerHTML = `
        <div class="nnps-subdialog" style="width:min(420px,92vw);display:flex;flex-direction:column;gap:10px;">
          <b style="font-size:14.5px;color:var(--nnps-danger);">🚨 二次确认：即将${escHtml(actionLabel)}含明文 API Key 配置</b>
          <div style="font-size:12.5px;line-height:1.6;">
            此操作包含你的真实副 API Key，<b>绝对不可</b>发给任何人、截图或上传到群/网盘！确认仅用于本人私密换机备份吗？
          </div>
          <div class="nnps-row" style="justify-content:flex-end;gap:8px;">
            <button type="button" class="nnps-btn sm" id="nnps-kexp-cancel">取消（更安全）</button>
            <button type="button" class="nnps-btn sm danger" id="nnps-kexp-ok">确认继续${escHtml(actionLabel)}</button>
          </div>
        </div>
      `;
      mask.querySelector('#nnps-kexp-cancel').onclick = () => mask.remove();
      mask.onclick = (e) => { if (e.target === mask) mask.remove(); };
      mask.querySelector('#nnps-kexp-ok').onclick = () => { mask.remove(); onProceed(true); };
      (overlayEl || DOC.body).appendChild(mask);
    };
    const expFileBtn = modal.querySelector('#nnps-export-cfg-file');
    if (expFileBtn) expFileBtn.onclick = () => {
      confirmKeyExport('导出', (withKey) => {
        const fname = withKey
          ? `ningpersona-PRIVATE-含Key切勿外传-v${VERSION}.json`
          : `ningpersona-config-v${VERSION}.json`;
        downloadBlob(new Blob([buildBackupPayload(withKey)], { type: 'application/json;charset=utf-8' }), fname);
        if (withKey) { uiState.includeApiKeyInBackup = false; renderModal(); }
        showToast(withKey ? '⚠️ 已导出含 Key 私密配置（勾选已自动复位）' : '安全配置文件已导出（已剥离 API Key）', 'success');
      });
    };
    const expCopyBtn = modal.querySelector('#nnps-export-cfg-copy');
    if (expCopyBtn) expCopyBtn.onclick = () => {
      confirmKeyExport('复制', async (withKey) => {
        const ok = await copyText(buildBackupPayload(withKey));
        if (withKey) { uiState.includeApiKeyInBackup = false; renderModal(); }
        showToast(ok ? (withKey ? '⚠️ 已复制含 Key 文本（切勿外传，勾选已复位）' : '安全配置 JSON 已复制到剪贴板') : '复制失败', ok ? 'success' : 'error');
      });
    };
    const applyImportedJson = rawText => {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed && parsed._app === 'ning-suite-bundle-v2') {
          applySuiteBundleV2(parsed);
          return;
        }
        const incoming = parsed && parsed.store ? parsed.store : parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('无效的配置格式');
        if ((incoming.customCss && String(incoming.customCss).trim()) || (incoming.customFontUrl && String(incoming.customFontUrl).trim())) {
          if (!WIN.confirm('导入的配置包含自定义 CSS 或外部字体链接，请确认来源可信后再继续导入？')) return;
        }
        const prevApis = Array.isArray(store.customApis) ? store.customApis : [];
        const def = createDefaultStore();
        store = Object.assign({}, def, incoming);
        store.prefs = Object.assign({}, def.prefs, incoming.prefs || {});
        store.templates = Object.assign({}, def.templates, incoming.templates || {});
        if (!store.chatTagBook || typeof store.chatTagBook !== 'object' || Array.isArray(store.chatTagBook)) {
          store.chatTagBook = {};
        }
        store.customPhrases = Array.isArray(incoming.customPhrases) ? normalizeCustomPhrases(incoming.customPhrases) : (Array.isArray(store.customPhrases) ? normalizeCustomPhrases(store.customPhrases) : JSON.parse(JSON.stringify(DEFAULT_CUSTOM_PHRASES)));
        if (store.prefs.batchCount !== 'auto') {
          const bcNum = Number(store.prefs.batchCount);
          store.prefs.batchCount = Number.isFinite(bcNum) ? Math.min(10, Math.max(1, Math.round(bcNum))) : 1;
        }
        if (!Array.isArray(store.prompts) || !store.prompts.length) store.prompts = def.prompts;
        if (!Array.isArray(store.bubblePrompts) || !store.bubblePrompts.length) {
          store.bubblePrompts = DEFAULT_BUBBLE_PROMPTS.map(p => ({ ...p }));
        }
        if (Array.isArray(store.customApis)) {
          store.customApis = store.customApis.map(a => {
            if (!a.apiKey) {
              const old = prevApis.find(p => p.id === a.id || (p.baseUrl === a.baseUrl && p.model === a.model));
              if (old && old.apiKey) return Object.assign({}, a, { apiKey: old.apiKey });
            }
            return a;
          });
        }
        saveStore(); applyThemeVars(); applyCustomFontAndCss(); syncFabVisibility(); syncExtMenuEntry();
        pushApisToShared(true); pushAppearanceToShared(true); pushBannedToShared(true);
        showToast('配置导入成功（本地已有 API Key 已自动保留）！', 'success'); renderModal();
      } catch (err) { showToast('导入失败：' + (err.message || 'JSON 格式错误'), 'error'); }
    };
    const impBtn = modal.querySelector('#nnps-import-cfg-btn');
    const impFile = modal.querySelector('#nnps-import-cfg-file');
    if (impBtn && impFile) {
      impBtn.onclick = () => impFile.click();
      impFile.onchange = async () => { const f = impFile.files && impFile.files[0]; if (f) applyImportedJson(await f.text()); };
    }
    const impApply = modal.querySelector('#nnps-import-cfg-apply');
    if (impApply) impApply.onclick = () => {
      const txt = modal.querySelector('#nnps-import-cfg-text').value.trim();
      if (!txt) return showToast('请先粘贴配置 JSON 文本', 'error');
      applyImportedJson(txt);
    };
    const sbExpBtn = modal.querySelector('#nnps-suite-bundle-export');
    if (sbExpBtn) sbExpBtn.onclick = () => exportSuiteBundleV2File();
    const sbImpBtn = modal.querySelector('#nnps-suite-bundle-import');
    const sbImpFile = modal.querySelector('#nnps-suite-bundle-file');
    if (sbImpBtn && sbImpFile) {
      sbImpBtn.onclick = () => sbImpFile.click();
      sbImpFile.onchange = async () => {
        const f = sbImpFile.files && sbImpFile.files[0];
        if (!f) return;
        try { applySuiteBundleV2(JSON.parse(await f.text())); }
        catch (err) { showToast('合体备份导入失败：' + (err.message || err), 'error'); }
        sbImpFile.value = '';
      };
    }
  }

  // ==================== 悬浮球 & 扩展菜单入口 ====================

  function resetFabIdle() {
    if (!fabEl) return;
    fabEl.classList.remove('idle');
    clearTimeout(fabIdleTimer);
    fabIdleTimer = setTimeout(() => { if (fabEl) fabEl.classList.add('idle'); }, 3200);
  }

  let onFabMouseMove = null;
  let onFabMouseUp = null;

  function applyFabPos(shouldRegister = true) {
    if (!fabEl) return;
    const sz = Math.max(28, Math.min(64, Number(store.floatingSize || 44)));
    const idleOp = Math.max(10, Math.min(85, Number(store.floatingIdleOpacity ?? 35))) / 100;
    const tuck = Math.max(0, Math.min(80, Number(store.floatingTuckDepth ?? 55)));
    const isLeft = store.fabPos?.side === 'left';
    const side = isLeft ? 'left' : 'right';
    const top = resolveStaggeredFabTop(side, store.fabPos?.top || 150, sz);
    if (shouldRegister && store.showFab) registerFabSlot(side, top, sz);
    fabEl.textContent = store.floatingIcon || '✨';
    fabEl.style.width = sz + 'px';
    fabEl.style.height = sz + 'px';
    fabEl.style.fontSize = Math.round(sz * 0.43) + 'px';
    fabEl.style.setProperty('--nnps-fab-idle-op', idleOp.toFixed(2));
    fabEl.style.setProperty('--nnps-fab-tuck', tuck + '%');
    fabEl.style.top = top + 'px';
    fabEl.classList.toggle('dock-left', isLeft);
    fabEl.classList.toggle('dock-right', !isLeft);
    if (isLeft) { fabEl.style.left = '6px'; fabEl.style.right = 'auto'; }
    else { fabEl.style.right = '6px'; fabEl.style.left = 'auto'; }
  }

  function mountFab() {
    const old = DOC.getElementById('nnps-fab');
    if (old) old.remove();
    fabEl = DOC.createElement('div');
    fabEl.id = 'nnps-fab';
    fabEl.title = '打开 宁宁人设工坊（空闲自动贴边）';
    fabEl.textContent = '✨';
    (DOC.documentElement || DOC.body).appendChild(fabEl);
    applyFabPos();
    syncFabVisibility();
    resetFabIdle();

    let dragging = false, moved = false, startX = 0, startY = 0, origTop = 0, origLeft = 0;
    const onDown = (x, y) => {
      dragging = true; moved = false; startX = x; startY = y;
      fabEl.classList.remove('idle');
      fabEl.classList.add('dragging');
      clearTimeout(fabIdleTimer);
      const rect = fabEl.getBoundingClientRect();
      origTop = rect.top;
      origLeft = Math.min(Math.max(4, rect.left), (WIN.innerWidth || 400) - 48);
      fabEl.style.left = origLeft + 'px'; fabEl.style.right = 'auto';
    };
    const onMove = (x, y) => {
      if (!dragging) return;
      const dx = x - startX, dy = y - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;
      fabEl.style.left = Math.min(Math.max(4, origLeft + dx), (WIN.innerWidth || 400) - 48) + 'px';
      fabEl.style.top = Math.min(Math.max(12, origTop + dy), (WIN.innerHeight || 700) - 56) + 'px';
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      fabEl.classList.remove('dragging');
      if (moved) {
        const rect = fabEl.getBoundingClientRect();
        const side = (rect.left + rect.width / 2) < (WIN.innerWidth || 400) / 2 ? 'left' : 'right';
        store.fabPos = { side, top: Math.round(rect.top) };
        saveStore(); applyFabPos();
      } else {
        applyFabPos();
        openModal();
      }
      resetFabIdle();
    };
    if (onFabMouseMove) WIN.removeEventListener('mousemove', onFabMouseMove);
    if (onFabMouseUp) WIN.removeEventListener('mouseup', onFabMouseUp);
    onFabMouseMove = e => onMove(e.clientX, e.clientY);
    onFabMouseUp = onUp;
    fabEl.addEventListener('mouseenter', () => { if (!dragging) resetFabIdle(); });
    fabEl.addEventListener('mousedown', e => { e.preventDefault(); onDown(e.clientX, e.clientY); });
    WIN.addEventListener('mousemove', onFabMouseMove);
    WIN.addEventListener('mouseup', onFabMouseUp);
    fabEl.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) onDown(t.clientX, t.clientY); }, { passive: true });
    fabEl.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); }, { passive: true });
    fabEl.addEventListener('touchend', e => { e.preventDefault(); e.stopPropagation(); onUp(); }, { passive: false });
    fabEl.addEventListener('touchcancel', () => { dragging = false; fabEl.classList.remove('dragging'); applyFabPos(false); resetFabIdle(); }, { passive: true });
  }

  function syncFabVisibility() {
    const ufo = readSharedUfoConfig();
    const showSingle = Boolean(store.showFab && !(ufo.enabled && ufo.hideSingleFabs));
    if (fabEl) fabEl.style.display = showSingle ? 'flex' : 'none';
    if (!showSingle) unregisterFabSlot();
    else applyFabPos(true);
    const extFabChk = DOC.getElementById('nnps-ext-panel-fab-chk');
    if (extFabChk) extFabChk.checked = !!store.showFab;
  }

  const SHARED_UFO_STYLE_ID = 'nnps-ufo-style';
  const SHARED_UFO_FAB_ID = 'ning-shared-ufo-fab';
  const SHARED_UFO_PANEL_ID = 'ning-shared-ufo-panel';
  const SHARED_UFO_MINI_ID = 'ning-shared-ufo-mini-menu';
  let ufoIdleTimer = null;
  let ufoLongPressTimer = null;
  let ufoMouseMoveHandler = null;
  let ufoMouseUpHandler = null;
  let ufoTouchMoveHandler = null;
  let ufoTouchEndHandler = null;
  let ufoTouchCancelHandler = null;
  let ufoDocOutsideHandler = null;
  let ufoMiniOutsideHandler = null;
  let ufoMiniResizeHandler = null;
  let ufoMountedBySelf = false;

  function ensureSharedUfoStyles() {
    if (DOC.getElementById(SHARED_UFO_STYLE_ID)) return;
    const st = DOC.createElement('style');
    st.id = SHARED_UFO_STYLE_ID;
    st.textContent = `
      #${SHARED_UFO_FAB_ID} {
        position: fixed; z-index: 999990; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: none;
        border: 1px solid rgba(255,255,255,0.28);
        background: rgba(24, 30, 48, 0.72);
        color: #fff; font-size: 21px; line-height: 1;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.34);
        backdrop-filter: blur(14px) saturate(160%); -webkit-backdrop-filter: blur(14px) saturate(160%);
        transition: transform 0.18s ease, opacity 0.25s ease, left 0.2s ease, right 0.2s ease;
      }
      #${SHARED_UFO_FAB_ID}.dragging { transition: none !important; opacity: 1 !important; transform: scale(1.06); }
      #${SHARED_UFO_FAB_ID}::after {
        content: ''; position: absolute; left: 50%; top: 50%;
        width: 36px; height: 70px; transform: translate(-50%, -50%);
        background: transparent; pointer-events: auto;
      }
      #${SHARED_UFO_FAB_ID}.strip-mode {
        border-radius: 999px;
      }
      #${SHARED_UFO_FAB_ID}.strip-mode.is-idle {
        width: 7px !important; height: 48px !important;
        padding: 0 !important; font-size: 0 !important;
        border-radius: 999px !important;
        background: rgba(160, 174, 210, 0.72) !important;
        border: 1px solid rgba(255, 255, 255, 0.45) !important;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25) !important;
      }
      #${SHARED_UFO_FAB_ID}.strip-mode.is-idle[data-side="left"] {
        left: 0 !important; right: auto !important;
        border-radius: 0 999px 999px 0 !important;
      }
      #${SHARED_UFO_FAB_ID}.strip-mode.is-idle[data-side="right"] {
        right: 0 !important; left: auto !important;
        border-radius: 999px 0 0 999px !important;
      }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] {
        position: fixed !important;
        top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 999995;
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 14px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
        box-sizing: border-box !important;
        background: rgba(8, 12, 22, 0.35);
      }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-card {
        width: min(336px, 94vw);
        max-height: none;
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        overflow-y: auto; -webkit-overflow-scrolling: touch;
        box-sizing: border-box;
        border-radius: 18px; padding: 14px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(20, 26, 42, 0.88); color: #f1f5f9;
        box-shadow: 0 14px 40px rgba(0,0,0,0.45);
        backdrop-filter: blur(22px) saturate(170%); -webkit-backdrop-filter: blur(22px) saturate(170%);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px; display: flex; flex-direction: column; gap: 10px;
      }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"].theme-light .ufo-card {
        background: rgba(250, 248, 244, 0.94); color: #1e293b; border-color: rgba(15,23,42,0.14);
      }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-hd { display:flex; align-items:center; justify-content:space-between; gap:6px; font-weight:700; font-size:13px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-sec-title { font-size:11px; opacity:0.74; font-weight:600; margin-bottom:4px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-list { display:flex; flex-direction:column; gap:6px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-app-grid { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-app-row { display:flex; align-items:center; gap:4px; min-width:0; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-btn {
        appearance:none; border:1px solid rgba(255,255,255,0.16); border-radius:11px;
        background:rgba(255,255,255,0.08); color:inherit; padding:7px 10px; font-size:12px;
        cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:5px;
      }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"].theme-light .ufo-btn { background:rgba(15,23,42,0.05); border-color:rgba(15,23,42,0.12); }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-btn.active { background:rgba(124,108,246,0.28); border-color:rgba(124,108,246,0.75); font-weight:700; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-btn.sm { padding:4px 8px; font-size:11px; border-radius:9px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-app-open { flex:1; justify-content:flex-start; text-align:left; font-weight:600; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-themes { display:flex; flex-wrap:wrap; gap:5px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] .ufo-sliders { display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:11px; }
      #${SHARED_UFO_PANEL_ID}[data-owner="nnps"] input[type="range"] { width:100%; accent-color:#8b7cf8; }
    `;
    DOC.head.appendChild(st);
  }

  function openSuitePluginById(rawId) {
    const id = normalizeSuitePluginId(rawId);
    if (id === 'nnps') { openModal(); return true; }
    if (id === 'nnwb') {
      if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.open === 'function') { WIN.__NNWB_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNWB_OPEN__ === 'function') { WIN.__NNWB_OPEN__(); return true; }
      const f = DOC.getElementById('nnwb-fab') || DOC.getElementById('ningwb-fab');
      if (f) { f.click(); return true; }
      return false;
    }
    if (id === 'nnpr') {
      if (WIN.__NNPR_BRIDGE__ && typeof WIN.__NNPR_BRIDGE__.open === 'function') { WIN.__NNPR_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNPR_OPEN__ === 'function') { WIN.__NNPR_OPEN__(); return true; }
      if (WIN.__NNPRESET_BRIDGE__ && typeof WIN.__NNPRESET_BRIDGE__.open === 'function') { WIN.__NNPRESET_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNPRESET_OPEN__ === 'function') { WIN.__NNPRESET_OPEN__(); return true; }
      const f = DOC.getElementById('nnpr-fab') || DOC.getElementById('nnpreset-fab');
      if (f) { f.click(); return true; }
      return false;
    }
    if (id === 'nnch') {
      if (WIN.__NNCH_BRIDGE__ && typeof WIN.__NNCH_BRIDGE__.open === 'function') { WIN.__NNCH_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNCH_OPEN__ === 'function') { WIN.__NNCH_OPEN__(); return true; }
      const f = DOC.getElementById('nnch-fab') || DOC.getElementById('ningchat-fab');
      if (f) { f.click(); return true; }
      return false;
    }
    if (id === 'nnus') {
      if (WIN.__NNUS_BRIDGE__ && typeof WIN.__NNUS_BRIDGE__.open === 'function') { WIN.__NNUS_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNUS_OPEN__ === 'function') { WIN.__NNUS_OPEN__(); return true; }
      const f = DOC.getElementById('nnus-fab') || DOC.getElementById('ninguser-fab');
      if (f) { f.click(); return true; }
      return false;
    }
    if (id === 'nnbx') {
      if (WIN.__NNBX_BRIDGE__ && typeof WIN.__NNBX_BRIDGE__.open === 'function') { WIN.__NNBX_BRIDGE__.open(); return true; }
      if (typeof WIN.__NNBX_OPEN__ === 'function') { WIN.__NNBX_OPEN__(); return true; }
      const f = DOC.getElementById('nnbx-fab') || DOC.getElementById('ningbox-fab');
      if (f) { f.click(); return true; }
      return false;
    }
    return false;
  }

  function closeSharedUfoMiniMenu() {
    DOC.getElementById(SHARED_UFO_MINI_ID)?.remove();
    if (ufoMiniOutsideHandler) {
      DOC.removeEventListener('pointerdown', ufoMiniOutsideHandler, true);
      ufoMiniOutsideHandler = null;
    }
    if (ufoMiniResizeHandler) {
      WIN.removeEventListener('resize', ufoMiniResizeHandler);
      ufoMiniResizeHandler = null;
    }
  }

  function renderSharedUfoMiniMenu(fab) {
    closeSharedUfoPanel();
    closeSharedUfoMiniMenu();
    ensureSharedUfoStyles();

    const sharedApp = readSharedJson(SHARED_APPEARANCE_KEY) || {};
    const curTheme = ALL_THEMES.includes(sharedApp.theme) ? sharedApp.theme : store.theme;
    const isLight = curTheme === 'light' || curTheme === 'glass-ice' || curTheme === 'glass-ios26';

    const bg = isLight ? 'rgba(248, 251, 255, 0.94)' : 'rgba(20, 22, 34, 0.92)';
    const cardBg = isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.09)';
    const border = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.18)';
    const textColor = isLight ? '#1a2433' : '#f4f6fb';
    const mutedColor = isLight ? '#4f6078' : 'rgba(235, 238, 248, 0.74)';

    const apps = [
      { id: 'nnwb', icon: '📚', label: '世界书' },
      { id: 'nnpr', icon: '🧩', label: '预设' },
      { id: 'nnps', icon: '✨', label: '人设工坊' },
      { id: 'nnch', icon: '💬', label: '聊天管家' },
      { id: 'nnus', icon: '🪪', label: '自设管家' },
      { id: 'nnbx', icon: '💭', label: '摸鱼小窗' }
    ];

    const menu = DOC.createElement('div');
    menu.id = SHARED_UFO_MINI_ID;
    menu.dataset.owner = SUITE_PLUGIN_ID;
    menu.style.cssText = [
      'position:fixed',
      'z-index:999994',
      'width:min(236px, calc(100vw - 24px))',
      'padding:10px',
      'border-radius:16px',
      `background:${bg}`,
      `color:${textColor}`,
      `border:1px solid ${border}`,
      'backdrop-filter:blur(18px) saturate(160%)',
      '-webkit-backdrop-filter:blur(18px) saturate(160%)',
      'box-shadow:0 16px 42px rgba(0,0,0,0.36)',
      'box-sizing:border-box',
      'font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif'
    ].join(';');

    menu.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
        ${apps.map(a => `
          <button type="button" data-ufomini-app="${a.id}" style="
            appearance:none;-webkit-appearance:none;
            display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
            padding:12px 6px;border-radius:12px;cursor:pointer;
            background:${cardBg};color:${textColor};border:1px solid ${border};
            font-size:12.5px;font-weight:700;line-height:1.2;
          ">
            <span style="font-size:20px;line-height:1;">${a.icon}</span>
            <span>${escHtml(a.label)}</span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid ${border};">
        <button type="button" id="ning-ufo-mini-open-full" style="
          appearance:none;-webkit-appearance:none;flex:1;padding:5px 4px;border-radius:8px;
          background:transparent;color:${textColor};border:1px solid ${border};
          font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;
        ">🛸 打开完整总控舱</button>
        <button type="button" id="ning-ufo-mini-to-menu" style="
          appearance:none;-webkit-appearance:none;flex:1;padding:5px 4px;border-radius:8px;
          background:transparent;color:${mutedColor};border:1px solid ${border};
          font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;
        ">📌 切回默认全面板</button>
      </div>
    `;

    (DOC.documentElement || DOC.body).appendChild(menu);

    const vw = WIN.innerWidth || 390;
    const vh = WIN.innerHeight || 720;
    const mRect = menu.getBoundingClientRect();
    const fabElNow = fab || DOC.getElementById(SHARED_UFO_FAB_ID);
    const fRect = fabElNow ? fabElNow.getBoundingClientRect() : { left: vw - 60, right: vw - 14, top: vh / 2, bottom: vh / 2 + 46 };
    const margin = 12;

    let top = fRect.top - mRect.height - 10;
    if (top < margin) top = fRect.bottom + 10;
    top = Math.max(margin, Math.min(vh - mRect.height - margin, top));

    let left = (fRect.left + fRect.right) / 2 > vw / 2
      ? (fRect.right - mRect.width)
      : fRect.left;
    left = Math.max(margin, Math.min(vw - mRect.width - margin, left));

    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';

    menu.querySelectorAll('[data-ufomini-app]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-ufomini-app');
        closeSharedUfoMiniMenu();
        if (!openSuitePluginById(id)) {
          const nameMap = { nnwb: '世界书', nnpr: '预设助手', nnps: '人设工坊', nnch: '聊天管家', nnus: '自设管家', nnbx: '摸鱼小窗' };
          showToast(`未检测到宁宁${nameMap[id] || '插件'}，请先在酒馆助手启用对应脚本 🛸`, 'error');
        }
      };
    });

    menu.querySelector('#ning-ufo-mini-open-full').onclick = (e) => {
      e.stopPropagation();
      closeSharedUfoMiniMenu();
      renderSharedUfoPanel(fabElNow);
    };

    menu.querySelector('#ning-ufo-mini-to-menu').onclick = (e) => {
      e.stopPropagation();
      writeSharedUfoConfig({ clickMode: 'menu' }, true);
      closeSharedUfoMiniMenu();
      renderSharedUfoPanel(fabElNow);
      if (uiState.isOpen && uiState.activeTab === 'settings') renderModal();
      showToast('已切回默认完整总控舱 🛸', 'success');
    };

    ufoMiniOutsideHandler = (ev) => {
      const mEl = DOC.getElementById(SHARED_UFO_MINI_ID);
      const fEl = DOC.getElementById(SHARED_UFO_FAB_ID);
      if (mEl && !mEl.contains(ev.target) && (!fEl || !fEl.contains(ev.target))) {
        closeSharedUfoMiniMenu();
      }
    };
    ufoMiniResizeHandler = () => closeSharedUfoMiniMenu();
    setTimeout(() => {
      if (DOC.getElementById(SHARED_UFO_MINI_ID) && ufoMiniOutsideHandler) {
        DOC.addEventListener('pointerdown', ufoMiniOutsideHandler, true);
      }
      if (DOC.getElementById(SHARED_UFO_MINI_ID) && ufoMiniResizeHandler) {
        WIN.addEventListener('resize', ufoMiniResizeHandler);
      }
    }, 60);
  }

  function closeSharedUfoPanel() {
    DOC.getElementById(SHARED_UFO_PANEL_ID)?.remove();
    if (ufoDocOutsideHandler) {
      DOC.removeEventListener('pointerdown', ufoDocOutsideHandler, true);
      ufoDocOutsideHandler = null;
    }
  }

  function renderSharedUfoPanel(fab) {
    closeSharedUfoMiniMenu();
    ensureSharedUfoStyles();
    const ufo = readSharedUfoConfig();
    const sharedApp = readSharedJson(SHARED_APPEARANCE_KEY) || {};
    const curTheme = ALL_THEMES.includes(sharedApp.theme) ? sharedApp.theme : store.theme;
    const rawOp = Number(sharedApp.glassOpacity);
    const curOpPct = Number.isFinite(rawOp)
      ? Math.round((rawOp > 1 ? rawOp : rawOp * 100))
      : Math.round((Number(store.glassOpacity) || 0.72) * 100);
    const curBlur = Number.isFinite(Number(sharedApp.glassBlur))
      ? Math.round(Number(sharedApp.glassBlur))
      : Math.round(Number(store.glassBlur) || 14);

    let panel = DOC.getElementById(SHARED_UFO_PANEL_ID);
    if (!panel) {
      panel = DOC.createElement('div');
      panel.id = SHARED_UFO_PANEL_ID;
      panel.dataset.owner = SUITE_PLUGIN_ID;
      (DOC.documentElement || DOC.body).appendChild(panel);
    } else if (panel.dataset.owner && panel.dataset.owner !== SUITE_PLUGIN_ID) {
      return;
    } else {
      panel.dataset.owner = SUITE_PLUGIN_ID;
    }
    panel.className = curTheme === 'light' ? 'theme-light' : '';
    panel.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:999995',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 14px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'background:rgba(8,12,22,0.35)'
    ].join(';') + ';';

    const entries = [
      { id: 'nnwb', icon: '📚', name: '世界书' },
      { id: 'nnpr', icon: '🧩', name: '预设' },
      { id: 'nnps', icon: '✨', name: '人设工坊' },
      { id: 'nnch', icon: '💬', name: '聊天管家' },
      { id: 'nnus', icon: '🪪', name: '自设管家' },
      { id: 'nnbx', icon: '💭', name: '摸鱼小窗' }
    ];
    const themes = [
      { id: 'light', label: '☀️ 日间' },
      { id: 'dark', label: '🌙 夜间' },
      { id: 'glass-dark', label: '🫧 夜间玻璃' },
      { id: 'glass-ice', label: '🧊 冰川玻璃' },
      { id: 'glass-ios26', label: '🍏 iOS26玻璃' }
    ];

    panel.innerHTML = `
      <div class="ufo-card">
      <div class="ufo-hd">
        <span>🛸 外星飞船总控舱</span>
        <button type="button" class="ufo-btn sm" id="ning-ufo-close">✕</button>
      </div>
      <div>
        <div class="ufo-sec-title">全家桶 6 件套快捷入口（点 📌 设为单击秒开）</div>
        <div class="ufo-app-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${entries.map(a => `
            <div class="ufo-app-row">
              <button type="button" class="ufo-btn ufo-app-open" style="padding:6px 7px;font-size:11.5px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-ufoopen="${a.id}">${a.icon} ${a.name}</button>
              <button type="button" class="ufo-btn sm ${ufo.clickMode === 'quick' && ufo.quickTarget === a.id ? 'active' : ''}" style="padding:4px 5px;flex-shrink:0;" data-ufopin="${a.id}" title="设为单击飞船直接打开">📌</button>
            </div>
          `).join('')}
        </div>
      </div>
      <div>
        <div class="ufo-sec-title">日夜间 & 毛玻璃全局同步</div>
        <div class="ufo-themes">
          ${themes.map(t => `<button type="button" class="ufo-btn sm ${curTheme === t.id ? 'active' : ''}" data-ufotheme="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="ufo-sliders" style="margin-top:7px;">
          <label>透明度 <span id="ning-ufo-op-v">${curOpPct}%</span><input type="range" id="ning-ufo-op" min="15" max="90" step="1" value="${curOpPct}" /></label>
          <label>模糊度 <span id="ning-ufo-bl-v">${curBlur}px</span><input type="range" id="ning-ufo-bl" min="4" max="36" step="1" value="${curBlur}" /></label>
        </div>
      </div>
      <div style="border-top:1px dashed rgba(255,255,255,0.16);padding-top:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;">
          <span class="ufo-sec-title" style="margin:0;">🎬 一键场景切换卡</span>
          <button type="button" class="ufo-btn sm" id="ning-ufo-scene-add">➕ 管理</button>
        </div>
        ${(() => {
          const scenes = readSharedScenes();
          if (!scenes.length) {
            return `<div style="font-size:11px;opacity:0.72;">暂无场景卡，点「➕ 管理」一键抓取当前世界书与预设状态</div>`;
          }
          return `<div class="ufo-list" style="max-height:220px;overflow-y:auto;">
            ${scenes.map(sc => {
              const hasSnap = !!(sc.wbSnap || sc.presetSnap);
              const snapTag = hasSnap
                ? `<span style="font-size:10px;opacity:0.86;margin-left:4px;padding:1px 5px;border-radius:999px;background:rgba(124,108,246,0.24);flex-shrink:0;">📸 快照</span>`
                : '';
              return `
              <div style="display:flex;flex-direction:column;gap:4px;">
                <div class="ufo-app-row">
                  <button type="button" class="ufo-btn sm ufo-app-open" data-ufoscene="${escHtml(sc.id)}" style="display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;overflow:hidden;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(sc.icon || '🎬')} ${escHtml(sc.name)}</span>${snapTag}</button>
                  <button type="button" class="ufo-btn sm" style="padding:4px 6px;flex-shrink:0;" data-ufoscene-view="${escHtml(sc.id)}" title="查看此场景卡内容">👁️</button>
                  <button type="button" class="ufo-btn sm" style="padding:4px 6px;flex-shrink:0;" data-ufoscene-overwrite="${escHtml(sc.id)}" title="用当前世界书与预设状态覆盖此场景卡">🔄</button>
                  <button type="button" class="ufo-btn sm" style="padding:4px 6px;flex-shrink:0;" data-ufoscenedel="${escHtml(sc.id)}" title="删除此场景卡">🗑️</button>
                </div>
                <div data-ufoscene-preview="${escHtml(sc.id)}" style="display:none;padding:6px 8px;border-radius:10px;background:rgba(128,128,160,0.12);border:1px dashed rgba(128,128,160,0.28);font-size:11px;">
                  ${buildSharedScenePreviewHtml(sc)}
                </div>
              </div>
            `;
            }).join('')}
          </div>`;
        })()}
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;border-top:1px dashed rgba(255,255,255,0.16);padding-top:8px;">
        <div style="display:flex;gap:6px;">
          <button type="button" class="ufo-btn sm ${ufo.fabStyle === 'strip' ? 'active' : ''}" data-ufopanel-style="strip" style="flex:1;">▍ 极细边条</button>
          <button type="button" class="ufo-btn sm ${ufo.fabStyle !== 'strip' ? 'active' : ''}" data-ufopanel-style="ufo" style="flex:1;">🛸 半透明飞船</button>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="ufo-btn sm" id="ning-ufo-switch-mini" style="flex:1;">🧩 切极简 6 格模式</button>
          <button type="button" class="ufo-btn sm" id="ning-ufo-mode-toggle" style="flex:1;">
            ${ufo.clickMode === 'quick' ? '⚡ 单击秒开(切全面板)' : '⚡ 切单击秒开'}
          </button>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="ufo-btn sm" id="ning-ufo-bundle-exp" style="flex:1;">📦 合体安全备份</button>
          <input type="file" id="ning-ufo-bundle-file" accept=".json,application/json" style="display:none;" />
          <button type="button" class="ufo-btn sm" id="ning-ufo-bundle-imp" style="flex:1;">📤 导入合体备份</button>
        </div>
      </div>
      </div>
    `;

    panel.onclick = (e) => {
      if (e.target === panel) closeSharedUfoPanel();
    };

    panel.querySelector('#ning-ufo-close').onclick = () => closeSharedUfoPanel();
    panel.querySelectorAll('[data-ufoopen]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-ufoopen');
        closeSharedUfoPanel();
        if (!openSuitePluginById(id)) {
          const nameMap = { nnwb: '世界书', nnpr: '预设助手', nnps: '人设工坊', nnch: '聊天管家', nnus: '自设管家', nnbx: '摸鱼小窗' };
          showToast(`未检测到宁宁${nameMap[id] || '插件'}，请先在酒馆助手启用对应脚本 🛸`, 'error');
        }
      };
    });
    panel.querySelectorAll('[data-ufopin]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-ufopin');
        writeSharedUfoConfig({ clickMode: 'quick', quickTarget: id }, true);
        renderSharedUfoPanel(fab);
        showToast('已设为单击飞船秒开（长按 0.45 秒可随时呼出总控舱）', 'success');
      };
    });
    panel.querySelectorAll('[data-ufotheme]').forEach(btn => {
      btn.onclick = () => {
        const t = btn.getAttribute('data-ufotheme');
        if (!ALL_THEMES.includes(t)) return;
        store.theme = t;
        saveStore();
        applyThemeVars();
        pushAppearanceToShared(true);
        if (uiState.isOpen) renderModal();
        renderSharedUfoPanel(fab);
      };
    });
    const opIn = panel.querySelector('#ning-ufo-op');
    if (opIn) opIn.oninput = () => {
      const pct = Math.max(15, Math.min(90, Number(opIn.value) || 72));
      const v = panel.querySelector('#ning-ufo-op-v');
      if (v) v.textContent = pct + '%';
      store.glassOpacity = +(pct / 100).toFixed(2);
      saveStore();
      applyThemeVars();
      pushAppearanceToShared(true);
    };
    const blIn = panel.querySelector('#ning-ufo-bl');
    if (blIn) blIn.oninput = () => {
      const px = Math.max(4, Math.min(36, Number(blIn.value) || 14));
      const v = panel.querySelector('#ning-ufo-bl-v');
      if (v) v.textContent = px + 'px';
      store.glassBlur = px;
      saveStore();
      applyThemeVars();
      pushAppearanceToShared(true);
    };
    panel.querySelectorAll('[data-ufopanel-style]').forEach(btn => {
      btn.onclick = () => {
        const st = btn.getAttribute('data-ufopanel-style') === 'strip' ? 'strip' : 'ufo';
        writeSharedUfoConfig({ fabStyle: st }, true);
        syncSharedUfoWidget();
        renderSharedUfoPanel(fab);
        if (uiState.isOpen) renderModal();
        showToast(st === 'strip' ? '已切换为 7px 极细边条模式 ▍（闲置 2.5s 自动贴边）' : '已切换为半透明飞船模式 🛸', 'success');
      };
    });
    const switchMiniBtn = panel.querySelector('#ning-ufo-switch-mini');
    if (switchMiniBtn) switchMiniBtn.onclick = () => {
      writeSharedUfoConfig({ clickMode: 'mini' }, true);
      closeSharedUfoPanel();
      renderSharedUfoMiniMenu(fab || DOC.getElementById(SHARED_UFO_FAB_ID));
      if (uiState.isOpen) renderModal();
      showToast('已切换为极简 6 格快开模式 🧩（长按飞船 0.45s 开完整舱）', 'success');
    };
    const modeBtn = panel.querySelector('#ning-ufo-mode-toggle');
    if (modeBtn) modeBtn.onclick = () => {
      const cur = readSharedUfoConfig();
      writeSharedUfoConfig({ clickMode: cur.clickMode === 'quick' ? 'menu' : 'quick' }, true);
      renderSharedUfoPanel(fab);
      if (uiState.isOpen) renderModal();
    };
    const addSceneBtn = panel.querySelector('#ning-ufo-scene-add');
    if (addSceneBtn) addSceneBtn.onclick = () => {
      const wbOpts = (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.getSceneOptions === 'function')
        ? (WIN.__NNWB_BRIDGE__.getSceneOptions() || {}) : {};
      const prBridge = WIN.__NNPR_BRIDGE__ || WIN.__NNPRESET_BRIDGE__;
      const prOpts = (prBridge && typeof prBridge.getSceneOptions === 'function')
        ? (prBridge.getSceneOptions() || {}) : {};
      const wbScenes = Array.isArray(wbOpts.scenes) ? wbOpts.scenes : (Array.isArray(wbOpts.wbScenes) ? wbOpts.wbScenes : []);
      const presets = Array.isArray(prOpts.presets) ? prOpts.presets : [];
      const subPresets = Array.isArray(prOpts.subPresets) ? prOpts.subPresets : [];
      const rotPools = Array.isArray(prOpts.rotationPools) ? prOpts.rotationPools : [];

      const oldDlg = DOC.getElementById('ning-ufo-scene-dlg');
      if (oldDlg) oldDlg.remove();
      const dlgMask = DOC.createElement('div');
      dlgMask.id = 'ning-ufo-scene-dlg';
      dlgMask.style.cssText = [
        'position:fixed',
        'top:0',
        'left:0',
        'right:0',
        'bottom:0',
        'width:100vw',
        'height:var(--tt-base-viewport-height, 100dvh)',
        'max-height:100vh',
        'z-index:999997',
        'background:rgba(0,0,0,0.52)',
        'display:flex',
        'align-items:flex-start',
        'justify-content:center',
        'overflow-y:auto',
        '-webkit-overflow-scrolling:touch',
        'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 14px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
        'box-sizing:border-box'
      ].join(';') + ';';
      dlgMask.innerHTML = `
        <div style="width:min(348px,94vw);max-height:none;margin:auto 0;flex-shrink:0;box-sizing:border-box;overflow-y:auto;border-radius:16px;padding:14px;background:${curTheme === 'light' ? '#fff' : '#1b1d2b'};color:${curTheme === 'light' ? '#1f2430' : '#f4f6fb'};border:1px solid rgba(128,128,160,0.28);display:flex;flex-direction:column;gap:9px;font-size:12.5px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;">
            <span>🎬 场景切换卡管理</span>
            <button type="button" id="ufo-sc-x" style="border:none;background:transparent;color:inherit;font-size:15px;cursor:pointer;">✕</button>
          </div>
          <div style="display:flex;gap:6px;">
            <input id="ning-ufo-sc-icon" value="🎬" style="width:48px;padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;text-align:center;" />
            <input id="ning-ufo-sc-name" placeholder="起个名，如：现代甜饼（留空自动带时间）" style="flex:1;padding:6px 8px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;" />
          </div>
          <div style="padding:10px;border-radius:12px;background:${curTheme === 'light' ? 'rgba(124,108,246,0.09)' : 'rgba(124,108,246,0.16)'};border:1px solid rgba(124,108,246,0.36);display:flex;flex-direction:column;gap:6px;">
            <button type="button" data-ufo="capture-scene" style="width:100%;padding:9px 12px;border-radius:10px;border:none;background:linear-gradient(135deg,#7c6cf6,#5f8cff);color:#fff;font-weight:700;font-size:13px;cursor:pointer;">📸 一键抓取当前状态</button>
            <div style="font-size:11px;line-height:1.45;opacity:0.78;">直接打包此刻开着的世界书 + 当前预设开关（不绑聊天，换卡/新开也能一键切）</div>
          </div>
          <details style="border-top:1px dashed rgba(128,128,160,0.28);padding-top:8px;">
            <summary style="cursor:pointer;font-size:11.5px;opacity:0.85;user-select:none;">⚙️ 手动选择世界书情景 / 预设 / 主题（兼容旧模式）</summary>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
              <label style="display:flex;flex-direction:column;gap:3px;">
                <span style="font-size:11px;opacity:0.8;">📖 世界书情景（来自世界书管理）</span>
                <select id="ning-ufo-sc-wb" style="padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;">
                  <option value="">— 不切换世界书情景 —</option>
                  ${wbScenes.map(x => `<option value="${escHtml(x.id || x.value || x)}">${escHtml(x.name || x.label || x)}</option>`).join('')}
                </select>
              </label>
              <label style="display:flex;flex-direction:column;gap:3px;">
                <span style="font-size:11px;opacity:0.8;">🧵 主预设（来自预设助手）</span>
                <select id="ning-ufo-sc-preset" style="padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;">
                  <option value="">— 不切换主预设 —</option>
                  ${presets.map(x => `<option value="${escHtml(typeof x === 'string' ? x : (x.name || x.id || ''))}">${escHtml(typeof x === 'string' ? x : (x.name || x.label || ''))}</option>`).join('')}
                </select>
              </label>
              ${subPresets.length ? `
                <label style="display:flex;flex-direction:column;gap:3px;">
                  <span style="font-size:11px;opacity:0.8;">🧩 预设子方案</span>
                  <select id="ning-ufo-sc-sub" style="padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;">
                    <option value="">— 不切换子方案 —</option>
                    ${subPresets.map(x => `<option value="${escHtml(x.id || x.value || x)}">${escHtml(x.name || x.label || x)}</option>`).join('')}
                  </select>
                </label>
              ` : ''}
              ${rotPools.length ? `
                <label style="display:flex;flex-direction:column;gap:3px;">
                  <span style="font-size:11px;opacity:0.8;">🎭 小剧场轮换池</span>
                  <select id="ning-ufo-sc-rot" style="padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;">
                    <option value="">— 不切换轮换池 —</option>
                    ${rotPools.map(x => `<option value="${escHtml(x.id || x.value || x)}">${escHtml(x.name || x.label || x)}</option>`).join('')}
                  </select>
                </label>
              ` : ''}
              <label style="display:flex;flex-direction:column;gap:3px;">
                <span style="font-size:11px;opacity:0.8;">🎨 联动主题（可选）</span>
                <select id="ning-ufo-sc-theme" style="padding:6px;border-radius:8px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;">
                  <option value="">— 不切换主题 —</option>
                  ${themes.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}
                </select>
              </label>
              <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px;">
                <button type="button" id="ufo-sc-cancel" style="padding:6px 12px;border-radius:9px;border:1px solid rgba(128,128,160,0.3);background:transparent;color:inherit;cursor:pointer;">取消</button>
                <button type="button" id="ufo-sc-save" style="padding:6px 14px;border-radius:9px;border:none;background:#7c6cf6;color:#fff;font-weight:700;cursor:pointer;">💾 保存新场景卡</button>
              </div>
            </div>
          </details>
        </div>
      `;
      const closeDlg = () => dlgMask.remove();
      dlgMask.querySelector('#ufo-sc-x').onclick = closeDlg;
      dlgMask.querySelector('#ufo-sc-cancel').onclick = closeDlg;
      dlgMask.onclick = (e) => { if (e.target === dlgMask) closeDlg(); };
      const capBtn = dlgMask.querySelector('[data-ufo="capture-scene"]');
      if (capBtn) {
        capBtn.onclick = async () => {
          if (capBtn.disabled) return;
          capBtn.disabled = true;
          const prevText = capBtn.textContent;
          capBtn.textContent = '⏳ 正在抓取当前状态...';
          try {
            await captureCurrentSceneCard(dlgMask, fab, closeDlg);
          } finally {
            if (capBtn.isConnected) {
              capBtn.disabled = false;
              capBtn.textContent = prevText;
            }
          }
        };
      }
      dlgMask.querySelector('#ufo-sc-save').onclick = () => {
        const name = (dlgMask.querySelector('#ning-ufo-sc-name').value || '').trim();
        if (!name) return showToast('请输入场景卡名称', 'error');
        const list = readSharedScenes();
        list.unshift({
          id: 'sc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
          icon: (dlgMask.querySelector('#ning-ufo-sc-icon').value || '🎬').trim().slice(0, 4) || '🎬',
          name: name.slice(0, 24),
          wbSceneId: dlgMask.querySelector('#ning-ufo-sc-wb')?.value || '',
          presetName: dlgMask.querySelector('#ning-ufo-sc-preset')?.value || '',
          subPresetId: dlgMask.querySelector('#ning-ufo-sc-sub')?.value || '',
          rotationPoolId: dlgMask.querySelector('#ning-ufo-sc-rot')?.value || '',
          theme: dlgMask.querySelector('#ning-ufo-sc-theme')?.value || '',
          wbSnap: null,
          presetSnap: null,
          updatedAt: Date.now()
        });
        if (!writeSharedScenes(list.slice(0, 24), true)) return;
        closeDlg();
        renderSharedUfoPanel(fab);
        showToast(`已新建场景卡「${name}」`, 'success');
      };
      (DOC.documentElement || DOC.body).appendChild(dlgMask);
      upgradeAllSelects(dlgMask);
    };
    panel.querySelectorAll('[data-ufoscene]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.getAttribute('data-ufoscene');
        const sc = readSharedScenes().find(x => x.id === sid);
        if (sc) { closeSharedUfoPanel(); applySharedSceneCard(sc); }
      };
    });
    panel.querySelectorAll('[data-ufoscene-view]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.getAttribute('data-ufoscene-view');
        const box = Array.from(panel.querySelectorAll('[data-ufoscene-preview]'))
          .find(el => el.getAttribute('data-ufoscene-preview') === sid);
        if (!box) return;
        const isOpen = box.style.display !== 'none';
        box.style.display = isOpen ? 'none' : 'block';
        btn.classList.toggle('active', !isOpen);
      };
    });
    panel.querySelectorAll('[data-ufoscene-overwrite]').forEach(btn => {
      btn.onclick = async () => {
        if (btn.disabled) return;
        const sid = btn.getAttribute('data-ufoscene-overwrite');
        btn.disabled = true;
        const prev = btn.textContent;
        btn.textContent = '⏳';
        try {
          await overwriteSharedSceneCard(sid, fab);
        } finally {
          if (btn.isConnected) {
            btn.disabled = false;
            btn.textContent = prev;
          }
        }
      };
    });
    panel.querySelectorAll('[data-ufoscenedel]').forEach(btn => {
      btn.onclick = () => {
        const sid = btn.getAttribute('data-ufoscenedel');
        const next = readSharedScenes().filter(x => x.id !== sid);
        writeSharedScenes(next, true);
        renderSharedUfoPanel(fab);
      };
    });
    const ufoExp = panel.querySelector('#ning-ufo-bundle-exp');
    if (ufoExp) ufoExp.onclick = () => exportSuiteBundleV2File();
    const ufoImp = panel.querySelector('#ning-ufo-bundle-imp');
    const ufoImpFile = panel.querySelector('#ning-ufo-bundle-file');
    if (ufoImp && ufoImpFile) {
      ufoImp.onclick = () => ufoImpFile.click();
      ufoImpFile.onchange = async () => {
        const f = ufoImpFile.files && ufoImpFile.files[0];
        if (!f) return;
        try { applySuiteBundleV2(JSON.parse(await f.text())); }
        catch (err) { showToast('合体备份导入失败：' + (err.message || err), 'error'); }
        ufoImpFile.value = '';
      };
    }

    if (!ufoDocOutsideHandler) {
      ufoDocOutsideHandler = (ev) => {
        const pEl = DOC.getElementById(SHARED_UFO_PANEL_ID);
        const fEl = DOC.getElementById(SHARED_UFO_FAB_ID);
        const dEl = DOC.getElementById('ning-ufo-scene-dlg');
        const sEl = DOC.getElementById(CUSTOM_SELECT_SHEET_ID);
        if (pEl && !pEl.contains(ev.target) && (!fEl || !fEl.contains(ev.target)) && (!dEl || !dEl.contains(ev.target)) && (!sEl || !sEl.contains(ev.target))) {
          closeSharedUfoPanel();
        }
      };
      setTimeout(() => {
        if (DOC.getElementById(SHARED_UFO_PANEL_ID) && ufoDocOutsideHandler) {
          DOC.addEventListener('pointerdown', ufoDocOutsideHandler, true);
        }
      }, 60);
    }
  }

  function applySharedUfoFabStyle(fab, idle = false) {
    if (!fab) return;
    const ufo = readSharedUfoConfig();
    const isStrip = ufo.fabStyle === 'strip';
    fab.dataset.side = ufo.side;
    fab.classList.toggle('strip-mode', isStrip);
    fab.classList.toggle('is-idle', !!idle);
    const sz = ufo.size;
    if (isStrip && idle) {
      fab.style.width = '7px';
      fab.style.height = '48px';
      fab.style.fontSize = '0px';
      fab.style.top = ufo.top + 'px';
      fab.style.opacity = String(Math.max(0.35, ufo.idleOpacity / 100));
      if (ufo.side === 'left') { fab.style.left = '0px'; fab.style.right = 'auto'; }
      else { fab.style.right = '0px'; fab.style.left = 'auto'; }
      return;
    }
    const tuckPx = idle ? Math.round((sz * ufo.tuckDepth) / 100) : 0;
    fab.style.width = sz + 'px';
    fab.style.height = sz + 'px';
    fab.style.fontSize = Math.round(sz * 0.48) + 'px';
    fab.style.top = ufo.top + 'px';
    fab.style.opacity = idle ? String(ufo.idleOpacity / 100) : '1';
    if (ufo.side === 'left') {
      fab.style.left = (6 - tuckPx) + 'px';
      fab.style.right = 'auto';
    } else {
      fab.style.right = (6 - tuckPx) + 'px';
      fab.style.left = 'auto';
    }
  }

  function teardownOwnUfoListeners() {
    closeSharedUfoMiniMenu();
    DOC.getElementById('ning-ufo-scene-dlg')?.remove();
    clearTimeout(ufoIdleTimer); ufoIdleTimer = null;
    clearTimeout(ufoLongPressTimer); ufoLongPressTimer = null;
    if (ufoMouseMoveHandler) { WIN.removeEventListener('mousemove', ufoMouseMoveHandler); ufoMouseMoveHandler = null; }
    if (ufoMouseUpHandler) { WIN.removeEventListener('mouseup', ufoMouseUpHandler); ufoMouseUpHandler = null; }
    if (ufoTouchMoveHandler) { WIN.removeEventListener('touchmove', ufoTouchMoveHandler, { passive: false }); ufoTouchMoveHandler = null; }
    if (ufoTouchEndHandler) { WIN.removeEventListener('touchend', ufoTouchEndHandler, { passive: false }); ufoTouchEndHandler = null; }
    if (ufoTouchCancelHandler) { WIN.removeEventListener('touchcancel', ufoTouchCancelHandler); ufoTouchCancelHandler = null; }
  }

  function syncSharedUfoWidget() {
    const ufo = readSharedUfoConfig();
    const existing = DOC.getElementById(SHARED_UFO_FAB_ID);
    if (!ufo.enabled) {
      teardownOwnUfoListeners();
      if (ufoMountedBySelf) {
        closeSharedUfoMiniMenu();
        closeSharedUfoPanel();
        if (existing && (!existing.dataset.owner || existing.dataset.owner === SUITE_PLUGIN_ID)) existing.remove();
        ufoMountedBySelf = false;
      } else if (existing && !existing.dataset.owner) {
        closeSharedUfoMiniMenu();
        closeSharedUfoPanel();
        existing.remove();
      }
      return;
    }
    ensureSharedUfoStyles();
    if (existing) {
      const ownedBySelf = existing.dataset.owner === SUITE_PLUGIN_ID || ufoMountedBySelf;
      if (!ownedBySelf) {
        // 其他插件挂载的飞船：绝不劫持或覆盖其面板（避免打断拖动滑块）
        return;
      }
      applySharedUfoFabStyle(existing, false);
      const openPanel = DOC.getElementById(SHARED_UFO_PANEL_ID);
      if (openPanel && openPanel.dataset.owner === SUITE_PLUGIN_ID) renderSharedUfoPanel(existing);
      return;
    }

    const fab = DOC.createElement('div');
    fab.id = SHARED_UFO_FAB_ID;
    fab.dataset.owner = SUITE_PLUGIN_ID;
    fab.setAttribute('role', 'button');
    fab.setAttribute('aria-label', '宁宁外星飞船总控舱');
    fab.textContent = '🛸';
    (DOC.documentElement || DOC.body).appendChild(fab);
    ufoMountedBySelf = true;

    const resetUfoIdle = () => {
      clearTimeout(ufoIdleTimer);
      applySharedUfoFabStyle(fab, false);
      ufoIdleTimer = setTimeout(() => {
        if (!DOC.getElementById(SHARED_UFO_PANEL_ID) && !DOC.getElementById(SHARED_UFO_MINI_ID)) {
          applySharedUfoFabStyle(fab, true);
        }
      }, 2500);
    };
    resetUfoIdle();

    let dragging = false;
    let moved = false;
    let longPressed = false;
    let startX = 0, startY = 0, origTop = 220;
    let suppressClickUntil = 0;

    const onStart = (x, y) => {
      const cfg = readSharedUfoConfig();
      dragging = true; moved = false; longPressed = false;
      startX = x; startY = y; origTop = cfg.top;
      clearTimeout(ufoIdleTimer);
      clearTimeout(ufoLongPressTimer);
      applySharedUfoFabStyle(fab, false);
      ufoLongPressTimer = setTimeout(() => {
        if (dragging && !moved) {
          longPressed = true;
          dragging = false;
          fab.classList.remove('dragging');
          suppressClickUntil = Date.now() + 600;
          renderSharedUfoPanel(fab);
        }
      }, 450);
    };

    const onMove = (x, y) => {
      if (!dragging) return;
      const dx = x - startX;
      const dy = y - startY;
      const dragThreshold = readSharedUfoConfig().fabStyle === 'strip' ? 14 : 8;
      if (!moved && Math.hypot(dx, dy) > dragThreshold) {
        moved = true;
        clearTimeout(ufoLongPressTimer);
        fab.classList.add('dragging');
      }
      if (moved) {
        const vh = WIN.innerHeight || 720;
        const vw = WIN.innerWidth || 390;
        const sz = readSharedUfoConfig().size;
        const nt = Math.max(40, Math.min(vh - sz - 24, origTop + dy));
        fab.style.top = nt + 'px';
        fab.style.left = Math.max(4, Math.min(vw - sz - 4, x - sz / 2)) + 'px';
        fab.style.right = 'auto';
      }
    };

    const onEnd = (x, fromTouch = false) => {
      clearTimeout(ufoLongPressTimer);
      if (!dragging) return;
      dragging = false;
      fab.classList.remove('dragging');
      if (fromTouch) suppressClickUntil = Date.now() + 450;
      if (moved) {
        const vw = WIN.innerWidth || 390;
        const curTop = parseInt(fab.style.top, 10) || origTop;
        const side = x < vw / 2 ? 'left' : 'right';
        writeSharedUfoConfig({ side, top: curTop }, true);
        applySharedUfoFabStyle(fab, false);
        resetUfoIdle();
        return;
      }
      if (longPressed) return;
      const cfg = readSharedUfoConfig();
      if (cfg.clickMode === 'mini') {
        closeSharedUfoPanel();
        if (DOC.getElementById(SHARED_UFO_MINI_ID)) closeSharedUfoMiniMenu();
        else renderSharedUfoMiniMenu(fab);
      } else if (cfg.clickMode === 'quick') {
        closeSharedUfoMiniMenu();
        closeSharedUfoPanel();
        if (!openSuitePluginById(cfg.quickTarget)) {
          renderSharedUfoPanel(fab);
        }
      } else {
        closeSharedUfoMiniMenu();
        if (DOC.getElementById(SHARED_UFO_PANEL_ID)) closeSharedUfoPanel();
        else renderSharedUfoPanel(fab);
      }
      resetUfoIdle();
    };

    const detachWinTouch = () => {
      if (ufoTouchMoveHandler) { WIN.removeEventListener('touchmove', ufoTouchMoveHandler, { passive: false }); ufoTouchMoveHandler = null; }
      if (ufoTouchEndHandler) { WIN.removeEventListener('touchend', ufoTouchEndHandler, { passive: false }); ufoTouchEndHandler = null; }
      if (ufoTouchCancelHandler) { WIN.removeEventListener('touchcancel', ufoTouchCancelHandler); ufoTouchCancelHandler = null; }
    };
    fab.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      detachWinTouch();
      onStart(e.touches[0].clientX, e.touches[0].clientY);
      ufoTouchMoveHandler = (ev) => {
        if (!ev.touches || !ev.touches[0]) return;
        if (dragging && ev.cancelable) ev.preventDefault();
        onMove(ev.touches[0].clientX, ev.touches[0].clientY);
      };
      ufoTouchEndHandler = (ev) => {
        detachWinTouch();
        if (ev.cancelable) ev.preventDefault();
        if (longPressed) {
          suppressClickUntil = Date.now() + 600;
          longPressed = false;
          return;
        }
        const t = (ev.changedTouches && ev.changedTouches[0]) || null;
        onEnd(t ? t.clientX : startX, true);
      };
      ufoTouchCancelHandler = () => {
        detachWinTouch();
        clearTimeout(ufoLongPressTimer);
        dragging = false; moved = false;
        fab.classList.remove('dragging');
        applySharedUfoFabStyle(fab, false);
        resetUfoIdle();
      };
      WIN.addEventListener('touchmove', ufoTouchMoveHandler, { passive: false });
      WIN.addEventListener('touchend', ufoTouchEndHandler, { passive: false });
      WIN.addEventListener('touchcancel', ufoTouchCancelHandler, { passive: true });
    }, { passive: true });

    fab.addEventListener('mousedown', (e) => {
      if (Date.now() < suppressClickUntil || e.button !== 0) return;
      onStart(e.clientX, e.clientY);
    });
    ufoMouseMoveHandler = (e) => onMove(e.clientX, e.clientY);
    ufoMouseUpHandler = (e) => { if (dragging) onEnd(e.clientX, false); };
    WIN.addEventListener('mousemove', ufoMouseMoveHandler);
    WIN.addEventListener('mouseup', ufoMouseUpHandler);
  }

  const EXT_ITEM_ID = 'nnps-ext-menu-item';
  const EXT_PANEL_ID = 'nnps-ext-settings-panel';
  function syncExtMenuEntry() {
    // 1) 聊天栏魔法棒扩展菜单 (#extensionsMenu)
    const existing = DOC.getElementById(EXT_ITEM_ID);
    if (!store.showExtMenu) {
      if (existing) existing.remove();
    } else if (!existing) {
      const menu = DOC.getElementById('extensionsMenu');
      if (menu) {
        const item = DOC.createElement('div');
        item.id = EXT_ITEM_ID;
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.innerHTML = `<div class="fa-solid fa-wand-magic-sparkles extensionsMenuExtensionButton"></div><span>宁宁人设工坊</span>`;
        item.onclick = () => { menu.style.display = 'none'; openModal(); };
        menu.appendChild(item);
      }
    }

    // 2) 酒馆顶部「扩展 / Extensions」设置页抽屉 (#extensions_settings2 / #extensions_settings)
    if (!DOC.getElementById(EXT_PANEL_ID)) {
      const host = DOC.getElementById('extensions_settings2') || DOC.getElementById('extensions_settings');
      if (host) {
        const wrap = DOC.createElement('div');
        wrap.id = EXT_PANEL_ID;
        wrap.className = 'inline-drawer';
        wrap.innerHTML = `
          <div class="inline-drawer-toggle inline-drawer-header">
            <b>✨ 宁宁人设工坊 v${VERSION}</b>
            <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
          </div>
          <div class="inline-drawer-content" style="padding:8px 4px;">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="menu_button" id="nnps-ext-panel-open" style="width:100%;justify-content:center;gap:6px;">
                <i class="fa-solid fa-wand-magic-sparkles"></i><span>打开 宁宁人设工坊</span>
              </button>
              <label class="checkbox_label" style="cursor:pointer;">
                <input type="checkbox" id="nnps-ext-panel-fab-chk" ${store.showFab ? 'checked' : ''} />
                <span>显示悬浮球（空闲自动吸附贴边）</span>
              </label>
            </div>
          </div>
        `;
        const openBtn = wrap.querySelector('#nnps-ext-panel-open');
        if (openBtn) openBtn.onclick = () => openModal();
        const fabChk = wrap.querySelector('#nnps-ext-panel-fab-chk');
        if (fabChk) fabChk.onchange = () => {
          store.showFab = fabChk.checked;
          saveStore();
          syncFabVisibility();
        };
        host.prepend(wrap);
      }
    }
  }

  injectStyles();
  if (store.fontPreset === 'local') loadLocalFontFromDb();
  applyCustomFontAndCss();
  ensureOverlay();
  mountFab();
  syncSharedUfoWidget();
  syncFabVisibility();
  syncExtMenuEntry();
  const extTimer = setInterval(syncExtMenuEntry, 3500);

  const onReceiveExternalRefEvent = (ev) => {
    if (ev && ev.detail) receiveExternalRef(ev.detail);
  };
  WIN.addEventListener('nnps:receive-ref', onReceiveExternalRefEvent);

  const handleSharedFontSync = async (detail) => {
    if (detail && detail.source === 'nnps') return;
    await refreshSharedFontList();
    if (store.syncSharedFont === true && detail && detail.syncActive === true) {
      const nextId = detail.id ? String(detail.id) : '';
      if (!nextId) {
        store.fontPreset = 'default';
        store.localFontId = '';
        store.localFontName = '';
        store.localFontSize = 0;
        saveStore();
        applyCustomFontAndCss();
      } else if (uiState.sharedFonts.some(x => x.id === nextId)) {
        store.fontPreset = 'local';
        store.localFontId = nextId;
        saveStore();
        await loadSharedFontById(nextId);
      }
    }
    if (uiState.isOpen && uiState.activeTab === 'settings') renderModal();
  };
  const onSharedFontCustomEvent = (ev) => { handleSharedFontSync(ev && ev.detail ? ev.detail : {}); };
  const onSharedFontStorageEvent = (ev) => {
    if (ev && ev.key === SHARED_FONT_ACTIVE_KEY) {
      let id = '';
      if (ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          id = parsed && parsed.id ? String(parsed.id) : '';
        } catch (_) {}
      }
      handleSharedFontSync({ syncActive: true, id });
    }
  };
  const handleSharedSuiteSync = (detail) => {
    if (detail && detail.source === SUITE_PLUGIN_ID) return;
    const sec = detail && detail.section ? detail.section : 'all';
    let needRender = false;
    if (sec === 'all') {
      store = loadStore();
      bubbleSessionsState = loadBubbleSessionsState();
      syncCurrentBubbleSessionToUi();
      applyThemeVars();
      applyCustomFontAndCss();
      syncFabVisibility();
      syncSharedUfoWidget();
      needRender = true;
    }
    if ((sec === 'all' || sec === 'apis') && store.syncSharedApis) {
      if (pullApisFromShared(false)) needRender = true;
    }
    if ((sec === 'all' || sec === 'appearance') && store.syncSharedAppearance) {
      if (pullAppearanceFromShared(false)) {
        applyThemeVars();
        applyCustomFontAndCss();
        needRender = true;
      }
    }
    if ((sec === 'all' || sec === 'banned') && store.syncSharedBanned) {
      if (pullBannedFromShared(false)) needRender = true;
    }
    if (sec === 'appearance') syncSharedUfoWidget();
    if (sec === 'ufo' || sec === 'scenes' || sec === 'ufo-owner-released') {
      syncFabVisibility();
      syncSharedUfoWidget();
      needRender = true;
    }
    if (sec === 'fab') applyFabPos(false);
    if (needRender && uiState.isOpen) renderModal();
  };
  const onSharedSuiteCustomEvent = (ev) => handleSharedSuiteSync(ev && ev.detail ? ev.detail : {});
  const onSharedSuiteStorageEvent = (ev) => {
    if (!ev) return;
    if (ev.key === SHARED_APIS_KEY) handleSharedSuiteSync({ section: 'apis' });
    else if (ev.key === SHARED_APPEARANCE_KEY) handleSharedSuiteSync({ section: 'appearance' });
    else if (ev.key === SHARED_BANNED_KEY) handleSharedSuiteSync({ section: 'banned' });
    else if (ev.key === SHARED_UFO_KEY) handleSharedSuiteSync({ section: 'ufo' });
    else if (ev.key === SHARED_SCENES_KEY) handleSharedSuiteSync({ section: 'scenes' });
    else if (ev.key === SHARED_FAB_SLOTS_KEY) applyFabPos(false);
  };

  WIN.addEventListener(SHARED_FONT_SYNC_EVENT, onSharedFontCustomEvent);
  WIN.addEventListener(SHARED_SUITE_EVENT, onSharedSuiteCustomEvent);
  WIN.addEventListener('storage', onSharedFontStorageEvent);
  WIN.addEventListener('storage', onSharedSuiteStorageEvent);
  WIN.__NNPS_OPEN__ = () => openModal();
  WIN.__NNPS_BRIDGE__ = {
    version: VERSION,
    open: (payload = null) => {
      openModal();
      if (payload) receiveExternalRef(payload);
    }
  };

  WIN.__NNPS_CLEANUP__ = () => {
    clearInterval(extTimer);
    clearTimeout(fabIdleTimer);
    clearTimeout(modalGuardTimer);
    if (onFabMouseMove) WIN.removeEventListener('mousemove', onFabMouseMove);
    if (onFabMouseUp) WIN.removeEventListener('mouseup', onFabMouseUp);
    DOC.querySelectorAll('.nnps-subdialog-mask').forEach(el => el.remove());
    WIN.removeEventListener('nnps:receive-ref', onReceiveExternalRefEvent);
    WIN.removeEventListener(SHARED_FONT_SYNC_EVENT, onSharedFontCustomEvent);
    WIN.removeEventListener(SHARED_SUITE_EVENT, onSharedSuiteCustomEvent);
    WIN.removeEventListener('storage', onSharedFontStorageEvent);
    WIN.removeEventListener('storage', onSharedSuiteStorageEvent);
    unregisterFabSlot();
    stopCurrentGeneration();
    if (uiState.localFontObjectUrl) {
      try { (WIN.URL || URL).revokeObjectURL(uiState.localFontObjectUrl); } catch (_) {}
      uiState.localFontObjectUrl = '';
    }
    DOC.getElementById(STYLE_ID)?.remove();
    DOC.getElementById(CUSTOM_FONT_STYLE_ID)?.remove();
    DOC.getElementById(CUSTOM_FONT_LINK_ID)?.remove();
    DOC.getElementById(CUSTOM_CSS_STYLE_ID)?.remove();
    closeCustomSelectSheet();
    clearTimeout(uiState.selectObserverTimer);
    if (uiState.selectObserver) {
      try { uiState.selectObserver.disconnect(); } catch (_) {}
      uiState.selectObserver = null;
      uiState.selectObserverRoot = null;
    }
    DOC.getElementById('nnps-overlay')?.remove();
    teardownOwnUfoListeners();
    DOC.getElementById(SHARED_UFO_STYLE_ID)?.remove();
    if (ufoMountedBySelf) {
      closeSharedUfoMiniMenu();
      closeSharedUfoPanel();
      DOC.getElementById(SHARED_UFO_FAB_ID)?.remove();
      ufoMountedBySelf = false;
      const otherSuiteAlive = typeof WIN.__NNWB_OPEN__ === 'function'
        || typeof WIN.__NNPR_OPEN__ === 'function'
        || typeof WIN.__NNPRESET_OPEN__ === 'function'
        || typeof WIN.__NNCH_OPEN__ === 'function'
        || Boolean(WIN.__NNCH_BRIDGE__ && typeof WIN.__NNCH_BRIDGE__.open === 'function')
        || typeof WIN.__NNUS_OPEN__ === 'function'
        || Boolean(WIN.__NNUS_BRIDGE__ && typeof WIN.__NNUS_BRIDGE__.open === 'function')
        || typeof WIN.__NNBX_OPEN__ === 'function'
        || Boolean(WIN.__NNBX_BRIDGE__ && typeof WIN.__NNBX_BRIDGE__.open === 'function');
      if (otherSuiteAlive) {
        broadcastSuiteSync('ufo-owner-released');
      }
    }
    DOC.getElementById('nnps-fab')?.remove();
    DOC.getElementById(EXT_ITEM_ID)?.remove();
    DOC.getElementById(EXT_PANEL_ID)?.remove();
    DOC.getElementById('nnps-toast-wrap')?.remove();
  };

  console.log(`[宁宁人设工坊] v${VERSION} 已加载`);
})();