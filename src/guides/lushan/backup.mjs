export function backupPage({ mlink }) {
  return {
    title: '应急 · 索道停运与封山处置｜庐山 · 元旦 2 天',
    desc: '电话 400-900-6162、索道三种状态、已经在山上和还在九江的两条行动线，1/2 17:19 返程前的紧急处置。',
    barTitle: '应急',
    body: `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">应急 / BACKUP</span>
    <h1 class="page-title">索道停了、山封了怎么办</h1>
    <p class="page-lead">先记住一个电话：<b>400-900-6162</b>。出发前一晚、当天早上各打一次，问三件事。返程只有 <b>17:19</b> 一班，所有判断都要往前赶。</p>
  </div>

  <ol class="steps">
    <li><b>索道运行吗</b><p>大风、冻雨都可能临时停运。</p></li>
    <li><b>南北公路通吗</b><p>公路通就能坐观光车上山，45 分钟。</p></li>
    <li><b>五老峰 / 三叠泉开放吗</b><p>结冰会临时封闭，只影响这两个点。</p></li>
  </ol>
  <p class="small muted" style="margin-top:2px">也可以看「庐山风景区」公众号公告，或到索道下站问服务台。</p>

  <div class="sub-h">索道的三种状态</div>
  <div class="state"><span class="k ok">A</span><div><b>索道正常</b><p>按 Day 2 三条路线走，15:30 前到庐山站。元旦首日排队约 30 分钟，8:15 前到。</p></div></div>
  <div class="state"><span class="k warn">B</span><div><b>索道停 · 公路通</b><p>改北门或南门坐观光车，90 元含上下山，单程约 45 分钟。13:00 前上观光车下山。</p></div></div>
  <div class="state"><span class="k bad">C</span><div><b>索道停 · 公路管制</b><p>1/1 上不了山：改走山下线，住九江或温泉镇，具体见下面「还在九江」。</p></div></div>

  <div class="sub-h">已经在山上</div>
  <ul class="gl-list">
    <li>公路也封：马上改签或多住一晚，别赌 17:19。</li>
    <li>索道恢复立刻下山，15:30 前到庐山站才稳。</li>
  </ul>

  <div class="sub-h">还在九江</div>
  <ul class="gl-list">
    <li>1/1 行李寄存九江站或索道下站，走山下线：${mlink('东林寺', '东林寺')}（免费）→ ${mlink('白鹿洞书院', '白鹿洞书院')}（含通票）→ ${mlink('秀峰', '秀峰')}。</li>
    <li>1/2 7:30 恢复就上山走${mlink('含鄱口', '含鄱口')} + ${mlink('五老峰', '五老峰')}，14:00 下山；不恢复直接去庐山站。</li>
    <li>住宿改九江市区或温泉镇，别住山上等。</li>
  </ul>

</div>`
  };
}
