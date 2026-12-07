# Sources of the UX-principles analysis: what was checked, and how far

Record for [../UX_PRINCIPLES_FEASIBILITY.md](../UX_PRINCIPLES_FEASIBILITY.md), 7 Dec 2026.

## Method

Two web-research assistants (AI-013 in `data/contributions.json`) each got a list of references and content claims written from memory by the assistant that wrote the analysis (AI-012), with the task to confirm or correct them at primary records and to answer "could not check" where that was the case. They worked read-only and sent no personal details. The analysis was then written from their reports, and every quotation in it was compared with the reports once more.

- Bibliographic data: the Crossref REST API, `https://api.crossref.org/works/<DOI>`, for every item with a DOI. All 60 DOIs on the two lists resolved to the stated title and authors. The 55 of them that the analysis cites were then fetched a second time by the writing assistant, and their entries in `BIBLIOGRAPHY.bib` were generated from those records: authors, venue, volume, issue, pages and year are the record's, and every title matched the record word for word.
- Titles of the cited web pages were read from the pages themselves.
- Content: the page or text named in the table. Abstracts came from the publisher's record as served by Crossref, OpenAlex, Europe PMC or Semantic Scholar. ACM, Elsevier, ISO and JSTOR pages refused automated reading; the blocks were not worked around.
- Reading levels: **record** (bibliographic record only, content not read), **abstract**, **text** (the paper or page itself), **summary** (a third party's account, named).

What this record cannot show: that a paper's claim holds, that an abstract represents its paper, or that no later work corrects it. No retraction check was made. The assistants' reports were not checked by a person.

## Per source

| Key | Level | Read at | Note |
| --- | --- | --- | --- |
| fitts1954information | record | Crossref | |
| mackenzie1992fitts | text | author's page, yorku.ca/mack/hci1992.html | equation 10 is the Shannon formulation; the paper cites the author's 1989 work for the argument, which was not checked |
| mackenzie1992extending | abstract | OpenAlex | "two alternative interpretations" of target width; which one is recommended is not in the abstract |
| soukoreff2004towards | record | Crossref | |
| bi2013ffitts | text | research.google.com/pubs/archive/41645.pdf | |
| hick1952rate, hyman1953stimulus | record | Crossref | the formulas in the analysis are those read in Cockburn et al. 2007 and Landauer and Nachbar 1985 |
| cockburn2007predictive | text | grouplab.cpsc.ucalgary.ca, PDF of the paper | |
| liu2020relevant | abstract | researchportal.ip-paris.fr; Semantic Scholar | paper body not reachable |
| landauer1985selection | abstract | OpenAlex | |
| iyengar2000choice | record | Crossref | |
| scheibehenne2010can | abstract | edoc.unibas.ch/48789 (repository copy) | 63 conditions from 50 experiments, N = 5,036 |
| miller1956magical | record | Crossref | full title has the subtitle "Some limits on our capacity for processing information" |
| cowan2001magical | abstract | Europe PMC | |
| doherty1982economic | text of a scan (OCR) | archive.computerhistory.org/resources/access/text/2024/03/102751398-05-01-acc.pdf | second author is Thadhani, not "Thadani". That the scan is IBM form GE20-0752-00 is inferred from a matching figure caption in Wayback captures of IBM's former web edition; the scan shows no form number. "400 ms" does not occur in the OCR text; charts not inspected |
| miller1968response | record | Crossref | first page 267; full text not reachable |
| card1991information | text | PDF of the paper on a course page (berkeley.edu) | Table 3: 0.1 s, 1 s, 10 s |
| nielsen1993response | text | nngroup.com/articles/response-times-3-important-limits/ | page dated 1 Jan 1993, updated later; names neither Doherty nor 400 ms |
| google2026inp, google2026cls, google2026rail | text | web.dev/articles/inp, /cls, /rail | undated pages as read on 7 Dec 2026. The RAIL page itself says Core Web Vitals is the recommended approach |
| wertheimer1923untersuchungen | record | already in the bibliography | |
| kubovy1995grouping | record | Crossref | |
| kubovy1998lawfulness | abstract | Europe PMC | a reanalysis of the 1995 data; the term "pure distance law" is not in the abstract and is not used in the analysis |
| kubovy2008whole | abstract | OpenAlex | the scale on which the sum holds is not stated in the abstract |
| palmer1992common | record | Crossref | |
| wagemans2012century | abstract | Crossref | |
| itti1998model | record | Crossref | |
| leiva2020understanding | abstract, summary | arXiv 2101.09176 and search summaries | Crossref lists eight authors, arXiv seven |
| carroll1984training | record | Crossref | |
| nielsen2006progressive | text | nngroup.com/articles/progressive-disclosure/ | 3 Dec 2006 |
| nielsen1994enhancing | record | Crossref | |
| nielsen1994ten | text | nngroup.com/articles/ten-usability-heuristics/ | first published 24 Apr 1994, last reviewed 30 Jan 2024 |
| vonrestorff1933wirkung | record | Crossref | |
| hunt1995subtlety | abstract | Crossref | |
| kahneman1993when, redelmeier1996patients | record | Crossref | described in the analysis by their titles |
| cockburn2015examining | abstract | OpenAlex | effect only with peak and end manipulated together |
| hull1932goal, kivetz2006goal, nunes2006endowed | record | Crossref | described by their titles |
| conrad2010impact | abstract | Semantic Scholar | |
| villar2013where | abstract | OpenAlex | 32 randomised experiments |
| murdock1962serial, glanzer1966two | record | Crossref | |
| murphy2006primacy | abstract | OpenAlex | |
| teslercomplexity | text | nomodes.com/Larry_Tesler_Consulting/Complexity_Law.html | undated page |
| saffer2006tesler | text | Wayback capture of 16 Dec 2011 of designingforinteraction.com/tesler.html | the print editions of the book were not checked |
| postel1980rfc761 | text | rfc-editor.org/rfc/rfc761.txt | section 2.10 |
| braden1989rfc1122 | text | rfc-editor.org/rfc/rfc1122.txt | section 1.2.2; the RFC attributes the principle to the IP specification |
| thomson2023rfc9413 | text | rfc-editor.org | IAB, informational |
| kurosu1995apparent, tractinsky1997aesthetics | record | Crossref | |
| hassenzahl2010inference | summary | the abstract as reproduced on a third-party blog | publisher page refused; treat the quotation as secondhand |
| tuch2012beautiful | summary | a blog post by the authors' group at research.google and search excerpts | publisher abstract not read |
| tuch2012role | summary | research.google publication page, paraphrased by the fetch tool | publisher abstract not read |
| roth2010mental | abstract | OpenAlex | |
| lindgaard2006attention | abstract | OpenAlex | |
| reber2004processing | abstract | OpenAlex | |
| nielsen2000end | text | nngroup.com/articles/end-of-web-design/ | the page shows 22 July 2000, its metadata 23 July; no study is cited |
| hornbaek2007meta | abstract | OpenAlex | .247 ± .059, .196 ± .064, .164 ± .062 |
| sauro2005method | abstract | OpenAlex | the concrete metrics are not in the abstract |
| card1980keystroke | text of a scan (OCR) | iiif.library.cmu.edu, Newell papers | Figure 1 is garbled by the OCR in its column order; the operator times follow the order of the descriptions |
| lehr1992sixteen | abstract | Crossref | the abstract names 80 percent power and a two-tailed 5 percent test; it does not write the formula. The analysis derives the factor itself |
| kohavi2014seven | text | a mirror of the authors' PDF | |
| todi2021adapting | abstract | OpenAlex | |
| oulasvirta2018aalto | abstract | OpenAlex | |
| gajos2008predictability, findlater2008impact | abstract | OpenAlex | in the bibliography since 6 Dec 2026 as records; the abstracts were read now |
| parhi2006target | abstract | OpenAlex | 9.2 mm and 9.6 mm are the recommendations; the comparison signs in the served abstract were garbled |
| mathur2019dark | abstract | Crossref; Princeton publication page for the article number | |
| bund2021tdddg | text | gesetze-im-internet.de/ttdsg/__25.html | page status: last amended 30 Nov 2026; whether that amendment touched § 25 was not checked |
| w3c2024wcag22 | text | w3.org/TR/WCAG22/ | success criteria 2.5.8, 2.5.5 and 1.4.3 read now |

Twelve further works are cited from the existing bibliography and were not checked again: bradley1952rank, thurstone1927law, gajos2004supple, gajos2005preference, gajos2010supple, oulasvirta2020combinatorial, reinecke2013predicting, miniukovich2015computation, rosenholtz2007measuring, tractinsky2000beautiful, luera2025mllm, peng2025designpref. Their notes in `BIBLIOGRAPHY.bib` say how they were verified on 6 Dec 2026; what the analysis says about them is taken from [../STATE_OF_THE_ART.md](../STATE_OF_THE_ART.md).

## Corrections to what was first written from memory

1. "Doherty and Thadani" is Doherty and Thadhani; the form number in IBM's web edition is GE20-0752-00.
2. The 400 ms of the "Doherty threshold" could not be found at the source. The analysis says so and uses no such number.
3. Hassenzahl and Monk do not report a direct link from beauty to usability but one mediated by overall goodness.
4. Tuch et al. found the effect running from usability to aesthetics.
5. Cockburn, Quinn and Gutwin found a peak–end effect only when peak and end were manipulated together.
6. Villar, Callegaro and Yang found no significant help from constant progress indicators.
7. The exponential distance result of 1998 is a reanalysis of the 1995 data.
8. Nielsen's page on Jakob's law shows 22 July 2000.

## Could not be checked, and therefore not used

- The definition of usability in ISO 9241-11:2018. The pages of ISO and of resellers refused automated reading; only the scope was seen.
- A primary source for "recognition is easier than recall". The record of Postman, Jenkins and Postman 1948 (American Journal of Psychology 61(4), from page 511, DOI 10.2307/1418315) exists, but its content could not be read, and a secondhand account suggests more qualified findings. No source is cited for the memory finding.
- Which definition of target width MacKenzie and Buxton recommend.
- The contents of all sources marked **record**.

## Not cited although checked

Harrison, Amento, Kuznetsov and Bell 2007, "Rethinking the progress bar" (UIST '07, DOI 10.1145/1294211.1294231): record and abstract confirmed, not needed in the analysis.
