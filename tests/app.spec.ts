import {test,expect} from '@playwright/test'
test('sozlamalar va mobil menyu',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/')
 await page.getByLabel('Menyu').click();await page.getByText('Sozlamalar',{exact:true}).click()
 await page.getByLabel('Ismingiz').fill('Zilola');await page.reload();await expect(page.getByLabel('Ismingiz')).toHaveValue('Zilola')
 await page.keyboard.press('Control+k');await expect(page.getByRole('dialog')).toBeVisible()
})
test('dars va xatcho‘p',async({page})=>{
 await page.goto('/');await page.getByText('Darsni boshlash').click();await page.getByLabel('Darsni saqlash').click();await page.getByText('Saqlanganlar').click();await expect(page.getByText('1. Nutq tovushlari')).toBeVisible()
})
test('mashqda izoh',async({page})=>{
 await page.goto('/#practice/diagnostic');await page.getByRole('button',{name:/Undosh/}).click();await page.getByText('Tekshirish').click();await expect(page.getByRole('status')).toContainText('Unli');await page.getByText('Keyingi savol').click()
})
test('tahlil',async({page})=>{
 await page.goto('/#tools');await page.getByLabel('Javob').fill('daraxt + lar + imiz');await page.getByText('Tekshirish').click();await expect(page.getByText('To‘g‘ri!',{exact:false})).toBeVisible()
})
test('kutubxona',async({page})=>{
 await page.goto('/#books');await page.getByText('Dahshat',{exact:true}).click();await expect(page.getByText('Unsin, Olimbek dodxo, Nodirmohbegim')).toBeVisible()
})
test('esse qoralamasi va taymer',async({page})=>{
 await page.goto('/#essay');await page.getByLabel('Esse matni').fill('O‘zbekcha so‘z.');await page.getByText('Taymerni boshlash').click();await page.reload();await expect(page.getByText('2 ta so‘z')).toBeVisible();await expect(page.getByText('Taymerni bekor qilish')).toBeVisible()
})
