"""Probe: can we read real product URLs off store search pages?"""
from playwright.sync_api import sync_playwright

TARGETS = [
    ("amazon", "https://www.amazon.com/s?k=Apple+AirPods+Pro+3", "a[href*='/dp/']"),
    ("bestbuy", "https://www.bestbuy.com/site/searchpage.jsp?st=Sony+WH-1000XM5", "a[href*='/site/']"),
    ("walmart", "https://www.walmart.com/search?q=Nintendo+Switch+2+Mario+Kart+World+bundle", "a[href*='/ip/']"),
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36")
    for name, url, sel in TARGETS:
        page = ctx.new_page()
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_timeout(4000)
            links = page.eval_on_selector_all(sel, "els => els.slice(0,3).map(e => e.href)")
            print(name, "->", links)
        except Exception as e:
            print(name, "ERROR", str(e)[:200])
        page.close()
    browser.close()
