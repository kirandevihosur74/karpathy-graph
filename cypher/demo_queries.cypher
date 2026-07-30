// Demo queries against the video-context-graph schema (Entity/Topic/Segment/Claim/Analogy).
// Hardcoded fallbacks for the live demo if NL->Cypher gets flaky on stage.

// A. Concept evolution — "How did Software 2.0 become Software 3.0?"
MATCH path=(a:Entity)-[:EVOLVED_FROM*1..3]->(b:Entity)
WHERE a.name CONTAINS "Software"
RETURN path;

// B. Reused analogies across videos — "ghosts not animals" in two videos is the wow moment
MATCH (a:Analogy)-[:STATED_IN]->(s:Segment)<-[:HAS_SEGMENT]-(v:Video)
RETURN a.name, collect(DISTINCT v.title) AS appears_in, count(DISTINCT v) AS times
ORDER BY times DESC;

// C. View drift over time — "How did his stance on AGI timelines change?"
MATCH (p:Entity {key:"andrej karpathy"})-[:MAKES]->(cl:Claim)-[:ABOUT]->(c:Entity)
WHERE toLower(c.name) CONTAINS "agi"
RETURN cl.date, cl.stance, cl.text ORDER BY cl.date;

// D. Auto-found contradictions (the headline)
MATCH (c1:Claim)-[r:CONTRADICTS]->(c2:Claim)
OPTIONAL MATCH (c1)-[:ABOUT]->(con:Entity)
RETURN con.name AS concept, c2.date AS earlier, c2.text AS earlier_claim,
       c1.date AS later, c1.text AS later_claim, r.summary AS what_changed;

// E. Clip receipt for a claim — timestamp + video for playback
MATCH (cl:Claim)-[:STATED_IN]->(s:Segment)<-[:HAS_SEGMENT]-(v:Video)
WHERE cl.id = $claim_id
RETURN v.title, v.url, s.start_sec, s.end_sec, cl.text;
