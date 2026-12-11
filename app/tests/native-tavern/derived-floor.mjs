import assert from 'node:assert/strict';

/** 在已加载 ERA 的隔离聊天中，以公开 API 写回、以酒馆编辑器修改新建的剧情楼。 */
export async function exerciseDerivedFloor(page) {
  await page.evaluate(async () => {
    await ERA.ready();
    await TavernHelper.createChatMessages([{ role: 'assistant', message: '灵梦拜访咲夜。' }]);
    await ERA.sync({ mode: 'latest' });
  });
  const floor = await page.evaluate(() => {
    window.floorTestEvents = [];
    window.stopFloorTest = ERA.subscribe((state, { apiWrite }) => {
      window.floorTestEvents.push({ apiWrite, stat: state.statData });
    });
    return ERA.get().message_id;
  });
  try {
    assert.equal(await page.evaluate(() => window.floorTestEvents[0].apiWrite), false);
    const commit = operations => page.evaluate(operations =>
      ERA.commit(operations, { invalidateOnInputChange: true }), operations);
    await commit([{ insert: { testVisitCooldown: 6 } }]);
    await commit([{ insert: { testVisitReward: 2 } }]);
    await page.evaluate(() => ERA.ready());
    await page.waitForFunction(() => window.floorTestEvents.some(e => e.apiWrite && e.stat.testVisitReward === 2));
    await page.evaluate(() => ERA.commit([{ insert: { testPermanent: 3 } }], { scope: 'always' }));
    await page.evaluate(() => ERA.ready());
    assert.equal(await page.evaluate(() => window.floorTestEvents.at(-1).apiWrite), true);
    await page.evaluate(() => ERA.sync({ mode: 'full' }));
    assert.deepEqual(await page.evaluate(() => [
      ERA.get().statData.testPermanent, ERA.get().statData.testVisitCooldown, ERA.get().statData.testVisitReward,
    ]), [3, 6, 2]);

    const message = page.locator('#chat .mes').last();
    // 打开和取消不提交。保持文本原样点完成时，也应在订阅通知之前丢弃两笔旧结果。
    await message.locator('.mes_edit').click();
    const unchanged = await message.locator('.edit_textarea').inputValue();
    assert.equal(unchanged.split(' floor="').length - 1, 2);
    await message.locator('.mes_edit_cancel').click();
    await page.evaluate(() => ERA.ready());
    assert.equal(await page.evaluate(() => ERA.get().statData.testVisitCooldown), 6);
    await message.locator('.mes_edit').click();
    assert.equal(await message.locator('.edit_textarea').inputValue(), unchanged);
    const previousCount = await page.evaluate(() => window.floorTestEvents.length);
    await message.locator('.mes_edit_done').click();
    await page.waitForFunction(n => window.floorTestEvents.slice(n).some(e =>
      !e.apiWrite && e.stat.testPermanent === 3 && e.stat.testVisitCooldown === undefined &&
      e.stat.testVisitReward === undefined), previousCount);
    const firstAfterSave = await page.evaluate(n =>
      window.floorTestEvents.slice(n).find(e => !e.apiWrite).stat, previousCount);
    assert.equal(firstAfterSave.testVisitCooldown, undefined);
    assert.equal(firstAfterSave.testVisitReward, undefined);
    await message.locator('.mes_edit').click();
    const cleaned = await message.locator('.edit_textarea').inputValue();
    assert.ok(cleaned.includes('灵梦拜访咲夜。') && cleaned.includes('testPermanent'));
    assert.ok(!cleaned.includes('testVisitCooldown') && !cleaned.includes('testVisitReward'));
    await message.locator('.mes_edit_cancel').click();
    await commit([{ insert: { testVisitCooldown: 6 } }]);
    await commit([{ insert: { testVisitReward: 2 } }]);
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.apiWrite && window.floorTestEvents.at(-1).stat.testVisitReward === 2);

    await message.locator('.mes_edit').click();
    const editor = message.locator('.edit_textarea');
    const original = await editor.inputValue();
    assert.ok(original.includes('灵梦拜访咲夜。'));
    await editor.fill(original.replace('灵梦拜访咲夜。', '咲夜出门了。\n<VariableInsert>{"testVisitCancelled":true}</VariableInsert>'));
    await message.locator('.mes_edit_done').click();
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.stat.testVisitCancelled === true);
    const edit = await page.evaluate(() => window.floorTestEvents.at(-1));
    assert.equal(edit.apiWrite, false);
    assert.equal(edit.stat.testVisitCooldown, undefined);
    assert.equal(edit.stat.testVisitReward, undefined);
    assert.equal(edit.stat.testPermanent, 3);
    await commit([{ insert: { testMissedVisit: 1 } }]);
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.apiWrite && window.floorTestEvents.at(-1).stat.testMissedVisit === 1);

    // 订阅者在玩家编辑后自动写回，即使每次运行都会加一，也只运行一次。
    await page.evaluate(() => {
      window.floorRecalculations = 0;
      window.stopVisit = ERA.subscribe((state, { apiWrite }) => {
        if (apiWrite || state.statData.testVisitCancelled !== false) return;
        window.floorRecalculations++;
        window.missedVisitAtRecalculation = state.statData.testMissedVisit;
        if (window.floorRecalculations <= 2)
          window.visitSave = ERA.commit([{ insert: { testVisitReplacement: 4 } }], { invalidateOnInputChange: true });
      });
    });

    // 只编辑普通变量也应产生新起点，即使这次剧情文字完全相同。
    await message.locator('.mes_edit').click();
    const current = await editor.inputValue();
    assert.ok(current.includes('"testVisitCancelled":true'));
    await editor.fill(current.replace('"testVisitCancelled":true', '"testVisitCancelled":false'));
    await message.locator('.mes_edit_done').click();
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.stat.testVisitCancelled === false);
    await page.evaluate(() => window.visitSave);
    await page.evaluate(() => ERA.ready());
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.apiWrite && window.floorTestEvents.at(-1).stat.testVisitReplacement === 4);
    assert.equal(await page.evaluate(() => window.floorRecalculations), 1);
    assert.equal(await page.evaluate(() => window.missedVisitAtRecalculation), undefined);
    await page.evaluate(() => window.stopVisit());
    await page.evaluate(() => TavernHelper.createChatMessages([{ role: 'assistant', message: '第二天。' }]));
    await page.evaluate(() => ERA.sync({ mode: 'full' }));
    const saved = await page.evaluate(async floor => ({
      history: (await ERA.history.atMessage(floor)).statData,
      current: ERA.get().statData,
    }), floor);
    assert.equal(saved.history.testVisitReplacement, 4);
    assert.equal(saved.current.testVisitReplacement, 4);
    assert.equal(saved.current.testVisitCooldown, undefined);

    await commit([{ insert: { testCurrentFloorResult: 1 } }]);
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.stat.testCurrentFloorResult === 1);
    const previousMessage = page.locator(`#chat .mes[mesid="${floor}"]`);
    await previousMessage.locator('.mes_edit').click();
    const previousEditor = previousMessage.locator('.edit_textarea');
    await previousEditor.fill((await previousEditor.inputValue()).replace('咲夜出门了。', '咲夜昨日出门了。'));
    const beforeHistoryEdit = await page.evaluate(() => window.floorTestEvents.length);
    await previousMessage.locator('.mes_edit_done').click();
    await page.waitForFunction(start => window.floorTestEvents.slice(start).some(e =>
      !e.apiWrite && e.stat.testVisitReplacement === 4 && e.stat.testCurrentFloorResult === 1), beforeHistoryEdit);
    await page.evaluate(() => ERA.sync({ mode: 'full' }));
    assert.deepEqual(await page.evaluate(() => [
      ERA.get().statData.testVisitReplacement, ERA.get().statData.testCurrentFloorResult,
    ]), [4, 1]);

    await page.locator('#era-floating-ball').click();
    await page.getByRole('button', { name: '编辑变量 testPermanent', exact: true }).click();
    await page.getByLabel('变量值', { exact: true }).fill('5');
    await page.getByRole('button', { name: '确认保存', exact: true }).click();
    await page.waitForFunction(() => window.floorTestEvents.some(e => !e.apiWrite &&
      e.stat.testPermanent === 5 && e.stat.testCurrentFloorResult === undefined &&
      e.stat.testVisitReplacement === 4));
    await page.getByRole('button', { name: '关闭', exact: true }).click();

    // 旧候选写进聊天的指纹也属于一次性标记。先重放，再在同一楼原样保存。
    await page.evaluate(() => TavernHelper.createChatMessages([{ role: 'assistant',
      message: '旧存档的下一楼。\n<era_tx s="a" floor="212:1tmzjj7:1vpq5vd"><VariableInsert>{"testLegacyFloor":9}</VariableInsert></era_tx>',
    }]));
    await page.evaluate(() => ERA.sync({ mode: 'full' }));
    await page.waitForFunction(() => window.floorTestEvents.at(-1)?.stat.testLegacyFloor === 9);
    await message.locator('.mes_edit').click();
    assert.ok((await message.locator('.edit_textarea').inputValue()).includes('testLegacyFloor'));
    await message.locator('.mes_edit_done').click();
    await page.waitForFunction(() => !window.floorTestEvents.at(-1)?.apiWrite &&
      window.floorTestEvents.at(-1)?.stat.testLegacyFloor === undefined &&
      window.floorTestEvents.at(-1)?.stat.testPermanent === 5);
  } catch (error) {
    const evidence = await page.evaluate(() => ({
      notifications: window.floorTestEvents.map(({ apiWrite, stat }) => ({
        apiWrite, cooldown: stat.testVisitCooldown, reward: stat.testVisitReward,
        cancelled: stat.testVisitCancelled, replacement: stat.testVisitReplacement,
      })),
      recalculations: window.floorRecalculations,
    }));
    throw new Error(`末楼写回现场 ${JSON.stringify(evidence)}`, { cause: error });
  } finally {
    await page.evaluate(() => {
      window.stopFloorTest();
      window.stopVisit?.();
      delete window.stopVisit;
      delete window.visitSave;
      delete window.floorRecalculations;
      delete window.missedVisitAtRecalculation;
      delete window.stopFloorTest;
      delete window.floorTestEvents;
    });
  }
}

// 在已打开专用测试角色的沙箱中，可直接运行本文件。Playwright 由酒馆测试工具链提供。
if (import.meta.main) {
  const [endpoint, chatOrigin, playwrightModule = 'playwright'] = process.argv.slice(2);
  if (!endpoint || !chatOrigin) throw new Error('用法：node derived-floor.mjs <测试浏览器CDP地址> <测试聊天origin> [Playwright模块]');
  const { chromium } = await import(playwrightModule);
  const browser = await chromium.connectOverCDP(endpoint);
  try {
    const pages = browser.contexts().flatMap(context => context.pages())
      .filter(page => new URL(page.url()).origin === chatOrigin);
    if (pages.length !== 1) throw new Error('测试 origin 需要唯一的已打开角色聊天。');
    await exerciseDerivedFloor(pages[0]);
    console.log('末楼输入、保存通知、订阅回写防循环及历史重放通过。');
  } finally {
    await browser.close();
  }
}
