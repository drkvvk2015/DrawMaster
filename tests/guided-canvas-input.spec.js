import { test, expect } from '@playwright/test';

async function openFirstLesson(page) {
  await page.goto('/');
  await page.locator('[data-lesson-id]').first().click();
  await expect(page.locator('#canvas')).toBeVisible();
}

async function canvasPoint(page, xRatio, yRatio) {
  return page.locator('#canvas').evaluate((el, [x, y]) => {
    const rect = el.getBoundingClientRect();
    return {
      clientX: rect.left + rect.width * x,
      clientY: rect.top + rect.height * y
    };
  }, [xRatio, yRatio]);
}

async function hasInkNear(page, xRatio, yRatio, radius = 4) {
  return page.locator('#canvas').evaluate((el, [x, y, r]) => {
    const ctx = el.getContext('2d');
    const px = Math.round(el.width * x);
    const py = Math.round(el.height * y);
    const minX = Math.max(0, px - r);
    const minY = Math.max(0, py - r);
    const w = Math.min(el.width - minX, r * 2 + 1);
    const h = Math.min(el.height - minY, r * 2 + 1);
    const data = ctx.getImageData(minX, minY, w, h).data;
    for (let i = 0; i < data.length; i += 4) {
      const red = data[i];
      const green = data[i + 1];
      const blue = data[i + 2];
      const alpha = data[i + 3];
      if (alpha > 0 && (red < 250 || green < 250 || blue < 250)) {
        return true;
      }
    }
    return false;
  }, [xRatio, yRatio, radius]);
}

test('touch pointer draws a continuous stroke', async ({ page }) => {
  await openFirstLesson(page);

  const start = await canvasPoint(page, 0.2, 0.2);
  const mid = await canvasPoint(page, 0.5, 0.5);
  const end = await canvasPoint(page, 0.8, 0.7);

  await page.dispatchEvent('#canvas', 'pointerdown', {
    pointerId: 7,
    pointerType: 'touch',
    clientX: start.clientX,
    clientY: start.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointermove', {
    pointerId: 7,
    pointerType: 'touch',
    clientX: mid.clientX,
    clientY: mid.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointerup', {
    pointerId: 7,
    pointerType: 'touch',
    clientX: end.clientX,
    clientY: end.clientY,
    buttons: 0,
    pressure: 0,
    isPrimary: true
  });

  await expect.poll(() => hasInkNear(page, 0.5, 0.5)).toBe(true);
});

test('pen single tap leaves a visible dot', async ({ page }) => {
  await openFirstLesson(page);
  const tap = await canvasPoint(page, 0.35, 0.4);

  await page.dispatchEvent('#canvas', 'pointerdown', {
    pointerId: 21,
    pointerType: 'pen',
    clientX: tap.clientX,
    clientY: tap.clientY,
    buttons: 1,
    pressure: 0.7,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointerup', {
    pointerId: 21,
    pointerType: 'pen',
    clientX: tap.clientX,
    clientY: tap.clientY,
    buttons: 0,
    pressure: 0,
    isPrimary: true
  });

  await expect.poll(() => hasInkNear(page, 0.35, 0.4)).toBe(true);
});

test('pointercancel ends the active stroke and ignores later moves', async ({ page }) => {
  await openFirstLesson(page);

  const start = await canvasPoint(page, 0.1, 0.85);
  const beforeCancel = await canvasPoint(page, 0.25, 0.78);
  const afterCancel = await canvasPoint(page, 0.9, 0.2);

  await page.dispatchEvent('#canvas', 'pointerdown', {
    pointerId: 55,
    pointerType: 'touch',
    clientX: start.clientX,
    clientY: start.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointermove', {
    pointerId: 55,
    pointerType: 'touch',
    clientX: beforeCancel.clientX,
    clientY: beforeCancel.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointercancel', {
    pointerId: 55,
    pointerType: 'touch',
    clientX: beforeCancel.clientX,
    clientY: beforeCancel.clientY,
    buttons: 0,
    pressure: 0,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointermove', {
    pointerId: 55,
    pointerType: 'touch',
    clientX: afterCancel.clientX,
    clientY: afterCancel.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });

  await expect.poll(() => hasInkNear(page, 0.25, 0.78)).toBe(true);
  await expect.poll(() => hasInkNear(page, 0.9, 0.2)).toBe(false);
});

test('drawing remains available after resize and lesson visibility transitions', async ({ page }) => {
  await openFirstLesson(page);

  const first = await canvasPoint(page, 0.45, 0.5);
  await page.dispatchEvent('#canvas', 'pointerdown', {
    pointerId: 90,
    pointerType: 'touch',
    clientX: first.clientX,
    clientY: first.clientY,
    buttons: 1,
    pressure: 0.5,
    isPrimary: true
  });
  await page.dispatchEvent('#canvas', 'pointerup', {
    pointerId: 90,
    pointerType: 'touch',
    clientX: first.clientX,
    clientY: first.clientY,
    buttons: 0,
    pressure: 0,
    isPrimary: true
  });

  await page.setViewportSize({ width: 900, height: 1100 });
  await page.locator('#lesson [data-home]').click();
  await page.locator('[data-lesson-id]').first().click();

  await expect.poll(() => hasInkNear(page, 0.45, 0.5)).toBe(true);
});
