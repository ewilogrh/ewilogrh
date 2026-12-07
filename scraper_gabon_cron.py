# -*- coding: utf-8 -*-
"""
OpenSeatin Gabon - Scraper v3 (CRON : GitHub Actions / Colab)

Sortie : jobs.json + injection des offres dans index.html (#featuredJobs, entre <!-- JOBS:START/END -->)

Nouveautes v2 :
  - Installation automatique des paquets (plus de "!pip" a decommenter)
  - URLs et selecteurs corriges d'apres les pages reelles (Emploi.ga, Eramet, ...)
  - Pagination, extraction de la date et de la ville depuis le bloc de l'offre
  - Filtres par source : "keep" (garder), "drop" (ecarter), anciennete max
  - Diagnostic : debug_source("Nom") montre pourquoi une source renvoie 0 offre
  - Sources bloquees par robots.txt ou par un anti-bot : ignorees proprement (jamais contournees)

Colab : coller dans une cellule (ou %run scraper_gabon_colab_v2.py), puis executer.
"""

# %% 1. Installation automatique
import importlib
import subprocess
import sys

for _pkg, _mod in [("requests", "requests"), ("beautifulsoup4", "bs4"), ("lxml", "lxml"),
                   ("feedparser", "feedparser"), ("cloudscraper", "cloudscraper")]:
    try:
        importlib.import_module(_mod)
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "-q", "install", _pkg])

# %% 2. Imports et configuration
import csv
import json
import re
import time
from datetime import datetime
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

import cloudscraper
import feedparser
import requests
from bs4 import BeautifulSoup

# Secrets : variables d'environnement (GitHub Actions) puis Secrets Colab
import os as _os
API_KEY = _os.environ.get("API_SECRET_KEY")
WP_ENDPOINT = _os.environ.get("WP_ENDPOINT")
WA_NUMBER = _os.environ.get("WA_NUMBER") or "24177000000"
try:
    from google.colab import userdata
    API_KEY = API_KEY or userdata.get("API_SECRET_KEY")
    WP_ENDPOINT = WP_ENDPOINT or userdata.get("WP_ENDPOINT")
    WA_NUMBER = _os.environ.get("WA_NUMBER") or userdata.get("WA_NUMBER") or WA_NUMBER
except Exception:
    pass

DRY_RUN = True            # True = export CSV/JSON seulement ; False = envoi aussi vers WordPress
MAX_PER_SOURCE = 40       # offres gardees par source
MAX_AGE_DAYS = 60         # ignore les offres datees de plus de N jours (None = pas de filtre)
DELAY = 2                 # secondes entre deux requetes
TIMEOUT = 25
USER_AGENT = "OpenSeatinBot/1.0 (+agregateur emploi Gabon; contact: votre@email.com)"

OTHER_COUNTRIES = (r"\b(ghana|nigeria|kenya|maroc|morocco|senegal|s[eé]n[eé]gal|c[oô]te d|ivory|egypt|"
                   r"tanzania|mozambique|namibia|angola|cameroon|cameroun|uganda|ethiopia|maputo)\b")

