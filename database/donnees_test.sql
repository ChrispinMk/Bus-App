--
-- PostgreSQL database dump
--


-- Dumped from database version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: SequelizeMeta; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."SequelizeMeta" VALUES ('20261217000001-schema-initial.cjs');


--
-- Data for Name: lines; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.lines VALUES (2, 'L2', 'Bujumbura - Ngozi', 100.00, '2026-12-17 09:54:16.002992+00', '2026-12-17 09:54:16.002992+00');
INSERT INTO public.lines VALUES (3, 'L3', 'Bujumbura - Nyanza-Lac', 90.00, '2026-12-17 09:54:16.002992+00', '2026-12-17 09:54:16.002992+00');
INSERT INTO public.lines VALUES (4, 'L4', 'Gitega - Bujumbura', 100.00, '2026-12-17 09:54:16.002992+00', '2026-12-17 09:54:16.002992+00');
INSERT INTO public.lines VALUES (1, 'L1', 'Bujumbura - Gitega', 100.00, '2026-12-17 09:54:16.002992+00', '2026-12-17 09:54:32.209+00');


--
-- Data for Name: stations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.stations VALUES (1, 'Gare de Bujumbura', 'Bujumbura', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (2, 'Gare de Bugarama', 'Bugarama', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (3, 'Gare de Muramvya', 'Muramvya', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (4, 'Gare de Gitega', 'Gitega', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (5, 'Gare de Kayanza', 'Kayanza', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (6, 'Gare de Ngozi', 'Ngozi', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (7, 'Gare de Rumonge', 'Rumonge', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');
INSERT INTO public.stations VALUES (8, 'Gare de Nyanza-Lac', 'Nyanza-Lac', NULL, '2026-12-17 09:54:16.0017+00', '2026-12-17 09:54:16.0017+00');


--
-- Data for Name: line_stops; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.line_stops VALUES (1, 1, 1, 1, 0.0, 0, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (2, 1, 2, 2, 35.0, 60, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (3, 1, 3, 3, 52.0, 85, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (4, 1, 4, 4, 100.0, 150, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (5, 2, 1, 1, 0.0, 0, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (6, 2, 2, 2, 35.0, 60, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (7, 2, 5, 3, 95.0, 140, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (8, 2, 6, 4, 125.0, 180, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (9, 3, 1, 1, 0.0, 0, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (10, 3, 7, 2, 75.0, 90, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (11, 3, 8, 3, 150.0, 180, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (12, 4, 4, 1, 0.0, 0, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (13, 4, 3, 2, 48.0, 65, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (14, 4, 2, 3, 65.0, 90, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');
INSERT INTO public.line_stops VALUES (15, 4, 1, 4, 100.0, 150, '2026-12-17 09:54:16.004471+00', '2026-12-17 09:54:16.004471+00');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users VALUES (1, 'Administrateur', 'admin@busapp.bi', '$2b$12$SRlvrmgTgOOKHvmOaCNPf.dR.2o0IN4R6Kg9RrHb3soZ4qivkG85O', 'admin', 0, '2026-12-17 09:54:15.997696+00', '2026-12-17 09:54:15.997696+00');
INSERT INTO public.users VALUES (2, 'Ali Niyonzima', 'ali@busapp.bi', '$2b$12$hMNVEw.mheS16JjQZc1/Du34SebKjl1iYwY96nm6YcaNOvGq3qEMG', 'user', 0, '2026-12-17 09:54:15.997696+00', '2026-12-17 09:54:15.997696+00');
INSERT INTO public.users VALUES (3, 'Marie Irakoze', 'marie@busapp.bi', '$2b$12$FyVDpOSTA9vJ6ByfEUTd0.uv931KWv.2FrMCgqSm/WFWU5Zv7zOcq', 'user', 1, '2026-12-17 09:54:15.997696+00', '2026-12-17 09:54:26.327+00');


--
-- Data for Name: passengers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.passengers VALUES (1, 2, 'Ali Niyonzima', '+257 79 000 001', '2026-12-17 09:54:15.999687+00', '2026-12-17 09:54:15.999687+00');
INSERT INTO public.passengers VALUES (2, 3, 'Marie Irakoze', '+257 79 000 002', '2026-12-17 09:54:15.999687+00', '2026-12-17 09:54:15.999687+00');
INSERT INTO public.passengers VALUES (3, 3, 'Claudine Uwimana', NULL, '2026-12-17 09:54:26.262+00', '2026-12-17 09:54:26.262+00');


--
-- Data for Name: vehicles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.vehicles VALUES (1, 'A1234B', 'Toyota Coaster', 30, '2026-12-17 09:54:16.006717+00', '2026-12-17 09:54:16.006717+00');
INSERT INTO public.vehicles VALUES (2, 'C5678D', 'Yutong ZK6122', 50, '2026-12-17 09:54:16.006717+00', '2026-12-17 09:54:16.006717+00');
INSERT INTO public.vehicles VALUES (3, 'E9012F', 'Toyota Hiace', 18, '2026-12-17 09:54:16.006717+00', '2026-12-17 09:54:16.006717+00');
INSERT INTO public.vehicles VALUES (4, 'G3456H', 'Toyota Coaster', 30, '2026-12-17 09:54:16.006717+00', '2026-12-17 09:54:16.006717+00');


--
-- Data for Name: trips; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.trips VALUES (1, 1, 1, '2026-12-18 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (2, 2, 2, '2026-12-18 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (3, 3, 3, '2026-12-18 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (4, 4, 4, '2026-12-18 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (5, 1, 1, '2026-12-18 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (6, 1, 1, '2026-12-19 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (7, 2, 2, '2026-12-19 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (8, 3, 3, '2026-12-19 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (9, 4, 4, '2026-12-19 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (10, 1, 1, '2026-12-19 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (11, 1, 1, '2026-12-20 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (12, 2, 2, '2026-12-20 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (13, 3, 3, '2026-12-20 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (14, 4, 4, '2026-12-20 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (15, 1, 1, '2026-12-20 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (16, 1, 1, '2026-12-21 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (17, 2, 2, '2026-12-21 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (18, 3, 3, '2026-12-21 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (19, 4, 4, '2026-12-21 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (20, 1, 1, '2026-12-21 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (21, 1, 1, '2026-12-22 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (22, 2, 2, '2026-12-22 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (23, 3, 3, '2026-12-22 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (24, 4, 4, '2026-12-22 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (25, 1, 1, '2026-12-22 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (26, 1, 1, '2026-12-23 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (27, 2, 2, '2026-12-23 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (28, 3, 3, '2026-12-23 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (29, 4, 4, '2026-12-23 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (30, 1, 1, '2026-12-23 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (31, 1, 1, '2026-12-24 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (32, 2, 2, '2026-12-24 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (33, 3, 3, '2026-12-24 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (34, 4, 4, '2026-12-24 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (35, 1, 1, '2026-12-24 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (36, 1, 1, '2026-12-25 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (37, 2, 2, '2026-12-25 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (38, 3, 3, '2026-12-25 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (39, 4, 4, '2026-12-25 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (40, 1, 1, '2026-12-25 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (41, 1, 1, '2026-12-26 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (42, 2, 2, '2026-12-26 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (43, 3, 3, '2026-12-26 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (44, 4, 4, '2026-12-26 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (45, 1, 1, '2026-12-26 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (46, 1, 1, '2026-12-27 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (47, 2, 2, '2026-12-27 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (48, 3, 3, '2026-12-27 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (49, 4, 4, '2026-12-27 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (50, 1, 1, '2026-12-27 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (51, 1, 1, '2026-12-28 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (52, 2, 2, '2026-12-28 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (53, 3, 3, '2026-12-28 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (54, 4, 4, '2026-12-28 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (55, 1, 1, '2026-12-28 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (56, 1, 1, '2026-12-29 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (57, 2, 2, '2026-12-29 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (58, 3, 3, '2026-12-29 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (59, 4, 4, '2026-12-29 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (60, 1, 1, '2026-12-29 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (61, 1, 1, '2026-12-30 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (62, 2, 2, '2026-12-30 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (63, 3, 3, '2026-12-30 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (64, 4, 4, '2026-12-30 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (65, 1, 1, '2026-12-30 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (66, 1, 1, '2026-12-31 05:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (67, 2, 2, '2026-12-31 06:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (68, 3, 3, '2026-12-31 07:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (69, 4, 4, '2026-12-31 11:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (70, 1, 1, '2026-12-31 12:00:00+00', 'scheduled', '2026-12-17 09:54:16.011215+00', '2026-12-17 09:54:16.011215+00');
INSERT INTO public.trips VALUES (71, 1, 1, '2027-03-01 05:00:00+00', 'scheduled', '2026-12-17 09:54:32.566+00', '2026-12-17 09:54:32.566+00');


--
-- Data for Name: reservations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.reservations VALUES (1, 2, 1, 1, 4, 10000.00, 'confirmed', '2026-12-17 09:54:16.01353+00', '2026-12-17 09:54:16.01353+00');
INSERT INTO public.reservations VALUES (2, 3, 1, 1, 4, 10000.00, 'cancelled', '2026-12-17 09:54:25.045+00', '2026-12-17 09:54:26.049+00');


--
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.tickets VALUES (1, 1, 1, 1, 5, 'BUS-2026-000001', 'active', '2026-12-17 09:54:16.015277+00', '2026-12-17 09:54:16.015277+00');
INSERT INTO public.tickets VALUES (2, 2, 1, 2, 7, 'BUS-2026-000002', 'cancelled', '2026-12-17 09:54:25.05+00', '2026-12-17 09:54:26.046+00');


--
-- Name: line_stops_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.line_stops_id_seq', 15, true);


--
-- Name: lines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.lines_id_seq', 4, true);


--
-- Name: passengers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.passengers_id_seq', 3, true);


--
-- Name: reservations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservations_id_seq', 2, true);


--
-- Name: stations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stations_id_seq', 8, true);


--
-- Name: ticket_number_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ticket_number_seq', 2, true);


--
-- Name: tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.tickets_id_seq', 2, true);


--
-- Name: trips_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.trips_id_seq', 71, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 3, true);


--
-- Name: vehicles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vehicles_id_seq', 4, true);


--
-- PostgreSQL database dump complete
--


