import unittest
from concurrent.futures import ThreadPoolExecutor

from fastapi.testclient import TestClient

from api.verify import app, inspect


class Verification(unittest.TestCase):
    def send(self, scenario, **changes):
        body = dict(scenario=scenario, repo="web", title="Review onboarding")
        return TestClient(app).post("/api/verify", json={**body, **changes})

    def test_timeout_after_commit(self):
        response = self.send("timeout")
        self.assertEqual(response.headers["cache-control"], "no-store")
        result = response.json()
        blind, checked = result["blind"], result["checked"]
        self.assertEqual(blind["verdict"], "duplicate")
        self.assertEqual([r["id"] for r in blind["rows"]], [1, 2])
        self.assertEqual(blind["attempts"], 2)
        self.assertEqual(checked["attempts"], 1)
        self.assertEqual(checked["verdict"], "verified")
        self.assertEqual(checked["rows"], [{"id": 1, **result["intent"]}])

    def test_delayed_read(self):
        result = self.send("delayed").json()["checked"]
        self.assertEqual(result["trace"][1:], ["Read 1 · 0 visible", "Read 2 · 1 visible"])
        self.assertEqual(result["verdict"], "verified")
        self.assertEqual(result["attempts"], 1)

    def test_missing_is_not_failure_or_permission_to_retry(self):
        result = self.send("missing").json()["checked"]
        self.assertEqual((result["verdict"], result["attempts"], result["rows"]),
                         ("unresolved", 1, []))

    def test_routing(self):
        for repo in ("api", "web"):
            result = self.send("wrong", repo=repo).json()["checked"]
            self.assertEqual(result["verdict"], "wrong_repository")
            self.assertNotEqual(result["rows"][0]["repo"], repo)

    def test_partial(self):
        result = self.send("partial").json()["checked"]
        self.assertEqual(result["rows"][0]["title"], "")
        self.assertEqual(result["verdict"], "title_mismatch")

    def test_round_trip(self):
        title = "JC’s test < & > ' ; --"
        result = self.send("ok", title=title).json()["checked"]
        self.assertEqual(result["rows"][0]["title"], title)
        self.assertEqual(result["verdict"], "verified")

    def test_correlation(self):
        task = dict(request_key="a", repo="web", title="Review")
        other = dict(task, request_key="b")
        self.assertEqual(inspect(task, [other]), "unresolved")
        self.assertEqual(inspect(task, [task, other]), "verified")
        self.assertEqual(inspect(task, [dict(task, title="Other")]), "title_mismatch")
        self.assertEqual(inspect(task, [dict(task, repo="api"), task]), "duplicate")

    def test_validation(self):
        for change in ({"title":" "}, {"title":"a"*81}, {"repo":"other"}, {"extra":1}):
            self.assertEqual(self.send("ok", **change).status_code, 422)
        self.assertEqual(self.send("unknown").status_code, 422)

    def test_parallel_runs_are_isolated(self):
        with ThreadPoolExecutor(max_workers=4) as pool:
            runs = list(pool.map(lambda i: self.send("ok", title=str(i)).json(), range(8)))
        self.assertEqual(len({r["intent"]["request_key"] for r in runs}), 8)
        for i, run in enumerate(runs):
            self.assertEqual(run["checked"]["rows"], [dict(run["intent"], id=1)])
            self.assertEqual(run["intent"]["title"], str(i))