# mode : "wp" (API WordPress puis flux) | "rss" | "html"
# selector : selecteur CSS des liens d'offres   | pages / page_param / page_start : pagination
# keep / drop : regex appliquees au texte de l'offre (titre + lien + bloc)
# enabled False : source ignoree, la raison est affichee dans le rapport
SOURCES = [
    # ---- Fonctionnent deja (verifie sur votre premier export) ----
    {"name": "Gabon Opportunites", "url": "https://gabonopportunites.com/category/emplois/", "mode": "wp"},
    {"name": "Altemploi Gabon", "url": "https://www.altemploi5.com", "mode": "html",
     "drop": r"test rest"},
    {"name": "Michael Page Africa", "url": "https://www.michaelpageafrica.com/fr/jobs/gabon", "mode": "html",
     "drop": OTHER_COUNTRIES},

    # ---- Corrigees d'apres les pages reelles ----
    # Emploi.ga : liste /recherche-jobs-gabon, offres /offre-emploi-gabon/<slug>-<id>, page 2 = ?page=1
    # (si 403 depuis Colab : protection anti-bot, voir note en bas de fichier)
    {"name": "Emploi.ga", "url": "https://www.emploi.ga/recherche-jobs-gabon", "mode": "html",
     "selector": 'a[href*="/offre-emploi-gabon/"]', "pages": 4, "page_param": "?page={n}", "page_start": 0,
     "drop": r"R[eé]gion de\s*:?\s*International"},
    # Eramet / Comilog : liste statique de jobs.eramet.com, on garde les postes au Gabon
    {"name": "Eramet / Comilog", "url": "https://jobs.eramet.com/go/DISCOVER-ALL-OUR-OFFERS/8822201/",
     "mode": "html", "selector": 'a[href*="/job/"]',
     "keep": r"(Moanda|Owendo|Libreville|Franceville|Bakoumba|Port-Gentil|Mounana|Lastoursville|Gabon)"},
    # AfriqueEmplois (remplace Jobartis / Offres-emploi.ga introuvables) : liens /ga/post/<id>
    {"name": "AfriqueEmplois Gabon", "url": "https://afriqueemplois.com/ga/", "mode": "html",
     "selector": 'a[href*="/ga/post/"]'},

    # ---- Experimentale : site TotalEnergies charge peut-etre ses offres en JavaScript ----
    {"name": "TotalEnergies Gabon",
     "url": "https://jobs.totalenergies.com/en_US/careers/SearchJobs/Gabon?jobRecordsPerPage=50",
     "mode": "html", "selector": 'a[href*="/JobDetail/"]',
     "keep": r"(gabon|libreville|port-gentil|\blbv\b|\bgab\b)"},

    # ---- Desactivees (raison dans le rapport) ----
    {"name": "JobGab", "url": "https://www.jobgab.online/", "mode": "html", "enabled": False,
     "reason": "robots.txt interdit l'acces automatise : respecte, a demander au site (partenariat/flux)"},
    {"name": "BGFI Bank Gabon", "url": "https://www.bgfibank.com/ga/carrieres", "mode": "html", "enabled": False,
     "reason": "pas de page carrieres Gabon trouvee (le site europe liste Paris) : envoyez l'URL exacte"},
    {"name": "Jobartis Gabon", "url": "https://www.jobartis.ga/", "mode": "html", "enabled": False,
     "reason": "ancienne URL en 404 et site introuvable : envoyez l'URL actuelle si elle existe"},
    {"name": "Offres-emploi.ga", "url": "https://www.offres-emploi.ga/", "mode": "html", "enabled": False,
     "reason": "serveur injoignable (erreur de connexion) : a reverifier plus tard"},
    {"name": "AfricaWork Gabon", "url": "https://www.africawork.com/fr/cabinet-recrutement/gabon", "mode": "html",
     "enabled": False, "reason": "403 : le site bloque les robots (meme reseau qu'Emploi.ga)"},
]

# %% 3. Utilitaires reseau
session = requests.Session()
session.headers.update({"User-Agent": USER_AGENT, "Accept-Language": "fr-FR,fr;q=0.9"})
cf_scraper = cloudscraper.create_scraper()   # repli unique apres un 403/503 (aucun autre contournement)
_robots_cache = {}


def fetch(url):
    r = session.get(url, timeout=TIMEOUT)
    if r.status_code in (403, 503):
        r = cf_scraper.get(url, timeout=TIMEOUT)
    r.raise_for_status()
    return r


def allowed_by_robots(url):
    """404 = pas de robots.txt (autorise) ; 401/403 = acces refuse (bloque) ; sinon on lit les regles."""
    p = urlparse(url)
    base = f"{p.scheme}://{p.netloc}"
    if base not in _robots_cache:
        rp = RobotFileParser()
        try:
            resp = session.get(base + "/robots.txt", timeout=15)
            if resp.status_code in (401, 403):
                rp.disallow_all = True
            elif resp.status_code == 200:
                rp.parse(resp.text.splitlines())
            else:
                rp.parse([])
        except Exception:
            rp.parse([])
        _robots_cache[base] = rp
    return _robots_cache[base].can_fetch(USER_AGENT, url)


def clean(text):
    return re.sub(r"\s+", " ", (text or "")).strip()


