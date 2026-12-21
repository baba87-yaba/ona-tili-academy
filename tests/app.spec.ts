import {test,expect} from '@playwright/test'
test('sozlamalar va mobil menyu',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/')
 await page.getByLabel('Menyu').click();await page.getByText('Sozlamalar',{exact:true}).click()
 await page.getByLabel('Ismingiz').fill('Zilola');await page.reload();await expect(page.getByLabel('Ismingiz')).toHaveValue('Zilola')
 await page.keyboard.press('Control+k');await expect(page.getByRole('dialog')).toBeVisible()
})
