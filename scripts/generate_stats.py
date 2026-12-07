#!/usr/bin/env python3
"""Generate the custom GitHub stats cards used in the profile README.

Fetches public repository data from the GitHub REST API and writes:
  - profile/stats.svg
  - profile/top-langs.svg

Run locally with:
    GH_TOKEN=<token> python scripts/generate_stats.py
The token is optional locally (unauthenticated calls are rate limited).
"""

import json
import os
import urllib.request
from collections import Counter
from html import escape
from pathlib import Path

USERNAME = "engaiabdallh"

ACCENT = "#00E5FF"
ACCENT_2 = "#7CFFB2"
TEXT = "#FFFFFF"
MUTED = "#8B9DB3"
BG = "#050B14"

LANGUAGE_COLORS = {
    "Python": "#3572A5",
    "Jupyter Notebook": "#DA5B0B",
    "Java": "#B07219",
    "JavaScript": "#F1E05A",
    "TypeScript": "#3178C6",
    "C++": "#F34B7D",
    "C#": "#178600",
    "C": "#555555",
    "HTML": "#E34C26",
    "CSS": "#563D7C",
    "PHP": "#4F5D95",
    "Shell": "#89E051",
    "Go": "#00ADD8",
    "Kotlin": "#A97BFF",
    "Dart": "#00B4AB",
    "Ruby": "#701516",
    "Swift": "#F05138",
    "Rust": "#DEA584",
    "R": "#198CE7",
    "MATLAB": "#E16737",
    "TSQL": "#E38C00",
    "Dockerfile": "#384D54",
}


def github_api(url: str):
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "github-stats-generator",
    }
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    request = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode())


def fetch_repos():
    repos = []
    page = 1
    while True:
        url = (
            f"https://api.github.com/users/{USERNAME}/repos"
            f"?per_page=100&page={page}&type=owner"
        )
        data = github_api(url)
        if not data:
            break
        repos.extend(data)
        if len(data) < 100:
            break
        page += 1
    return repos


def card_open(width: int, height: int, pattern_id: str, title: str) -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{escape(title)}">
  <defs>
    <pattern id="{pattern_id}" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1" fill="{ACCENT}" fill-opacity="0.12"/>
    </pattern>
  </defs>
  <style>
    .title {{ fill: {ACCENT}; font: 700 16px 'Segoe UI', Arial, sans-serif; letter-spacing: 0.6px; }}
    .label {{ fill: {MUTED}; font: 600 10.5px 'Segoe UI', Arial, sans-serif; letter-spacing: 1.2px; }}
    .value {{ fill: {TEXT}; font: 700 22px 'Segoe UI', Arial, sans-serif; }}
    .value-accent {{ fill: {ACCENT_2}; font: 700 22px 'Segoe UI', Arial, sans-serif; }}
    .value-small {{ fill: {ACCENT_2}; font: 700 15px 'Segoe UI', Arial, sans-serif; }}
    .lang {{ fill: {TEXT}; font: 600 12.5px 'Segoe UI', Arial, sans-serif; }}
    .pct {{ fill: {ACCENT_2}; font: 600 12.5px 'Segoe UI', Arial, sans-serif; }}
  </style>
  <rect x="0.5" y="0.5" width="{width - 1}" height="{height - 1}" rx="14" fill="{BG}" fill-opacity="0.92" stroke="{ACCENT}" stroke-opacity="0.35"/>
  <rect x="0.5" y="0.5" width="{width - 1}" height="{height - 1}" rx="14" fill="url(#{pattern_id})"/>
  <circle cx="27" cy="30" r="4" fill="{ACCENT_2}"/>
  <text x="41" y="36" class="title">{escape(title)}</text>
  <line x1="25" y1="52" x2="{width - 25}" y2="52" stroke="{ACCENT}" stroke-opacity="0.18"/>
'''


def stats_card(repos) -> str:
    stars = sum(repo.get("stargazers_count", 0) for repo in repos)
    forks = sum(repo.get("forks_count", 0) for repo in repos)

    languages = Counter(
        repo["language"] for repo in repos if repo.get("language")
    )
    most_used = languages.most_common(1)[0][0] if languages else "N/A"

    svg = card_open(495, 195, "dots-stats", "ABDULLAH'S GITHUB STATS")
    svg += f'''
  <text x="25" y="78" class="label">PUBLIC REPOSITORIES</text>
  <text x="25" y="105" class="value">{len(repos)}</text>

  <text x="200" y="78" class="label">STARS</text>
  <text x="200" y="105" class="value-accent">{stars}</text>

  <text x="345" y="78" class="label">FORKS</text>
  <text x="345" y="105" class="value">{forks}</text>

  <text x="25" y="141" class="label">MOST USED LANGUAGE</text>
  <text x="25" y="165" class="value-small">{escape(most_used)}</text>

  <text x="250" y="141" class="label">LANGUAGES</text>
  <text x="250" y="165" class="value">{len(languages)}</text>

  <text x="355" y="141" class="label">DEVELOPER</text>
  <text x="355" y="165" class="value-small">{escape(USERNAME)}</text>
</svg>
'''
    return svg


def top_languages_card(repos) -> str:
    languages = Counter(
        repo["language"] for repo in repos if repo.get("language")
    )
    top = languages.most_common(5)
    total = sum(count for _, count in top) or 1

    rows = ""
    y = 78
    bar_max = 395
    for language, count in top:
        percentage = count / total * 100
        color = LANGUAGE_COLORS.get(language, ACCENT)
        rows += f'''
  <circle cx="30" cy="{y - 4}" r="5" fill="{color}"/>
  <text x="45" y="{y}" class="lang">{escape(language)}</text>
  <text x="455" y="{y}" text-anchor="end" class="pct">{percentage:.1f}%</text>
  <rect x="45" y="{y + 7}" width="{bar_max}" height="3" rx="1.5" fill="#FFFFFF" fill-opacity="0.07"/>
  <rect x="45" y="{y + 7}" width="{percentage / 100 * bar_max:.1f}" height="3" rx="1.5" fill="{ACCENT}" fill-opacity="0.75"/>
'''
        y += 30

    svg = card_open(495, 230, "dots-langs", "MOST USED LANGUAGES")
    svg += rows
    svg += "</svg>\n"
    return svg


def main():
    print(f"Fetching repositories for {USERNAME}...")
    repos = fetch_repos()
    print(f"Found {len(repos)} repositories")

    Path("profile").mkdir(parents=True, exist_ok=True)

    Path("profile/stats.svg").write_text(stats_card(repos), encoding="utf-8")
    print("Generated profile/stats.svg")

    Path("profile/top-langs.svg").write_text(
        top_languages_card(repos), encoding="utf-8"
    )
    print("Generated profile/top-langs.svg")


if __name__ == "__main__":
    main()