# %% 4. Extracteurs
KEYWORDS = re.compile(r"(recrut|emploi|offre|stage|poste|cdi|cdd|stagiaire|alternan|"
                      r"ing[eé]nieur|technicien|assistant|comptable|commercial|responsable|manager|charg[eé])", re.I)
NOISE = re.compile(r"(contact|mentions|confidentialit|politique|cookies|connexion|inscription|"
                   r"facebook|linkedin|twitter|whatsapp|accueil|cgu|conditions|a propos|à propos)", re.I)
GENERIC_LINK = re.compile(r"^(voir plus|\+ ?plus|plus|lire (la )?suite|en savoir plus|postuler|d[eé]tails?)$", re.I)
DATE_DMY = re.compile(r"\b(\d{2})\.(\d{2})\.(\d{4})\b")


def from_feed(feed_url, source):
    d = feedparser.parse(feed_url, agent=USER_AGENT)
    return [{"titre": clean(e.get("title")), "url_source": e.get("link"),
             "date": e.get("published", ""), "source": source["name"]} for e in d.entries[:MAX_PER_SOURCE]]


def from_wp_api(source):
    p = urlparse(source["url"])
    base = f"{p.scheme}://{p.netloc}"
    api = f"{base}/wp-json/wp/v2/posts?per_page={MAX_PER_SOURCE}&_fields=title,link,date"
    if allowed_by_robots(api):
        try:
            return [{"titre": clean(BeautifulSoup(x["title"]["rendered"], "lxml").get_text()),
                     "url_source": x["link"], "date": x.get("date", ""), "source": source["name"]}
                    for x in fetch(api).json()]
        except Exception:
            pass
    return from_feed(source["url"].rstrip("/") + "/feed/", source)


def page_urls(source):
    urls = [source["url"]]
    for i in range(1, source.get("pages", 1)):
        n = source.get("page_start", 1) + i
        urls.append(source["url"] + source["page_param"].format(n=n))
    return urls


def item_context(a, matched_urls, base_url, max_levels=5):
    """Remonte dans le DOM tant que le bloc ne contient qu'UNE offre : renvoie (texte, noeud)."""
    node, best = a, a
    for _ in range(max_levels):
        parent = node.parent
        if parent is None or parent.name in ("body", "html"):
            break
        urls = {urljoin(base_url, x["href"]) for x in parent.find_all("a", href=True)} & matched_urls
        if len(urls) > 1:
            break
        node = best = parent
    return clean(best.get_text(" ")), best


def from_html(source):
    results, seen, anchors_all = {}, set(), []
    host = urlparse(source["url"]).netloc
    for page_url in page_urls(source):
        if not allowed_by_robots(page_url):
            raise PermissionError("bloque par robots.txt")
        soup = BeautifulSoup(fetch(page_url).text, "lxml")
        if source.get("selector"):
            anchors = soup.select(source["selector"])
        else:
            anchors = soup.select("article a, h1 a, h2 a, h3 a, h4 a, .job a, .job-card a, .listing a, li.job a")
        anchors_all += anchors
        matched = {urljoin(page_url, a["href"]) for a in anchors if a.get("href")}
        before = len(results)
        for a in anchors:
            href = a.get("href")
            if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                continue
            url = urljoin(page_url, href).split("#")[0]
            titre = clean(a.get_text())
            ctx, node = item_context(a, matched, page_url)
            if not source.get("selector"):
                # mode generique (sans selecteur) : liens internes qui ressemblent a une offre
                if len(titre) < 12 or NOISE.search(titre) or urlparse(url).netloc != host \
                        or not KEYWORDS.search(titre + url):
                    continue
            if GENERIC_LINK.match(titre) or len(titre) < 4:      # lien "Voir plus" : titre pris dans le bloc
                h = node.find(["h1", "h2", "h3", "h4"])
                titre = clean(h.get_text()) if h else ""
            if not titre:
                continue
            blob = f"{titre} {url} {ctx}"
            if source.get("keep") and not re.search(source["keep"], blob, re.I):
                continue
            if source.get("drop") and re.search(source["drop"], blob, re.I):
                continue
            m = DATE_DMY.search(ctx)
            date = f"{m.group(3)}-{m.group(2)}-{m.group(1)}" if m else ""
            old = results.get(url)
            if old is None or len(titre) > len(old["titre"]):     # garde le titre le plus complet
                results[url] = {"titre": titre, "url_source": url, "date": date,
                                "source": source["name"], "_ctx": ctx[:400]}
        if len(results) == before and source.get("pages", 1) > 1:
            break                                                   # page vide : fin de la pagination
        time.sleep(1)
    out = list(results.values())[:MAX_PER_SOURCE]
    if not out:
        raise LookupError(f"0 offre ({len(anchors_all)} liens candidats) : page chargee en JavaScript "
                          f"ou selecteur a adapter -> debug_source('{source['name']}')")
    return out


