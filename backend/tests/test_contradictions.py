import sys

sys.path.insert(0, ".")
sys.path.insert(0, "scripts")

from detect_contradictions import candidate_pairs  # noqa: E402


def _claim(id, video_id, date):
    return {"id": id, "video_id": video_id, "date": date, "text": id, "stance": "neutral"}


def test_same_video_pairs_excluded():
    claims = [_claim("a", "v1", "2022-01-01"), _claim("b", "v1", "2022-01-01"),
              _claim("c", "v2", "2025-01-01")]
    pairs = candidate_pairs(claims)
    assert len(pairs) == 2
    assert all(e["video_id"] != l["video_id"] for e, l in pairs)


def test_pairs_ordered_earlier_first():
    claims = [_claim("late", "v2", "2025-10-17"), _claim("early", "v1", "2022-10-29")]
    (early, late), = candidate_pairs(claims)
    assert early["id"] == "early" and late["id"] == "late"


def test_cap_respected():
    claims = [_claim(f"a{i}", "v1", "2022-01-01") for i in range(6)] + \
             [_claim(f"b{i}", "v2", "2025-01-01") for i in range(6)]
    assert len(candidate_pairs(claims, cap=10)) == 10


def test_missing_dates_do_not_crash():
    claims = [_claim("a", "v1", None), _claim("b", "v2", "2025-01-01")]
    assert len(candidate_pairs(claims)) == 1
