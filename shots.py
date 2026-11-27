"""Take the four DealVerdict screenshots with Playwright (Chromium)."""
import sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8080"
OUT = "/home/hatch/workspace/make-fun/makefun-black-friday/screenshots"

SHOTS = [
    ("1-grid.jpg", "#/", 1280, 800, None, 0),
    ("2-filtered.jpg", "#/", 1280, 800, "audio", 0),
    ("3-deal.jpg", "#/deal/airpods-pro-3", 1280, 800, None, 0),
    ("4-phone.jpg", "#/", 390, 844, None, 300),
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, path, w, h, action, scroll in SHOTS:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(BASE + "/" + path, wait_until="networkidle")
        page.wait_for_timeout(600)
        if action == "audio":
            page.click("button.chip[data-category='Audio']")
            page.wait_for_timeout(400)
        if scroll:
            page.evaluate(f"window.scrollTo(0, {scroll})")
            page.wait_for_timeout(200)
        page.screenshot(path=f"{OUT}/{name}", type="jpeg", quality=82)
        print("shot", name, page.evaluate("document.querySelectorAll('.card').length"), "cards")
        page.close()
    browser.close()
print("done")