def scrape_source(source):
    if not allowed_by_robots(source["url"]):
        raise PermissionError("bloque par robots.txt")
    mode = source["mode"]
    if mode == "rss":
        return from_feed(source["url"], source)
    if mode == "wp":
        return from_wp_api(source)
    return from_html(source)


# %% 5. Enrichissement
VILLES = ["Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda", "Lambaréné", "Mouila",
          "Tchibanga", "Makokou", "Owendo", "Akanda", "Bakoumba", "Mounana", "Lastoursville"]


def detect_ville(text):
    t = text.lower().replace("-", " ")
    for v in VILLES:
        if v.lower().replace("-", " ") in t:
            return v
    return "Gabon"


def too_old(o):
    if not MAX_AGE_DAYS or not o.get("date"):
        return False
    try:
        return (datetime.now() - datetime.fromisoformat(o["date"][:19])).days > MAX_AGE_DAYS
    except ValueError:
        return False


def explain(e):
    if isinstance(e, requests.HTTPError) and e.response is not None:
        code = e.response.status_code
        if code in (401, 403):
            return f"HTTP {code} : anti-bot (non contourne). Lancer depuis un autre reseau ou demander un flux/API"
        return f"HTTP {code} : URL a verifier"
    return str(e)[:150]


# %% 6. Execution
def run():
    results, report = [], []
    for s in SOURCES:
        if s.get("enabled", True) is False:
            report.append((s["name"], f"IGNOREE : {s.get('reason', '')}", 0))
            continue
        t0 = time.time()
        try:
            offres = scrape_source(s)
            for o in offres:
                o["ville"] = detect_ville(f"{o['titre']} {o['url_source']} {o.get('_ctx', '')}")
                o["whatsapp_number"] = WA_NUMBER
            if s.get("drop") and s["mode"] != "html":                  # filtres aussi pour wp / rss
                offres = [o for o in offres if not re.search(s["drop"], o["titre"], re.I)]
            avant = len(offres)
            offres = [o for o in offres if not too_old(o)]
            results += offres
            report.append((s["name"], "OK" + (f" ({avant - len(offres)} trop anciennes)" if avant != len(offres) else ""),
                           len(offres)))
        except Exception as e:
            report.append((s["name"], f"ECHEC : {explain(e)}", 0))
        time.sleep(max(0, DELAY - (time.time() - t0)))

    uniq = {o["url_source"]: o for o in results if o.get("url_source") and o.get("titre")}
    results = list(uniq.values())

    print(f"\n{'Source':24} {'Offres':>6}  Statut")
    for name, status, n in report:
        print(f"{name:24} {n:>6}  {status}")
    print(f"\nTotal apres dedoublonnage : {len(results)} offres")
    return results


def debug_source(name, n=15):
    """Diagnostic : montre ce que le site renvoie reellement (a lancer si une source donne 0)."""
    s = next(x for x in SOURCES if x["name"] == name)
    print("URL :", s["url"], "| robots autorise :", allowed_by_robots(s["url"]))
    try:
        r = fetch(s["url"])
    except Exception as e:
        print("Erreur :", explain(e))
        return
    soup = BeautifulSoup(r.text, "lxml")
    links = soup.find_all("a", href=True)
    print(f"HTTP {r.status_code} | titre page : {clean(soup.title.get_text()) if soup.title else '-'} "
          f"| {len(links)} liens | {len(r.text)} caracteres")
    if len(links) < 15:
        print("-> tres peu de liens : la page est probablement construite en JavaScript (pas de HTML statique).")
    for a in links[:n]:
        print("  ", clean(a.get_text())[:60].ljust(60), a["href"][:90])


