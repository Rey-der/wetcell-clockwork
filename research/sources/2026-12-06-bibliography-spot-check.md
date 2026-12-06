# Bibliography spot check, 6 Dec 2026

## Method

Twenty of the 163 entries in `research/BIBLIOGRAPHY.bib` were checked. The keys were drawn by a seeded shuffle (seed 1619) and checked as given, with none swapped. For each entry I read the BibTeX fields and compared every field with a primary record opened on 6 Dec 2026. Journal and proceedings DOIs were looked up in the Crossref REST API (`https://api.crossref.org/works/<doi>`). Preprints were looked up in the arXiv API (`https://export.arxiv.org/api/query?id_list=<id>`), including the author list, title and the comment/journal-reference fields. The one GitHub repository was checked through `https://api.github.com/repos/trys/utopia-core`. The three web items (Smashing Magazine, zeldman.com, Smithsonian Libraries) were read on the publisher's own page. "Matches" means every field the bib entry gives agrees with the record. Fields the bib omits (volume, pages, issue) are listed as "omitted", because they are not errors but could be added. Where an arXiv paper was later published, I accepted the bib's venue if the arXiv comment or journal reference states it.

## Results

| key | record used | result | exact differences found |
|---|---|---|---|
| rosenholtz2007measuring | https://api.crossref.org/works/10.1167/7.2.17 | matches | None. Authors, title, Journal of Vision 7(2), article 17, 2007 all agree. |
| gilyead2021utopia | https://www.smashingmagazine.com/2021/04/designing-developing-fluid-type-space-scales/ | matches | None. Byline "James Gilyead & Trys Mudford", title and date 1 Apr 2021 agree. |
| trys2024utopiacore | https://api.github.com/repos/trys/utopia-core | matches | None. Repo trys/utopia-core, description "The calculations behind Utopia.fyi", created 2024-01-17, last push 2024-09-19, license null (none declared). |
| takagi2001interactive | https://api.crossref.org/works/10.1109/5.949485 | matches | No conflicts. Omitted: volume 89, issue 9, pages 1275--1296. |
| jung2025uibench | https://export.arxiv.org/api/query?id_list=2508.20410 | matches | None. Three authors (Jung, Garcinuno, Mateega), title and ID agree. |
| groth2015efficiency | https://api.crossref.org/works/10.1007/s40558-015-0041-0 | matches (note) | Year: bib 2015 is the online-first date (2015-11-27); the print issue is 16(2), June 2016. Omitted: volume 16, issue 2, pages 201--228. Authors, title and journal agree. |
| shi2025layoutcot | https://export.arxiv.org/api/query?id_list=2504.10829 | matches | None. First four authors and title agree (record has 5 authors; bib uses "others"). |
| xiao2024interaction2code | https://export.arxiv.org/api/query?id_list=2411.03292 | matches (note) | None in the fields given. The record says the paper appeared at ASE 2025 (DOI 10.1109/ASE63991.2025.00028); the bib cites the 2024 arXiv preprint as `@misc`, which is consistent. |
| dou2019webthetics | https://api.crossref.org/works/10.1016/j.ijhcs.2018.11.006 | matches | None. Authors, title, IJHCS 124, pp. 56--66, 2019 agree. |
| tuch2009visual | https://api.crossref.org/works/10.1016/j.ijhcs.2009.04.002 | matches | No conflicts. Omitted: volume 67, issue 9, pages 703--715. Authors, title and journal agree. |
| ye2020penrose | https://api.crossref.org/works/10.1145/3386569.3392375 | matches | None. The Crossref title is "Penrose" with subtitle "from mathematical notation to beautiful diagrams", which the bib joins. ACM TOG 39(4), 2020 agree. Authors in order (K. Ye, W. Ni, M. Krieger, D. Ma'ayan, J. Wise, J. Aldrich, J. Sunshine, K. Crane) agree. |
| thurstone1927law | https://api.crossref.org/works/10.1037/h0070288 | matches | None. Psychological Review 34(4), 273--286, 1927 agree. |
| si2025design2code | https://export.arxiv.org/api/query?id_list=2403.03163 | matches | None. All six authors in order, title, and comment "NAACL 2025" agree. |
| zeldman2018intrinsic | https://zeldman.com/2018/05/02/transcript-intrinsic-web-design-with-jen-simmons-the-big-web-show/ | matches (note) | Title and date (2 May 2018) agree. The page has no author byline; Zeldman (host) and Jen Simmons (guest) are the interview participants, so listing both as authors is an interpretation, not a record field. |
| lee2020neural | https://api.crossref.org/works/10.1007/978-3-030-58580-8_29 | matches | No conflicts. Record has 7 authors; the first four match, the bib uses "others". Omitted: pages 491--506. |
| li2024sketch2code | https://export.arxiv.org/api/query?id_list=2410.16232 | matches | None. Three authors (Li, Zhang, Yang), title and ID agree. |
| sutherland1963sketchpad | https://api.crossref.org/works/10.1145/1461551.1461591 | matches | None. Crossref gives "Ivan E. Sutherland", proceedings of the 1963 AFIPS Spring Joint Computer Conference (event number 23, Detroit). Record lists only the first page (329); the bib gives none. |
| wan2025dcgen | https://export.arxiv.org/api/query?id_list=2406.16386 | matches | None. First four authors and title agree (record has 7 authors). Comment "Accepted by FSE 2025" and DOI 10.1145/3729364. |
| kepler1619harmonices | https://library.si.edu/digital-library/book/ioanniskepplerih00kepl | matches (note) | Imprint "sumptibus Godofredi Tampachii ..., excudebat Ioannes Plancus" and 1619 agree. The record title is "Ioannis Keppleri Harmonices mundi libri V" (bib: "Harmonices Mundi libri V", capitalisation only). The record also lists Ptolemy and Robert Fludd as creators; the bib names only Kepler. No place of publication is shown on the record. |
| ma2024eureka | https://export.arxiv.org/api/query?id_list=2310.12931 | matches | None. First four authors (Ma, Liang, Wang, Huang) and title agree (record has 9 authors); comment "ICLR 2024". |

## Tally

- Matches: 20 (of which 5 carry a note: groth2015efficiency, xiao2024interaction2code, zeldman2018intrinsic, kepler1619harmonices, plus omitted-field remarks on several)
- Differs: 0
- Could not check: 0

## Differences and corrected values

No field in any of the 20 entries conflicts with its primary record. Optional completions and notes, with the value as the record shows it:

- groth2015efficiency: year. The article is volume 16, issue 2 (June 2016); first published online 27 Nov 2015. Pages 201--228. The bib's 2015 is defensible as the online date.
- takagi2001interactive: volume 89, number 9, pages 1275--1296 (omitted in bib).
- tuch2009visual: volume 67, number 9, pages 703--715 (omitted in bib).
- lee2020neural: pages 491--506 (omitted in bib).
- zeldman2018intrinsic: the page has no byline; the authors field names the two participants.
- kepler1619harmonices: record title "Ioannis Keppleri Harmonices mundi libri V"; additional creators Ptolemy and Robert Fludd on the record.
