"""Actual default browser zoom in disposable profiles on local Chromium.
No host permissions or persistent profile. Requires the Hub on port 8137.
"""
import math
import json
import os
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

with TemporaryDirectory() as scratch, sync_playwright() as pw:
    for zoom in (2, 4):
        profile = Path(scratch) / str(zoom)
        default = profile / "Default"
        default.mkdir(parents=True)
        # Chromium stores zoom in logarithmic steps per storage partition.
        (default / "Preferences").write_text(json.dumps({
            "partition": {"default_zoom_level": {"x": math.log(zoom, 1.2)}}
        }))
        ctx = pw.chromium.launch_persistent_context(
            profile, executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
            viewport={"width": 1280, "height": 960}, reduced_motion="reduce"
        )
        p = ctx.pages[0]
        p.set_default_timeout(9000)
        p.goto("http://127.0.0.1:8137/")
        p.wait_for_selector("#teacherLanguage")

        def check(view):
            p.evaluate("document.fonts.ready")
            metrics = p.evaluate("[devicePixelRatio, innerWidth, document.documentElement.scrollWidth]")
            print(zoom, view, metrics)
            ratio, width, extent = metrics
            assert ratio == zoom and abs(width - 1280 / zoom) <= 1 and extent <= width + 1

        check("Library")
        p.locator('[data-view="Exam Studio"]').first.click()
        p.fill("#count", "4")
        p.click("#build")
        p.wait_for_selector(".exam-paper .question")
        p.click("#teacherLanguage")
        p.wait_for_selector("html[dir=rtl]")
        p.click("#blueprint")
        p.wait_for_selector("#weight0")
        check("RTL blueprint")
        p.click("#teacherLanguage")
        p.goto("http://127.0.0.1:8137/?phonics")
        expect(p.locator(".islet")).to_have_count(28)
        check("Map")
        p.focus('[data-world-ph="1"]')
        p.keyboard.press("Enter")
        expect(p.locator(".cardsPh button")).to_have_count(7)
        check("Lesson")
        ctx.close()
