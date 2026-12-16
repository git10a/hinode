CREATE TABLE IF NOT EXISTS seo_reviews (
    created TEXT NOT NULL,
    path TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('published','review','watch')),
    evidence TEXT NOT NULL,
    action TEXT NOT NULL,
    followup TEXT NOT NULL,
    PRIMARY KEY (created, path)
);
