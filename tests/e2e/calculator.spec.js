const { test, expect } = require('@playwright/test');

const url = process.env.BASE_URL || 'http://localhost:8080';

const scenarios = [
    { systolic: 80, diastolic: 50, category: /Low Blood Pressure/i },
    { systolic: 100, diastolic: 60, category: /Ideal Blood Pressure/i },
    { systolic: 125, diastolic: 85, category: /Pre.High Blood Pressure/i },
    { systolic: 150, diastolic: 95, category: /High Blood Pressure/i }
];

for (const scenario of scenarios) {
    test(`Calculate ${scenario.systolic}/${scenario.diastolic}`, async ({ page }) => {
        await page.goto(url);

        await page.locator('#BP_Systolic').fill(String(scenario.systolic));
        await page.locator('#BP_Diastolic').fill(String(scenario.diastolic));

        await page.getByRole('button', { name: 'Submit', exact: true }).click();

        await expect(page.getByText(
            `Result: ${scenario.systolic}/${scenario.diastolic} mmHg`,
            { exact: true }
        )).toBeVisible();

        await expect(page.getByText(
            scenario.category
        )).toBeVisible();

        await expect(page.locator('#systolic-marker')).toBeVisible();
        await expect(page.locator('#diastolic-marker')).toBeVisible();
    });
}

test('Reject invalid blood pressure readings', async ({ page }) => {
    await page.goto(url);

    await page.locator('#BP_Systolic').fill('90');
    await page.locator('#BP_Diastolic').fill('90');

    await page.getByRole('button', { name: 'Submit', exact: true }).click();

    await expect(page.getByText(
        'Systolic must be greater than Diastolic',
        { exact: true }
    )).toBeVisible();

    await expect(page.locator('#systolic-marker')).toHaveCount(0);
});