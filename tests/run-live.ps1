<#
.SYNOPSIS
  Rejoue une demande sur le vrai agent (claude -p --agent seo-content-agent) et enregistre la réponse.
.DESCRIPTION
  Appelle réellement un modèle : cela consomme des tokens de votre compte Claude Code.
  Outils limités à Skill et Read, aucune recherche web, aucune écriture. Réponse, session et coût sont écrits dans
  tests/results/ (ignoré par git). Passez ensuite le fichier .md à check-article.mjs.
.EXAMPLE
  ./tests/run-live.ps1 -Name proteines -Prompt "Rédige un article sur le petit-déjeuner riche en protéines."
  ./tests/run-live.ps1 -Name suite -Prompt "Rédige l'article à partir de ce plan." -Resume <session_id>
#>
param(
  [Parameter(Mandatory)][string]$Name,
  [Parameter(Mandatory)][string]$Prompt,
  [string]$Resume = '',
  [switch]$KeepSession,
  [double]$MaxBudgetUsd = 1.5
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $PSScriptRoot 'results'
New-Item -ItemType Directory -Force $out | Out-Null

$cli = @('-p', '--agent', 'seo-content-agent', '--setting-sources', 'project', '--allowedTools', 'Skill,Read',
         '--output-format', 'json', '--max-budget-usd', $MaxBudgetUsd)
if ($Resume) { $cli += @('--resume', $Resume) } elseif (-not $KeepSession) { $cli += '--no-session-persistence' }

Push-Location $root
try { $raw = $Prompt | & claude @cli | Out-String } finally { Pop-Location }
[IO.File]::WriteAllText((Join-Path $out "$Name.json"), $raw, $utf8)
$j = $raw | ConvertFrom-Json
[IO.File]::WriteAllText((Join-Path $out "$Name.md"), [string]$j.result, $utf8)
"session_id : $($j.session_id)"
"turns      : $($j.num_turns)"
"cost (USD) : $($j.total_cost_usd)"
"is_error   : $($j.is_error)"
"fichier    : $(Join-Path $out "$Name.md")"
