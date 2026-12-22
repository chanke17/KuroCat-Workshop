/* =========================================================================
 * KuroCat Workshop — Top Stop Asian Hate Airplane Banner & Memorial Modal
 * Matches the official KuroCat homepage style and supports zh / en switching.
 * ========================================================================= */
(function () {
  const DISMISS_KEY = 'kuro-sky-dismissed';

  const CONTENT = {
    zh: {
      skyAria:
        '顶部公告：Stop Asian Hate · 梁杰财（Jackie Liang）案持续审理中（下次开庭 2027-01-11 / 02-08）· 关注《梁杰财法案》S9938A / A11222',
      skyText:
        'Stop Asian Hate · 梁杰财（Jackie Liang）案持续审理中（下次开庭 2027-01-11 / 02-08）· 关注《梁杰财法案》S9938A / A11222',
      skyCta: '了解详情',
      skyCloseAria: '本次会话收起顶部公告',
      kicker: 'STOP ASIAN HATE · #JusticeForJacky',
      title: 'Stop Asian Hate · 记住梁杰财（Jackie Liang）',
      closeAria: '关闭梁杰财事迹与行动指南窗口',
      statusCard: {
        aria: '案件最新进展（截至 2026-12-22）',
        badge: '最新进展 · 截至 2026-12-22',
        lead: '案件尚未结束，已转入下一阶段庭审排期与纽约州立法推进期。',
        items: [
          '<strong>葬礼与慰问：</strong>梁杰财先生葬礼已于 2026 年 12 月 18 日举行；12 月 20 日国会议员孟昭文与多位州议员前往慰问家属。',
          '<strong>17 岁主要被告：</strong>布鲁克林大陪审团已正式起诉二级谋杀与一级过失杀人，法院驳回下放家庭法院申请，确定<strong>按成人受审</strong>（无保释羁押）；下次出庭：<strong>2027 年 2 月 8 日</strong>（布鲁克林最高法院）。',
          '<strong>15 岁同行女生：</strong>轻罪指控，布鲁克林家庭法院已裁定释放回母亲监护（远程监管 + 居家网课）；下次出庭：<strong>2027 年 1 月 11 日</strong>。',
          '<strong>最小涉案少年（案发 12 岁，现 13 岁）：</strong>依法走家庭法院，已升级二级谋杀与过失杀人指控；按现行纽约州法律初始最高羁押仅 18 个月，法官可评估延至 18 岁。',
          '<strong>立法与筹款动态：</strong>纽约州已提出《梁杰财法案》<strong>S9938A</strong> 与 <strong>A11222</strong>；唯一官方 GoFundMe 已筹超 <strong>1,200 万美元</strong>（近 16 万人捐款），当前主线已转向后续庭审与推动立法。',
        ],
      },
      actionsTitle: '你可以做的事（可执行行动清单）',
      actionsSub: '理性关注、核实事实，持续跟进庭审排期与纽约州公共交通公共安全立法。',
      paragraphs: [
        '各位好。很感谢您注意到这段话并愿意花时间点进来了解。我想为您介绍一下梁杰财：',
        '梁杰财（Jackie Liang）先生来自中国广东，今年 42 岁，在一家纽约粤菜馆做厨师，尽管每天工作 11 个小时，空闲时间他依然会坚持学英语。怀揣着对未来的美好愿景，他用自己的身躯撑起了自己的家庭，是一名与你我一样普通但热爱生活的平凡人。',
        '美东时间11月25日晚9时30分左右，梁杰财如往常一样下班搭乘纽约D线地铁回家。车厢内空空荡荡，三名未成年“人”主动上前挑衅、辱骂并掀掉了他的帽子。梁杰财试图躲避冲突，在布鲁克林的汉密尔顿堡公园大道站提前下车。然而，其中两名少年紧追至站台将其打倒在地，对着已失去反抗能力的梁杰财拳打脚踢。监控录像显示，年龄最小的少年<strong>甚至跳起猛踩已经昏迷的梁杰财的头部和颈部</strong>，整个施暴过程不到1分钟。',
        '一个正值壮年，对生活抱有热爱和希望的生命就这样戛然而止了。',
        '更令人无法接受的是，那名跳起猛踩他头颈的施暴者，仅仅因为案发时差几天满 13 岁，按照现行纽约州法律只能在家庭法院受审；尽管检方已升级二级谋杀与过失杀人指控，但<strong>法定初始最高羁押仍只有 18 个月</strong>（仅能由法官后续评估是否延至 18 岁）。',
        '我想用我自己微薄的影响力，让更多人看到并关心这件事。我知道大家很多人肉身在国内，可能会觉得事情离自己还很遥远。我们常说“这只是远方的事”，但如果今天因为隔着太平洋就觉得事不关己，明天面对稍微远一点的城市、稍微陌生一点的群体，人就会习惯性地转过头去。对远方之恶的麻木，本质上是在一点点拉低整个世界对底线的容忍度。就像鲁迅先生曾经所说：<strong>“无穷的远方，无数的人们，都与我有关”</strong>。',
        '哪怕我们一辈子不出国，我们依然是普通人阶层里的一员，依然希望生活在一个“好人有好报、恶人有恶报”的世界里。当这种最朴素的秩序在地球的某个角落被公然砸碎，还试图用荒唐的条款轻轻揭过时，每一个还在认真生活的人，其实都很难真正置身事外。',
        '我们愤怒，我们发声，我们行动，这一切都是有用的。哪怕只是一次转发、让身边多一个人知道梁杰财的名字，都是在帮大洋彼岸的同胞撑腰，也是在守住我们自己心里的底线。',
      ],
      tracker: {
        badge: '置顶 · 持续更新（最新 2026-12-21）',
        title: 'Asian Lives Matter News 开源追踪站',
        desc: 'GitHub 开源项目（liltom-dev/asian-lives-matter），持续汇总权威媒体报道、官方声明与庭审时间线。',
        cta: '查看实时追踪站',
        url: 'https://asianlivesmatter.news/',
      },
      companionTrackers: [
        {
          title: 'Justice-for-Jacky-Liang 开源追踪库',
          desc: '更新至 2026-12-21 · 含 S9938A / A11222 双语解读与官方法案原文',
          url: 'https://github.com/elaine-luuu/Justice-for-Jacky-Liang',
        },
        {
          title: '线上献烛纪念站（rememberjacky.link）',
          desc: '含截至 12-09 事件时间线与线上点烛悼念',
          url: 'https://rememberjacky.link/',
        },
      ],
      steps: [
        {
          tag: '步骤 1',
          title: '关注并推进《梁杰财法案》（S9938A / A11222）',
          descHtml:
            '当前最值得关注的行动方向是推动纽约州加重公共交通暴力犯罪刑罚与公共安全立法改革。在纽约州居住的选民可查阅官方文本，并通过正规渠道向所在选区议员表达支持。',
          links: [
            {
              title: '纽约州参议院 S9938A《梁杰财法案》（Jacky\'s Law）',
              desc: '参议员陈学理提出 · 加重公共交通暴力犯罪刑罚（参议院官方页面）',
              url: 'https://www.nysenate.gov/legislation/bills/2025/S9938/amendment/A',
            },
            {
              title: '纽约州众议院 A11222 法案',
              desc: '众议员郑永佳提出 · 公共交通暴力犯罪与公共安全立法改革（众议院官方页面）',
              url: 'https://nyassembly.gov/leg/?bn=A11222&term=2025&leg_video=1',
            },
            {
              title: 'Justice-for-Jacky-Liang 双语立法解读与开源追踪库',
              desc: '包含 S9938A / A11222 中英双语要点、官方法案原文与庭审记录',
              url: 'https://github.com/elaine-luuu/Justice-for-Jacky-Liang',
            },
          ],
        },
        {
          tag: '步骤 2',
          title: '盯紧 2027-01-11 / 2027-02-08 关键庭审，持续转发防遗忘',
          descHtml:
            '案件尚未落幕：15 岁同行女生下次家庭法院出庭为 <strong>2027 年 1 月 11 日</strong>，17 岁主要被告下次布鲁克林最高法院出庭为 <strong>2027 年 2 月 8 日</strong>。请在微博、小红书、X、Reddit 带 <span class="memorial-tag">#JusticeForJacky</span> 转发经核实的庭审与修法进展，避免案件随时间淡出视野。',
        },
        {
          tag: '步骤 3',
          title: '历史联署与官方筹款进展说明',
          descHtml:
            '唯一官方 GoFundMe 已筹超过 <strong>1,200 万美元</strong>（近 16 万人捐款），感谢全球善意，<strong>目前已无需再将募捐作为首要行动项</strong>；以下仅作透明记录与历史/辅助参考，当前主线已转向后续庭审与纽约州立法推进。',
          links: [
            {
              title: '唯一官方 GoFundMe 筹款页面（已筹超 1,200 万美元）',
              desc: '发起人：表弟 Jiming Wu / 吴继明 · 仅作官方透明记录与渠道核验',
              url: 'https://www.gofundme.com/f/help-liang-jiecais-family-after-the-brutal-brooklyn-subway',
              muted: true,
            },
            {
              title: '历史参考 · Change.org 前期联署页面',
              desc: '前期社区联署记录（当前主线已转向后续庭审与立法推进）',
              url: 'https://www.change.org/p/justice-for-jie-cai-liang-request-a-different-presiding-judge',
              muted: true,
            },
            {
              title: '辅助参考 · 纽约州司法行为委员会（cjc.ny.gov）',
              desc: '官方司法监督公开入口（当前重点聚焦后续庭审与 S9938A / A11222）',
              url: 'https://cjc.ny.gov',
              muted: true,
            },
          ],
          warn: '防骗提醒：切勿向微信群 / 抖音 / 小红书个人收款码或所谓“代捐通道”转账；官方筹款仅此唯一 GoFundMe 链接。',
        },
        {
          tag: '步骤 4',
          title: '提醒身边的海外亲友',
          descHtml:
            '关心北美等地亲友，提醒深夜通勤安全：尽量结伴同行，候车时背靠墙壁远离铁轨，遇挑衅立即向人多处或列车司机室撤离。',
        },
      ],
    },
    en: {
      skyAria:
        'Announcement: Stop Asian Hate · Jackie Liang case ongoing (Next hearings: Jan 11 & Feb 8, 2027) · Follow Jacky\'s Law (S9938A / A11222)',
      skyText:
        'Stop Asian Hate · Jackie Liang case ongoing (Next hearings: Jan 11 & Feb 8, 2027) · Follow Jacky\'s Law (S9938A / A11222)',
      skyCta: 'Read more',
      skyCloseAria: 'Dismiss announcement for this session',
      kicker: 'STOP ASIAN HATE · #JusticeForJacky',
      title: 'Stop Asian Hate · Remember Jackie Liang (梁杰财)',
      closeAria: 'Close Jackie Liang memorial and action guide dialog',
      statusCard: {
        aria: 'Latest case updates as of December 22, 2026',
        badge: 'LATEST UPDATE · AS OF DEC 22, 2026',
        lead: 'The case is not over — it has entered the next phase of court scheduling and New York legislative reform.',
        items: [
          '<strong>Funeral &amp; Condolences:</strong> Mr. Jackie Liang\'s funeral was held on Dec 18, 2026. On Dec 20, U.S. Rep. Grace Meng and state lawmakers visited the family to offer condolences.',
          '<strong>17-Year-Old Primary Defendant:</strong> Indicted by a Brooklyn grand jury on second-degree murder and first-degree manslaughter; request to move to Family Court denied, <strong>to be tried as an adult</strong> (held without bail). Next hearing: <strong>Feb 8, 2027</strong> (Brooklyn Supreme Court).',
          '<strong>15-Year-Old Female Co-Defendant:</strong> Facing misdemeanor charges; Brooklyn Family Court released her to her mother\'s custody (remote monitoring and home-based schooling). Next hearing: <strong>Jan 11, 2027</strong>.',
          '<strong>Youngest Assailant (12 at Attack, Now 13):</strong> Proceeding in Family Court under current NY law with upgraded second-degree murder and manslaughter charges; initial statutory maximum detention is 18 months, subject to judicial review to extend until age 18.',
          '<strong>Legislation &amp; Fundraiser:</strong> New York lawmakers introduced Jacky\'s Law (<strong>S9938A</strong>) and <strong>A11222</strong>. The sole official GoFundMe has raised over <strong>$12M</strong> (~160,000 donors); focus has shifted to upcoming hearings and legislative action.',
        ],
      },
      actionsTitle: 'What You Can Do',
      actionsSub: 'Stay informed, verify updates, and follow upcoming hearings and New York transit safety legislation.',
      paragraphs: [
        'Hello everyone. Thank you for noticing this banner and taking a moment to read. I would like to tell you about Jackie Liang (梁杰财):',
        'Mr. Jackie Liang (Jie Cai Liang) came from Guangdong, China. At 42 years old, he worked as a chef at a Cantonese restaurant in New York. Even while working 11 hours a day, he still spent his spare time studying English. Holding on to hope for a better future, he carried his family on his shoulders — an ordinary person who loved life, just like you and me.',
        'Around 9:30 PM EST on November 25, Jackie was taking the New York D train home after work as usual. In a nearly empty subway car, three minors approached, provoked, verbally abused him, and knocked off his hat. Trying to avoid conflict, Jackie got off early at the Fort Hamilton Parkway station in Brooklyn. Two of the youths chased him onto the platform, knocked him to the ground, and repeatedly punched and kicked him while he could no longer defend himself. Surveillance footage showed the youngest assailant <strong>even leaping into the air to stomp on the unconscious Jackie’s head and neck</strong>. The entire assault lasted less than one minute.',
        'A life in its prime — full of love and hope for living — was cut short in an instant.',
        'Even harder to accept is that because the assailant who stomped on his head and neck was just days shy of turning 13 at the time of the attack, current New York State law allows him to be tried only in Family Court — even with upgraded second-degree murder and manslaughter charges, <strong>the initial statutory maximum detention is only 18 months</strong> (subject only to later judicial review to extend until age 18).',
        'I want to use whatever small voice I have so that more people see and care about this case. I know many readers are far away and may feel this happened on the other side of the world. We often say “that’s just something far away,” yet if we look away today because of an ocean between us, tomorrow we grow used to turning away from a slightly nearer city or a slightly unfamiliar community. Growing numb to cruelty at a distance slowly lowers the whole world’s threshold for basic decency. As Lu Xun once wrote: <strong>“The endless distance and countless people all concern me.”</strong>',
        'Even if we never leave home our entire lives, we are still ordinary people who hope to live in a world where decency is protected and wrongdoing is held to account. When that most basic moral order is shattered in plain sight and brushed aside by an absurd loophole, no one who is trying to live an honest life can truly remain an outsider.',
        'Our outrage, our voices, and our actions matter. Even a single share — letting one more person remember Jackie Liang’s name — stands up for our community across the ocean and defends the moral bottom line we hold inside.',
      ],
      tracker: {
        badge: 'PINNED · ACTIVELY UPDATED (DEC 21, 2026)',
        title: 'Asian Lives Matter News (Open-Source Tracker)',
        desc: 'Open-source tracker (liltom-dev/asian-lives-matter) actively aggregating verified news coverage, official statements, and court timelines.',
        cta: 'Open Live Tracker',
        url: 'https://asianlivesmatter.news/',
      },
      companionTrackers: [
        {
          title: 'Justice-for-Jacky-Liang (GitHub Repo)',
          desc: 'Updated Dec 21, 2026 · Bilingual guide & official texts for S9938A / A11222',
          url: 'https://github.com/elaine-luuu/Justice-for-Jacky-Liang',
        },
        {
          title: 'Online Candle Memorial (rememberjacky.link)',
          desc: 'Timeline through Dec 9 & online candle tribute',
          url: 'https://rememberjacky.link/',
        },
      ],
      steps: [
        {
          tag: 'Step 1',
          title: 'Follow & Support Jacky\'s Law (S9938A / A11222)',
          descHtml:
            'The most impactful direction right now is advancing New York State legislation to strengthen penalties for transit violence and improve public safety. New York constituents can review the bills and contact their state lawmakers.',
          links: [
            {
              title: 'NY State Senate Bill S9938A ("Jacky\'s Law")',
              desc: 'Sponsored by Sen. Steve Chan · Enhanced penalties for transit violence (Official Senate page)',
              url: 'https://www.nysenate.gov/legislation/bills/2025/S9938/amendment/A',
            },
            {
              title: 'NY State Assembly Bill A11222',
              desc: 'Sponsored by Assemblymember Lester Chang · Transit violence & public safety reform (Official Assembly page)',
              url: 'https://nyassembly.gov/leg/?bn=A11222&term=2025&leg_video=1',
            },
            {
              title: 'Justice-for-Jacky-Liang Bilingual Bill Guide (GitHub)',
              desc: 'Bilingual summaries of S9938A / A11222, official bill texts & court records',
              url: 'https://github.com/elaine-luuu/Justice-for-Jacky-Liang',
            },
          ],
        },
        {
          tag: 'Step 2',
          title: 'Track the Jan 11 & Feb 8, 2027 Hearings and Keep Sharing',
          descHtml:
            'Key upcoming court dates: <strong>Jan 11, 2027</strong> (Family Court hearing for the 15-year-old co-defendant) and <strong>Feb 8, 2027</strong> (Brooklyn Supreme Court hearing for the 17-year-old primary defendant). Share verified court and legislative updates on Weibo, Xiaohongshu, X, and Reddit using <span class="memorial-tag">#JusticeForJacky</span> so this case is not forgotten.',
        },
        {
          tag: 'Step 3',
          title: 'Fundraiser Status & Historical Petitions (Record & Scam Alert)',
          descHtml:
            'The sole official GoFundMe has raised over <strong>$12 million</strong> from nearly 160,000 donors. Thank you to everyone worldwide — <strong>fundraising is no longer a primary call to action</strong>. The links below are retained solely for transparency and historical reference as focus shifts to upcoming hearings and legislation.',
          links: [
            {
              title: 'Official GoFundMe Campaign Record ($12M+ Raised)',
              desc: 'Organized by cousin Jiming Wu (吴继明) · Kept for official verification & transparency',
              url: 'https://www.gofundme.com/f/help-liang-jiecais-family-after-the-brutal-brooklyn-subway',
              muted: true,
            },
            {
              title: 'Historical Reference · Change.org Petition',
              desc: 'Earlier community petition record (focus has shifted to upcoming hearings & NY legislation)',
              url: 'https://www.change.org/p/justice-for-jie-cai-liang-request-a-different-presiding-judge',
              muted: true,
            },
            {
              title: 'Reference · NY State Commission on Judicial Conduct (cjc.ny.gov)',
              desc: 'Official judicial oversight portal (current priority is upcoming hearings & S9938A / A11222)',
              url: 'https://cjc.ny.gov',
              muted: true,
            },
          ],
          warn: 'Scam alert: Never send money to personal QR codes or unofficial “proxy donation” channels on WeChat, Douyin, or Xiaohongshu. The GoFundMe above is the only official campaign.',
        },
        {
          tag: 'Step 4',
          title: 'Check In on Loved Ones Overseas',
          descHtml:
            'Reach out to family and friends in North America and elsewhere to remind them of late-night transit safety: travel with companions when possible, stand with your back to the wall away from the tracks, and move toward crowds or the train operator cab if provoked.',
        },
      ],
    },
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStatusHtml(statusCard) {
    if (!statusCard) return '';
    const itemsHtml = statusCard.items.map((item) => `<li>${item}</li>`).join('');
    return (
      `<div class="memorial-status-head">` +
      `<span class="memorial-status-badge"><span class="memorial-live-dot" aria-hidden="true"></span>${escapeHtml(statusCard.badge)}</span>` +
      `<p class="memorial-status-lead">${escapeHtml(statusCard.lead)}</p>` +
      `</div>` +
      `<ul class="memorial-status-list">${itemsHtml}</ul>`
    );
  }

  function renderLetterHtml(paragraphs) {
    const last = paragraphs.length - 1;
    return paragraphs
      .map((para, idx) => `<p${idx === last ? ' class="memorial-closing"' : ''}>${para}</p>`)
      .join('');
  }

  function renderActionsHtml(data) {
    const tr = data.tracker;
    const companionsHtml = Array.isArray(data.companionTrackers) && data.companionTrackers.length
      ? `<div class="memorial-quick-trackers">${data.companionTrackers
          .map(
            (item) =>
              `<a class="memorial-quick-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">` +
              `<span class="memorial-quick-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.desc)}</small></span>` +
              `<svg class="sky-icon sky-icon-xs memorial-link-ico" aria-hidden="true"><use href="#i-sky-out" /></svg>` +
              `</a>`
          )
          .join('')}</div>`
      : '';

    const stepsHtml = data.steps
      .map((step) => {
        const descBlock = step.descHtml
          ? `<p class="memorial-step-desc">${step.descHtml}</p>`
          : '';
        const linksBlock = step.links
          ? `<div class="memorial-links">${step.links
              .map(
                (link) =>
                  `<a class="memorial-link${link.muted ? ' is-muted' : ''}" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">` +
                  `<span class="memorial-link-copy"><strong>${escapeHtml(link.title)}</strong><small>${escapeHtml(link.desc)}</small></span>` +
                  `<svg class="sky-icon sky-icon-xs memorial-link-ico" aria-hidden="true"><use href="#i-sky-out" /></svg>` +
                  `</a>`
              )
              .join('')}</div>`
          : '';
        const warnBlock = step.warn
          ? `<p class="memorial-warn">${escapeHtml(step.warn)}</p>`
          : '';
        return (
          `<li class="memorial-step">` +
          `<div class="memorial-step-head">` +
          `<span class="memorial-step-tag">${escapeHtml(step.tag)}</span>` +
          `<h5>${escapeHtml(step.title)}</h5>` +
          `</div>` +
          descBlock +
          linksBlock +
          warnBlock +
          `</li>`
        );
      })
      .join('');

    return (
      `<a class="memorial-tracker" href="${escapeHtml(tr.url)}" target="_blank" rel="noopener noreferrer">` +
      `<div class="memorial-tracker-main">` +
      `<span class="memorial-tracker-badge"><span class="memorial-live-dot" aria-hidden="true"></span>${escapeHtml(tr.badge)}</span>` +
      `<strong class="memorial-tracker-title">${escapeHtml(tr.title)}</strong>` +
      `<span class="memorial-tracker-desc">${escapeHtml(tr.desc)}</span>` +
      `</div>` +
      `<span class="memorial-tracker-cta"><span>${escapeHtml(tr.cta)}</span><svg class="sky-icon sky-icon-xs" aria-hidden="true"><use href="#i-sky-out" /></svg></span>` +
      `</a>` +
      companionsHtml +
      `<ol class="memorial-steps">${stepsHtml}</ol>`
    );
  }

  let currentModalLang = 'zh';

  function getLang() {
    if (window.KuroI18n && window.KuroI18n.lang === 'en') return 'en';
    return document.documentElement.lang === 'en' ? 'en' : 'zh';
  }

  function applyBannerLocale(lang) {
    const resolved = lang === 'en' ? 'en' : 'zh';
    const data = CONTENT[resolved];
    const skyBar = document.getElementById('skyBar');
    if (!skyBar) return;
    skyBar.setAttribute('aria-label', data.skyAria);
    const lane = skyBar.querySelector('.sky-lane');
    if (lane) lane.setAttribute('aria-label', data.skyAria);
    skyBar.querySelectorAll('.sky-text').forEach((el) => {
      el.textContent = data.skyText;
    });
    const ctaLabel = skyBar.querySelector('.sky-cta-label');
    if (ctaLabel) ctaLabel.textContent = data.skyCta;
    const closeSky = document.getElementById('dismissSkyBar');
    if (closeSky) closeSky.setAttribute('aria-label', data.skyCloseAria);
  }

  function applyModalLocale(lang) {
    const resolved = lang === 'en' ? 'en' : 'zh';
    currentModalLang = resolved;
    const data = CONTENT[resolved];

    const memorialDlg = document.getElementById('memorialDialog');
    if (memorialDlg) {
      memorialDlg.setAttribute('lang', resolved === 'en' ? 'en' : 'zh-CN');
    }

    const langBtn = document.getElementById('memorialLangBtn');
    if (langBtn) {
      langBtn.dataset.activeLang = resolved;
      langBtn.setAttribute(
        'aria-label',
        resolved === 'en' ? '切换弹窗阅读语言为中文' : 'Switch dialog reading language to English'
      );
      langBtn.querySelectorAll('[data-lang-opt]').forEach((opt) => {
        opt.classList.toggle('is-active', opt.dataset.langOpt === resolved);
      });
    }

    const kickerText = document.getElementById('memorialKickerText');
    if (kickerText) kickerText.textContent = data.kicker;
    const titleEl = document.getElementById('memorialTitle');
    if (titleEl) titleEl.textContent = data.title;
    const closeBtn = document.getElementById('closeMemorialBtn');
    if (closeBtn) closeBtn.setAttribute('aria-label', data.closeAria);

    const statusEl = document.getElementById('memorialStatus');
    if (statusEl && data.statusCard) {
      statusEl.setAttribute('aria-label', data.statusCard.aria);
      statusEl.innerHTML = renderStatusHtml(data.statusCard);
    }

    const letterEl = document.getElementById('memorialLetter');
    if (letterEl) letterEl.innerHTML = renderLetterHtml(data.paragraphs);

    const actionsTitle = document.getElementById('memorialActionsTitle');
    if (actionsTitle) actionsTitle.textContent = data.actionsTitle;
    const actionsSub = document.getElementById('memorialActionsSub');
    if (actionsSub) actionsSub.textContent = data.actionsSub;
    const actionsContent = document.getElementById('memorialActionsContent');
    if (actionsContent) actionsContent.innerHTML = renderActionsHtml(data);
  }

  function applyLocale(lang) {
    const resolved = lang === 'en' ? 'en' : 'zh';
    applyBannerLocale(resolved);
    applyModalLocale(resolved);
  }

  function init() {
    const memorialDlg = document.getElementById('memorialDialog');
    const memorialBody = document.getElementById('memorialBody');
    const closeMemorialBtn = document.getElementById('closeMemorialBtn');
    const memorialLangBtn = document.getElementById('memorialLangBtn');
    const dismissSkyBtn = document.getElementById('dismissSkyBar');
    let lastTrigger = null;

    function isMemorialOpen() {
      return Boolean(memorialDlg && (memorialDlg.open || memorialDlg.hasAttribute('open')));
    }

    function openMemorial(triggerEl) {
      if (!memorialDlg) return;
      lastTrigger = triggerEl || document.activeElement;
      applyModalLocale(getLang());
      if (memorialBody) memorialBody.scrollTop = 0;
      if (typeof memorialDlg.showModal === 'function') {
        if (!memorialDlg.open) memorialDlg.showModal();
      } else {
        memorialDlg.setAttribute('open', '');
      }
    }

    function closeMemorial() {
      if (!memorialDlg || !isMemorialOpen()) return;
      if (typeof memorialDlg.close === 'function') {
        memorialDlg.close();
      } else {
        memorialDlg.removeAttribute('open');
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function' && document.contains(lastTrigger)) {
        try {
          lastTrigger.focus();
        } catch (_) {}
      }
    }

    document.querySelectorAll('[data-open-memorial]').forEach((btn) => {
      btn.addEventListener('click', () => openMemorial(btn));
    });

    if (memorialLangBtn) {
      memorialLangBtn.addEventListener('click', () => {
        applyModalLocale(currentModalLang === 'en' ? 'zh' : 'en');
      });
    }

    if (closeMemorialBtn) {
      closeMemorialBtn.addEventListener('click', closeMemorial);
    }

    if (memorialDlg) {
      memorialDlg.addEventListener('click', (e) => {
        if (e.target === memorialDlg) closeMemorial();
      });
    }

    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && isMemorialOpen()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeMemorial();
        }
      },
      true
    );

    if (dismissSkyBtn) {
      dismissSkyBtn.addEventListener('click', () => {
        document.documentElement.classList.add('sky-dismissed');
        try {
          sessionStorage.setItem(DISMISS_KEY, '1');
        } catch (_) {}
      });
    }

    applyLocale(getLang());
    window.addEventListener('kurocat:langchange', (e) => {
      const lang = e && e.detail && e.detail.lang ? e.detail.lang : getLang();
      applyLocale(lang);
    });

    window.KuroMemorial = {
      open: openMemorial,
      close: closeMemorial,
      isOpen: isMemorialOpen,
      applyLocale,
      applyModalLocale,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
