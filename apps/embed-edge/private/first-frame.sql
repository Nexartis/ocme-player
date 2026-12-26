-- SPDX-License-Identifier: MIT
-- Private synthetic dev database only. No public embed migration or default grant.
-- Only the first-party authority may provision, withdraw or amend a decision.
CREATE TABLE frame_decisions (
  decision_id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL UNIQUE,
  event_id TEXT NOT NULL UNIQUE,
  environment TEXT NOT NULL CHECK (environment = 'dev'),
  stream TEXT NOT NULL CHECK (stream = 'test'),
  site_id TEXT NOT NULL,
  deployment_id TEXT NOT NULL,
  source_revision TEXT NOT NULL,
  app_build TEXT NOT NULL,
  player_build TEXT NOT NULL,
  player_origin TEXT NOT NULL,
  station_origin TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  surface TEXT NOT NULL CHECK (surface IN ('iframe', 'embed', 'sdk')),
  consent TEXT NOT NULL CHECK (consent IN ('unknown', 'granted', 'declined')),
  active_public INTEGER NOT NULL CHECK (active_public IN (0, 1)),
  station_authorized INTEGER NOT NULL CHECK (station_authorized IN (0, 1)),
  allow_readback INTEGER NOT NULL CHECK (allow_readback IN (0, 1)),
  issued_ms INTEGER NOT NULL,
  expires_ms INTEGER NOT NULL CHECK (expires_ms > issued_ms AND expires_ms - issued_ms <= 300000),
  revoked_ms INTEGER,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 2147483647),
  corrected_startup_ms INTEGER,
  CHECK ((revision = 1 AND corrected_startup_ms IS NULL) OR
         (revision > 1 AND corrected_startup_ms IS NOT NULL AND corrected_startup_ms BETWEEN 0 AND 120000))
) STRICT;

CREATE TABLE frame_receipts (
  attempt_id TEXT NOT NULL REFERENCES frame_decisions(attempt_id),
  revision INTEGER NOT NULL,
  receipt TEXT NOT NULL UNIQUE,
  event TEXT NOT NULL CHECK (json_valid(event)),
  PRIMARY KEY (attempt_id, revision)
) STRICT;

-- A withdrawn decision cannot be recycled. A new decision requires new IDs.
CREATE TRIGGER frame_decision_scope
BEFORE UPDATE OF decision_id, attempt_id, event_id, site_id, deployment_id, source_revision,
  app_build, player_build, player_origin, station_origin, channel_id, surface, issued_ms, expires_ms
ON frame_decisions
BEGIN
  SELECT RAISE(ABORT, 'immutable decision scope');
END;

CREATE TRIGGER frame_decision_lifecycle
BEFORE UPDATE ON frame_decisions
WHEN OLD.revoked_ms IS NOT NULL OR
  (OLD.consent <> 'granted' AND NEW.consent = 'granted') OR
  NEW.active_public > OLD.active_public OR NEW.station_authorized > OLD.station_authorized OR
  NEW.allow_readback > OLD.allow_readback OR
  ((NEW.revision <> OLD.revision OR NEW.corrected_startup_ms IS NOT OLD.corrected_startup_ms)
   AND (NEW.revision <> OLD.revision + 1 OR NOT EXISTS (
     SELECT 1 FROM frame_receipts WHERE attempt_id = OLD.attempt_id AND revision = OLD.revision
       AND round(unixepoch(json_extract(event, '$.occurredAt'), 'subsec') * 1000)
             - OLD.issued_ms >= NEW.corrected_startup_ms
   )))
BEGIN
  SELECT RAISE(ABORT, 'invalid decision transition');
END;