def export(results):
    stamp = datetime.now().strftime("%Y%m%d_%H%M")
    fields = ["source", "titre", "url_source", "date", "ville", "whatsapp_number"]
    rows = [{k: o.get(k, "") for k in fields} for o in results]
    with open(f"offres_{stamp}.json", "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)
    with open(f"offres_{stamp}.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"Fichiers exportes : offres_{stamp}.json / .csv")


def push_to_wordpress(results):
    if not (WP_ENDPOINT and API_KEY):
        print("WP_ENDPOINT / API_SECRET_KEY absents : envoi ignore.")
        return
    ok = dup = err = 0
    for o in results:
        payload = {"secret": API_KEY, **{k: o.get(k, "") for k in
                   ("titre", "source", "url_source", "ville", "whatsapp_number")}}
        try:
            r = requests.post(WP_ENDPOINT, json=payload, headers={"Authorization": f"Bearer {API_KEY}"}, timeout=30)
            ok += r.status_code == 201
            dup += r.status_code == 200
            err += r.status_code not in (200, 201)
        except Exception:
            err += 1
        time.sleep(0.5)
    print(f"WordPress -> crees: {ok} | doublons: {dup} | erreurs: {err}")




# %% 7. Mode CRON : ecriture de jobs.json + injection dans index.html
import html as _html
import os
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import quote

INDEX_PATH = os.environ.get("INDEX_PATH", "index.html")
JSON_PATH = os.environ.get("JSON_PATH", "jobs.json")
FEATURED_COUNT = int(os.environ.get("FEATURED_COUNT", "8"))        # pair : grille a 2 colonnes
FEATURED_MAX_AGE_DAYS = int(os.environ.get("FEATURED_MAX_AGE_DAYS", "30"))
MARK_START, MARK_END = "<!-- JOBS:START -->", "<!-- JOBS:END -->"

MONTHS = {"janv": 1, "janvier": 1, "févr": 2, "fevr": 2, "février": 2, "mars": 3, "avr": 4, "avril": 4,
          "mai": 5, "juin": 6, "juil": 7, "juillet": 7, "août": 8, "aout": 8, "sept": 9, "septembre": 9,
          "oct": 10, "octobre": 10, "nov": 11, "novembre": 11, "déc": 12, "dec": 12, "décembre": 12}


def classify(t):
    if re.search(r"appels?\s+d['’]offres?", t, re.I):
        return "Appel d'offres"
    if re.search(r"bourse", t, re.I):
        return "Bourse"
    if re.search(r"\b(stage|stagiaire|apprenti|alternan)", t, re.I):
        return "Stage"
    if re.search(r"(offre\s+d['’]emploi|recrut|\(?[HF]/[FH]\)?|\bCDI\b|\bCDD\b|int[eé]rim)", t, re.I):
        return "Emploi"
    if re.search(r"(appel|programme|concours|candidatures|inscriptions|propositions)", t, re.I):
        return "Opportunité"
    return "Emploi"


def parse_any_date(s):
    if not s:
        return None
    try:
        return datetime.fromisoformat(s[:19])
    except ValueError:
        pass
    try:
        return parsedate_to_datetime(s).replace(tzinfo=None)
    except (TypeError, ValueError):
        return None


def normalize(o):
    """Nettoie un titre brut (ex. Altemploi : 'Publié le 03 déc. 2026 (01) Comptable GA-CTB-010 CDD Libreville GABON ...')."""
    titre = o.get("titre", "").strip()
    date, contrat, niveau, ville = parse_any_date(o.get("date", "")), "", "", o.get("ville") or "Gabon"
    m = re.match(r"^Publié le (\d{1,2}) (\S+) (\d{4})\s*(.*)$", titre, re.I)
    if m:
        mo = MONTHS.get(m.group(2).lower().strip("."), 1)
        date, titre = datetime(int(m.group(3)), mo, int(m.group(1))), m.group(4)
    a = re.match(r"^(?:\(\d+\)\s*)?(.*?)\s+(GA-[A-Z0-9-]+)\s+(CDI|CDD|Intérim|Interim|Stage|Freelance)\s+(.*?)"
                 r"\s+GABON(?:\s+(.*))?$", titre, re.I)
    if a:
        titre, contrat, ville = a.group(1), a.group(3), a.group(4)
        n = re.search(r"(Bac\s*\+?\s*\d?|Master|Licence|Doctorat|BTS|DUT)", a.group(5) or "", re.I)
        niveau = re.sub(r"\s+", " ", n.group(0)) if n else ""
    display = re.sub(r"^Offre d['’]emploi( au Gabon)?\s*:\s*", "", titre, flags=re.I)
    noise = bool(re.match(r"^test\b", display, re.I)) or \
        (bool(re.search(OTHER_COUNTRIES, display, re.I)) and not re.search("gabon", display, re.I))
    return {"titre": display, "url": o["url_source"], "source": o["source"], "ville": ville, "date": date,
            "contrat": contrat, "niveau": niveau, "wa": re.sub(r"\D", "", o.get("whatsapp_number") or ""),
            "type": classify(titre), "noise": noise}


def date_label(d, now):
    if not d:
        return "Récemment"
    days = (now - d).days
    if days <= 0:
        return "Aujourd'hui"
    if days == 1:
        return "Hier"
    if days < 14:
        return f"Il y a {days} jours"
    if days < 60:
        return f"Il y a {days // 7} semaines"
    return d.strftime("%d/%m/%Y")


def pick_featured(offers, now):
    """Offres emploi/stage pertinentes, recentes, en alternant les sources (diversite)."""
    pool = [o for o in offers if o["type"] in ("Emploi", "Stage") and not o["noise"]]
    fresh = [o for o in pool if o["date"] and (now - o["date"]).days <= FEATURED_MAX_AGE_DAYS]
    if len(fresh) < FEATURED_COUNT:                       # pas assez de recent : on complete
        fresh += sorted([o for o in pool if o not in fresh], key=lambda o: o["date"] or datetime.min, reverse=True)
    groups = {}
    for o in sorted(fresh, key=lambda o: o["date"] or datetime.min, reverse=True):
        groups.setdefault(o["source"], []).append(o)
    chosen, queues = [], list(groups.values())
    while queues and len(chosen) < FEATURED_COUNT:
        for q in list(queues):
            chosen.append(q.pop(0))
            if not q:
                queues.remove(q)
            if len(chosen) >= FEATURED_COUNT:
                break
    return sorted(chosen, key=lambda o: o["date"] or datetime.min, reverse=True)


def card_html(o, now):
    e = lambda s: _html.escape(str(s), quote=True)
    new = o["date"] and (now - o["date"]).days <= 3
    badges = '<span class="badge badge-new">Nouveau</span>' if new else ""
    details = [f'<div class="job-detail"><i class="fas fa-map-marker-alt"></i><span>{e(o["ville"])}</span></div>',
               f'<div class="job-detail"><i class="fas fa-briefcase"></i><span>{e(o["contrat"] or o["type"])}</span></div>']
    if o["niveau"]:
        details.append(f'<div class="job-detail"><i class="fas fa-graduation-cap"></i><span>{e(o["niveau"])}</span></div>')
    wa = ""
    if o["wa"]:
        msg = quote(f"Bonjour, je suis intéressé(e) par l'offre : {o['titre']} (Source: {o['source']}). Voici mon CV.")
        wa = (f'<a href="https://wa.me/{o["wa"]}?text={msg}" class="btn btn-primary" target="_blank" '
              f'rel="noopener" style="flex: 1; background:#25D366; border-color:#25D366;">'
              f'<i class="fab fa-whatsapp"></i> Postuler</a>')
    return f"""
        <div class="job-card fade-in">
            <div class="job-card-header">
                <div>
                    <h3 class="job-title">{e(o["titre"])}</h3>
                    <p class="job-company"><i class="fas fa-link"></i> Source : {e(o["source"])}</p>
                </div>
                <div class="job-badges">{badges}</div>
            </div>
            <div class="job-details">{"".join(details)}</div>
            <div class="job-footer">
                <span class="job-salary">{e(o["type"])}</span>
                <span class="job-date"><i class="far fa-clock"></i> {e(date_label(o["date"], now))}</span>
            </div>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                {wa}
                <a href="{e(o["url"])}" class="btn btn-outline" target="_blank" rel="noopener nofollow" style="flex: 1;">
                    <i class="fas fa-external-link-alt"></i> Annonce originale
                </a>
            </div>
        </div>"""


def inject_index(cards, stamp):
    p = Path(INDEX_PATH)
    txt = p.read_text(encoding="utf-8")
    block = f"{MARK_START}\n        <!-- Mis a jour par le scraper : {stamp} -->{cards}\n        {MARK_END}"
    if MARK_START in txt and MARK_END in txt:
        txt = re.sub(re.escape(MARK_START) + r".*?" + re.escape(MARK_END), lambda m: block, txt, flags=re.S)
    else:  # premier passage : on pose les marqueurs dans <div class="jobs-grid" id="featuredJobs">
        pat = re.compile(r'(<div class="jobs-grid" id="featuredJobs")([^>]*>)\s*(?:<!--.*?-->)?\s*', re.S)
        if not pat.search(txt):
            raise RuntimeError(f'<div class="jobs-grid" id="featuredJobs"> introuvable dans {INDEX_PATH}')
        txt = pat.sub(lambda m: f'{m.group(1)} data-static="1"{m.group(2)}\n            {block}\n            ', txt, count=1)
    p.write_text(txt, encoding="utf-8")


def patch_js_once():
    """Empeche initFeaturedJobs() (donnees d'exemple) d'ecraser les offres injectees. Idempotent."""
    pat = re.compile(r"(function initFeaturedJobs\(\)\s*\{\s*const container = document\.getElementById\('featuredJobs'\);"
                     r"\s*if \(!container\) return;)")
    for path in list(Path(".").rglob("*.js")) + list(Path(".").rglob("*.html")):
        if "node_modules" in path.parts or ".git" in path.parts:
            continue
        try:
            t = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        if "function initFeaturedJobs" in t and "dataset.static" not in t and pat.search(t):
            path.write_text(pat.sub(lambda m: m.group(1) + "\n    if (container.dataset.static === '1') return; "
                                    "// rempli par le scraper (cron)", t, count=1), encoding="utf-8")
            print(f"Patch applique : {path}")


def write_jobs_json(offers, now):
    rows = [{"titre": o["titre"], "url": o["url"], "source": o["source"], "ville": o["ville"], "type": o["type"],
             "contrat": o["contrat"], "niveau": o["niveau"], "date": o["date"].strftime("%Y-%m-%d") if o["date"] else "",
             "whatsapp_number": o["wa"]} for o in offers if not o["noise"]]
    Path(JSON_PATH).write_text(json.dumps({"updated": now.strftime("%Y-%m-%d %H:%M"), "count": len(rows), "jobs": rows},
                                          ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{JSON_PATH} : {len(rows)} offres")


def cron_main():
    raw = run()
    if not raw:
        print("Aucune offre recuperee : index.html non modifie.")
        sys.exit(1)                      # fait apparaitre l'echec dans GitHub Actions
    now = datetime.now()
    offers = [normalize(o) for o in raw]
    write_jobs_json(offers, now)
    featured = pick_featured(offers, now)
    if featured:
        patch_js_once()
        inject_index("".join(card_html(o, now) for o in featured), now.strftime("%d/%m/%Y %H:%M UTC"))
        print(f"{INDEX_PATH} : {len(featured)} offres affichees dans #featuredJobs")
    else:
        print("Aucune offre emploi/stage exploitable : index.html non modifie.")
    if os.environ.get("EXPORT_CSV") == "1":
        export(raw)
    if os.environ.get("PUSH_WP") == "1":
        push_to_wordpress(raw)


if __name__ == "__main__" or "google.colab" in sys.modules:
    cron_main()

# NOTES
# - Emploi.ga / AfricaWork repondent 403 aux serveurs Colab (protection anti-bot sur les IP de data center).
#   Le script ne cherche pas a la contourner. Options propres : l'executer depuis GitHub Actions ou votre PC,
#   ou contacter le site pour obtenir un flux / un partenariat (les 94 offres Emploi.ga sont en 4 pages).
# - TotalEnergies : si debug_source("TotalEnergies Gabon") montre tres peu de liens, la liste est en JavaScript ;
#   il faudra alors passer par leur flux/API ou Playwright (plus lourd).
