import { expect, test } from '@playwright/test';
for (const path of ['/', '/invite/guest_does_not_exist_addressing_test']) {
  test(`formal fallback survives reload and fits mobile: ${path}`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({width:375,height:812});
    await page.goto(path);
    await expect(page.getByRole('heading', {name:'Quý khách',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Mở thiệp',exact:true}).click();
    await expect(page.getByText('Chúng tôi rất mong quý khách đến chung vui trong ngày thành hôn của Thành Nam & Quỳnh Anh.',{exact:true})).toBeVisible();
    await expect(page.getByText('Sự hiện diện của quý khách là niềm vui và vinh hạnh đối với chúng tôi và gia đình.',{exact:true})).toBeAttached();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
    await page.reload();
    await expect(page.getByRole('heading',{name:'Quý khách',exact:true})).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('admin preview supports presets, custom names and mobile without saving', async ({browser}) => {
  const {existsSync} = await import('node:fs');
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  test.skip(!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD, 'Admin credentials unavailable');
  const context = await browser.newContext({
    httpCredentials:{username:process.env.ADMIN_USERNAME!,password:process.env.ADMIN_PASSWORD!},
    viewport:{width:375,height:812},
  });
  const page = await context.newPage();
  try {
    await page.goto('/admin');
    const form = page.locator('form').first();
    await form.getByRole('textbox',{name:'Tên khách mời',exact:true}).fill('Lan');
    await form.getByLabel('Chọn preset',{exact:true}).selectOption({label:'Gia đình Cô'});
    const preview = form.getByLabel('Xem trước lời mời',{exact:true});
    await expect(preview).toContainText('Kính mời gia đình cô Lan');
    await expect(preview).toContainText('Chúng cháu rất mong gia đình cô đến chung vui');
    await expect(preview).toContainText('Sự hiện diện của gia đình cô là niềm vui và vinh hạnh đối với chúng cháu và gia đình.');
    await form.getByRole('textbox',{name:'Tên hiển thị ghi đè',exact:true}).fill('Hai bác và gia đình');
    await expect(preview).toContainText('Kính mời Hai bác và gia đình');
    await expect(preview).not.toContainText('gia đình cô Hai bác');
    await form.getByRole('combobox',{name:'Người mời tự xưng',exact:true}).fill('chúng con');
    await expect(preview).toContainText('Chúng con rất mong gia đình cô');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  } finally { await context.close(); }
});

test('local database saves, updates and deletes addressing with a stable invite link', async ({browser}) => {
  const {existsSync} = await import('node:fs');
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  test.skip(!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD, 'Admin credentials unavailable');
  const context = await browser.newContext({
    httpCredentials:{username:process.env.ADMIN_USERNAME!,password:process.env.ADMIN_PASSWORD!},
    viewport:{width:375,height:812},
  });
  const page = await context.newPage();
  const name = `Lan E2E ${Date.now()}`;
  try {
    await page.addInitScript(() => {
      const clipboardWindow = window as typeof window & {__copiedInviteMessage?: string};
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {writeText: async (text: string) => { clipboardWindow.__copiedInviteMessage = text; }},
      });
    });
    await page.goto('/admin');
    const add = page.locator('form').first();
    await add.getByRole('textbox',{name:'Tên khách mời',exact:true}).fill(name);
    await add.getByLabel('Chọn preset',{exact:true}).selectOption({label:'Gia đình Cô'});
    await add.getByRole('button',{name:'Tạo khách mời',exact:true}).click();
    let row = page.getByRole('form',{name:`Cập nhật khách mời ${name}`,exact:true});
    await expect(row).toBeVisible();
    const id = await row.locator('input[name="id"]').inputValue();
    await row.getByText('Xưng hô trên thiệp',{exact:true}).first().click();
    await row.getByLabel('Chọn preset',{exact:true}).selectOption({label:'Gia đình Anh'});
    await row.locator('input[name="name"]').fill('Minh');
    await expect(row.locator('input[name="name"]')).toHaveValue('Minh');
    const configuredAppUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
    const expectedLink = configuredAppUrl ? `${configuredAppUrl}/invite/${id}` : `/invite/${id}`;
    const expectedMessage = `Em xin gửi anh Minh thiệp mời đám cưới của chúng em ạ.\nRất mong anh và gia đình đến chung vui cùng chúng em!\n\n${expectedLink}`;
    await expect(row.getByText(expectedMessage,{exact:true})).toBeVisible();
    await row.getByRole('button',{name:'Sao chép tin nhắn',exact:true}).click();
    await expect(row.getByRole('button',{name:'Đã sao chép',exact:true})).toBeVisible();
    expect(await page.evaluate(() => (window as typeof window & {__copiedInviteMessage?: string}).__copiedInviteMessage)).toBe(expectedMessage);

    // Restore the persisted values before continuing the save/update assertions below.
    await row.getByLabel('Chọn preset',{exact:true}).selectOption({label:'Gia đình Cô'});
    await row.locator('input[name="name"]').fill(name);
    await row.getByText('Xưng hô trên thiệp',{exact:true}).first().click();
    const invite = await context.newPage();
    await invite.goto(`/invite/${id}`);
    await expect(invite.getByText('gia đình cô',{exact:true})).toBeVisible();
    await expect(invite.getByRole('heading',{name,exact:true})).toBeVisible();
    await invite.getByRole('button',{name:'Mở thiệp',exact:true}).click();
    await expect(invite.getByText('Chúng cháu rất mong gia đình cô đến chung vui trong ngày thành hôn của Thành Nam & Quỳnh Anh.',{exact:true})).toBeVisible();
    await row.getByText('Xưng hô trên thiệp',{exact:true}).first().click();
    await row.getByLabel('Chọn preset',{exact:true}).selectOption({label:'Gia đình Anh'});
    await row.getByRole('textbox',{name:'Tên hiển thị ghi đè',exact:true}).fill('Gia đình anh Minh');
    await row.getByRole('button',{name:'Lưu',exact:true}).click();
    // A successful save remounts the row from server data and closes its editor.
    await expect(row.locator('details')).not.toHaveAttribute('open', '');
    await page.reload();
    row = page.getByRole('form',{name:`Cập nhật khách mời ${name}`,exact:true});
    await expect(row.locator('input[name="id"]')).toHaveValue(id);
    await row.getByText('Xưng hô trên thiệp',{exact:true}).first().click();
    await expect(row.getByRole('textbox',{name:'Tên hiển thị ghi đè',exact:true})).toHaveValue('Gia đình anh Minh');
    await invite.reload();
    await expect(invite.getByText('Gia đình anh',{exact:true})).toBeVisible();
    await expect(invite.getByRole('heading',{name:'Minh',exact:true})).toBeVisible();
    await invite.getByRole('button',{name:'Mở thiệp',exact:true}).click();
    await expect(invite.getByText('Chúng em rất mong gia đình anh đến chung vui trong ngày thành hôn của Thành Nam & Quỳnh Anh.',{exact:true})).toBeVisible();
    await row.getByRole('button',{name:'Xoá',exact:true}).click();
    await expect(row).toHaveCount(0);
    await invite.reload();
    await expect(invite.getByRole('heading',{name:'Quý khách',exact:true})).toBeVisible();
  } finally { await context.close(); }
});
