"""Bounded state checks via Playwright's direct evaluate command.
wait_for_function uses page eval on some Chrome releases, blocked by Hub CSP.
"""
def eventually(page, predicate, attempts=160):
    for _ in range(attempts):
        if page.evaluate(predicate):
            return
        page.wait_for_timeout(50)
    raise AssertionError('Condition did not become true: '+predicate)
